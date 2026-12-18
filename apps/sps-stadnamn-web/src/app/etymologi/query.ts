// A hit is a joined register row. SETEL_ID identifies the whole slip.
export const register = 'legacy_etym'
export const literature = 'legacy_etym_litt'
export const branches = {
  root: ['arkiv', 'dato', 'setelId', 'kategori', 'personId'],
  sources: ['kjeldeDato', 'etymologi', 'kjeldePersonId', 'side'],
  sourcePerson: ['kjeldeEtternamn', 'kjeldeFornamn', 'kjeldeSignatur'],
  work: ['forfattar', 'verk', 'biblId', 'tittel'],
  locality: ['fritekst', 'historie', 'kode', 'nemning'],
  headword: ['namn', 'sprak', 'aar'],
  old: ['litteraturtekst', 'gammaltNamn', 'gammaltAar'],
  person: ['etternamn', 'fornamn', 'signatur'],
  reference: ['referanse'],
  place: ['stadfesting', 'tekst'],
  other: ['alternativ', 'annaSprak'],
} as const
export type Field = (typeof branches)[keyof typeof branches][number] | 'omrade'
export const fullFields: Field[] = Object.values(branches).flat()
// Inger returns 31 columns for the 34 inputs. Person occurs twice in the tree.
const fullColumns: Field[] = fullFields.filter(f =>
  f !== 'kjeldeEtternamn' && f !== 'kjeldeFornamn' && f !== 'kjeldeSignatur'
).map(f => f === 'signatur' ? 'kjeldeSignatur' : f)
export type Params = Record<string, string | string[] | undefined>
export type Row = Partial<Record<Field, string | number | boolean>> & { uuid: string, setlar?: number }
export type Hit = { _source: Row, sort: (string | number | null)[] }
export const basic: Field[] = ['namn', 'forfattar', 'tittel', 'stadfesting', 'alternativ', 'omrade']
export const books: Field[] = [...branches.work]
const sources: Field[] = ['namn', 'verk', 'side', 'etymologi', 'stadfesting']
export const numeric = new Set<Field>(['setelId', 'biblId', 'personId', 'kjeldePersonId'])
export const dates = new Set<Field>(['dato', 'kjeldeDato'])
export const years = new Set<Field>(['aar', 'gammaltAar'])
const months = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')

export function formatDate(value: string) {
  const [year, month, day] = value.split('-')
  return [day, months[Number(month) - 1], year.slice(-2)].join('-')
}

function dateKey(value: string) {
  const m = /^(\d{1,2})[./-](\d{1,2}|[a-z]{3})[./-](\d{1,4})$/i.exec(value)
  if (!m) return ''
  const month = Number(m[2]) || months.indexOf(m[2].toUpperCase()) + 1
  const iso = [m[3].padStart(4, '0'), String(month).padStart(2, '0'), m[1].padStart(2, '0')].join('-')
  const day = new Date(iso + 'T00:00:00Z')
  return Number.isFinite(day.valueOf()) && day.toISOString().startsWith(iso) ? iso : ''
}

export function fullTree(params: Params) {
  if (param(params, 'vis') === 'litteratur') return false
  return param(params, 'tre') === 'full' || fullFields.some(f => !basic.includes(f) && param(params, f))
}

export function param(params: Params, name: string) {
  const value = params[name]
  return typeof value === 'string' ? value.trim().normalize('NFC') : ''
}

export function href(params: Params, changes: Record<string, string | number | undefined> = {}, id?: string) {
  const query = new URLSearchParams()
  for (const [key, val] of Object.entries({ ...params, ...changes })) {
    if (val !== undefined && !Array.isArray(val) && val !== '') query.set(key, String(val))
  }
  const path = id ? `/etymologi/${encodeURIComponent(id)}` : '/etymologi'
  return path + (query.size ? '?' + query : '')
}

export const resetPage = { fra: undefined, etter: undefined, for: undefined, setel: undefined, rad: undefined }

function term(field: string, value: string | number | boolean) {
  return { term: { [field]: value } }
}

// Inger used LIKE. Asterisks and question marks entered by a reader are literal.
function match(field: Field, input: string) {
  if (numeric.has(field)) return term(field, Number(input))
  const key = 'sok.' + field
  const value = input.toLowerCase()
  if (!/[%_]/.test(value)) return term(key, value)
  const pattern = value.replace(/[\\*?]/g, '\\$&').replace(/%+/g, '*').replace(/_/g, '?')
  return { wildcard: { [key]: { value: pattern } } }
}

