import { postQuery } from '../api/_utils/post'

export const fields = ['arkiv', 'kartnamn', 'karttype', 'fylke', 'herad', 'kommentar', 'id'] as const
export type Field = typeof fields[number]
export const choices = ['arkiv', 'karttype', 'fylke', 'herad'] as const
export const pageSizes = [20, 50, 100]
export type Params = Record<string, string | string[] | undefined>

type Manifest = {
  uuid: string
  label: { no: string }
  metadata: { label: { no: string }, value: { none: string } }[]
  images: { uuid: string, height: number, width: number }[]
}
export type Sheet = ReturnType<typeof sheet>

export function sheet(source: Manifest) {
  const meta = Object.fromEntries(source.metadata.map(({ label, value }) => [label.no, value.none]))
  const id = meta['Kart-ID']
  // The archive adds a suffix to distinguish repeated titles within a collection.
  const suffix = ` (kart-ID ${id})`
  const name = source.label.no
  return {
    id, uuid: source.uuid, image: source.images[0],
    kartnamn: name.endsWith(suffix) ? name.slice(0, -suffix.length) : name,
    arkiv: meta.Arkiv, karttype: meta.Karttype, fylke: meta.Fylke, herad: meta.Herad,
    kommentar: meta.Merknad ?? '',
  }
}

const mapQuery = { term: { type: 'Manifest' } }
const cacheTags = ['all', 'iiif', 'iiif_kart']

export async function mapCount(): Promise<number | undefined> {
  const [data, status] = await postQuery('iiif_kart', {
    size: 0, query: mapQuery, track_total_hits: true,
  }, undefined, cacheTags)
  if (status !== 200 || data?.timed_out || data?._shards?.failed) return undefined
  return data?.hits?.total?.value
}

// IIIF stores the field names and values as a non-nested array. Match pairs
// on the server so a county name cannot match the same text in a different field.
// Cache fixed batches of the small KART catalogue, independent of the user's filters.
export async function catalogue(): Promise<Sheet[] | null> {
  const rows: Sheet[] = []
  let after: string | undefined
  do {
    const [data, status] = await postQuery('iiif_kart', {
      query: mapQuery,
      _source: ['uuid', 'label.no', 'metadata.label.no', 'metadata.value.none', 'images.uuid', 'images.width', 'images.height'],
      size: 1000, sort: ['uuid'], track_total_hits: true,
      ...(after && { search_after: [after] }),
    }, undefined, cacheTags)
    if (status !== 200 || !data?.hits || data.timed_out || data._shards?.failed) return null
    const hits: { _source: Manifest }[] = data.hits.hits
    for (const hit of hits) rows.push(sheet(hit._source))
    if (rows.length === data.hits.total.value) return rows
    const last = hits.at(-1)?._source.uuid
    if (!last || (after && last <= after)) return null
    after = last
  } while (after)
  return null
}

export function param(params: Params, key: string) {
  const value = params[key]
  return typeof value === 'string' ? value.trim().normalize('NFC') : ''
}

export function href(params: Params, changes: Record<string, string | number | undefined> = {}, id?: string) {
  const query = new URLSearchParams()
  const values = { ...params, ...changes }
  for (const key of [...fields, 'lang', 'tal', 'sort', 'side']) {
    // Only lists need a page number. The back link derives it from the map's position.
    if (id && key === 'side') continue
    const value = values[key]
    if (value && !Array.isArray(value)) query.set(key, String(value))
  }
  const path = id ? `/innsamlingskart/${encodeURIComponent(id)}` : '/innsamlingskart'
  return path + (query.size ? '?' + query : '')
}

// USD's case-insensitive SQL LIKE, without turning user input into a regular expression.
function matches(text: string, pattern: string) {
  if (!text) return false
  const value = text.normalize('NFC').toLowerCase()
  let i = 0, j = 0, star = -1, retry = 0
  while (i < value.length) {
    if (pattern[j] === '%') {
      star = j++
      retry = i
    } else if (pattern[j] === '_' || pattern[j] === value[i]) {
      i++
      j++
    } else if (star >= 0) {
      j = star + 1
      i = ++retry
    } else return false
  }
  return /^%*$/.test(pattern.slice(j))
}

const collator = new Intl.Collator('nn', { numeric: true, sensitivity: 'base' })

export function search(rows: Sheet[], params: Params) {
  const filters = fields.map(field => [field, param(params, field).toLowerCase()] as const)
    .filter(([, value]) => value)
  const hits = rows.filter(row => filters.every(([field, value]) => matches(row[field], value)))
  const order = param(params, 'sort')
  const sort = fields.find(field => order === field || order === '-' + field) ?? 'id'
  const descending = order === '-' + sort
  hits.sort((a, b) => (descending ? -1 : 1) * collator.compare(a[sort], b[sort]) || Number(a.id) - Number(b.id))
  const size = pageSizes.find(n => n === Number(param(params, 'tal'))) ?? pageSizes[0]
  const pages = Math.max(1, Math.ceil(hits.length / size))
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(param(params, 'side'))) || 1))
  return { hits, size, page, pages, start: (page - 1) * size, sort, descending }
}

export function options(rows: Sheet[], field: typeof choices[number]) {
  return Array.from(new Set(rows.map(row => row[field]))).sort(collator.compare)
}

export function imageUrl(row: Sheet, size: string) {
  return `https://iiif.spraksamlingane.no/iiif/image/stadnamn/KART/${row.image.uuid}/full/${size}/0/default.jpg`
}

export function navigation(rows: Sheet[], params: Params, id: string) {
  const { hits, size } = search(rows, params)
  const index = hits.findIndex(row => row.id === id)
  if (index < 0) return null
  const side = Math.floor(index / size) + 1
  return {
    row: hits[index],
    back: href(params, { side: side > 1 ? side : undefined }) + '#treff-' + id,
    prev: index > 0 ? href(params, {}, hits[index - 1].id) : undefined,
    next: index + 1 < hits.length ? href(params, {}, hits[index + 1].id) : undefined,
  }
}