function cursor(value: string, length: number) {
  if (!value || value.length > 8192) return
  try {
    const arr: unknown = JSON.parse(value)
    if (Array.isArray(arr) && arr.length === length && Number.isSafeInteger(arr.at(-1)) &&
      arr.every(v => v === null || typeof v === 'string' || typeof v === 'number')) return arr
  } catch { /* Discard an invalid page link. */ }
}

export function prepare(params: Params) {
  const isBook = param(params, 'vis') === 'litteratur'
  const full = fullTree(params)
  const short = !isBook && param(params, 'oppsett') === 'kjelder'
  const kind = isBook ? 'verk' : full ? 'full' : 'rad'
  const bookColumns = param(params, 'oppsett') === 'standard' ? books.filter(f => f !== 'biblId') : books
  const columns = isBook ? bookColumns : short ? sources : full ? fullColumns : basic
  const filters: object[] = [term('kind', kind)]
  let invalid = false
  for (const field of isBook ? books : full ? fullFields : basic) {
    const input = param(params, field)
    if (!input) continue
    const value = dates.has(field) ? dateKey(input) : input
    if (!value || value.length > 500 || ((numeric.has(field) || years.has(field)) && !/^\d{1,12}$/.test(value))) {
      invalid = true
    } else {
      filters.push(match(field, value))
    }
  }
  // Layout 197 joins a branch only when one of its fields participates in the query.
  const optional: Record<string, readonly Field[]> = full
    ? { alternativ: branches.other, lokalitet: branches.locality, eldre: branches.old, referanse: branches.reference }
    : { alternativ: ['alternativ'], omrade: ['omrade'] }
  const exclude = short ? Object.keys(optional).filter(k => !optional[k].some(f => param(params, f))) : []
  const rows = Number(param(params, 'tal'))
  const size = Number.isInteger(rows) && rows > 0 && rows <= 100 ? rows : 20
  const sortField = columns.find(f => f === param(params, 'sort'))
  const descending = param(params, 'retning') === 'ned'
  const before = param(params, 'for')
  const boundary = cursor(before || param(params, 'etter'), sortField ? 2 : 1)
  const reverse = Boolean(before && boundary)
  const start = boundary ? Math.max(0, parseInt(param(params, 'fra'), 10) || 0) : 0
  const sort: object[] = []
  if (sortField) {
    // Inger compares original case when sorting, including titles and signatures.
    sort.push({ [sortField]: { order: descending !== reverse ? 'desc' : 'asc', missing: reverse ? '_first' : '_last' } })
  }
  // Unique export order breaks ties. Invert both sort keys for backwards paging.
  const alternativesFirst = full && [...branches.other, ...branches.reference].some(f => param(params, f))
  sort.push({ [alternativesFirst ? 'sokRekkje' : 'rekkje']: reverse ? 'desc' : 'asc' })
  const query = {
    size, track_total_hits: true, query: { bool: {
      filter: filters,
      ...(exclude.length ? { must_not: [{ terms: { ekstra: exclude } }] } : {}),
    } }, sort,
    ...(boundary ? { search_after: boundary } : {}),
    _source: ['uuid', 'setelId', 'biblId', 'setlar', ...columns],
  }
  return {
    index: isBook ? literature : register, isBook, kind, columns, invalid, query, wide: full && !short,
    submitted: filters.length > 1 || param(params, 'sok') === '1',
    size, start, reverse, sortField, descending,
  }
}

export function slipQuery(id: string) {
  if (!/^\d{1,12}$/.test(id)) return
  return { size: 1, query: { bool: { filter: [term('kind', 'setel'), term('setelId', Number(id))] } } }
}

export function slipNavigation(params: Params, id: string, hits: Hit[]) {
  const row = Number(param(params, 'rad'))
  const selected = String(hits[row]?._source.setelId) === id
  const back = href(params, { setel: undefined, rad: undefined }) + (selected ? '#treff-' + row : '')
  function adjacent(direction: -1 | 1) {
    if (!selected) return
    let i = row + direction
    // One slip may occupy several rows because of its sources or place names.
    while (hits[i] && String(hits[i]._source.setelId) === id) i += direction
    if (hits[i]) return href(params, { rad: i }, String(hits[i]._source.setelId))
  }
  return { back, prev: adjacent(-1), next: adjacent(1) }
}
