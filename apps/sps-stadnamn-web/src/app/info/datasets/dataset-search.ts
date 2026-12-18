import {
  datasetDescriptions, datasetFeatures, datasetShortDescriptions, datasetTitles, datasetTypes,
  featureNames, listedDatasets, publishDates, typeNames,
} from '@/config/metadata-config'
import { fieldConfig } from '@/config/search-config'

export type DatasetCounts = Record<string, { doc_count: number }>
type Option = { value: string, label: string, datasets: Set<string> }

function options(names: Record<string, string>, values: Record<string, string[]>): Option[] {
  return Object.entries(names).map(([value, label]) => ({
    value, label, datasets: new Set(listedDatasets.filter(code => values[code]?.includes(value))),
  }))
}

// Several indexed fields can share one visible label.
function fieldOptions(): Option[] {
  const fields = new Map<string, Set<string>>()
  for (const { label, datasets } of Object.values(fieldConfig.all)) {
    if (!label || !datasets) continue
    const codes = fields.get(label) ?? new Set<string>()
    for (const code of datasets) {
      if (listedDatasets.includes(code)) codes.add(code)
    }
    fields.set(label, codes)
  }
  return Array.from(fields, ([label, datasets]) => ({ label, value: label, datasets }))
    .filter(field => field.datasets.size > 0 && field.datasets.size < listedDatasets.length)
    .sort((a, b) => b.datasets.size - a.datasets.size)
}

export const filters = [
  { key: 'types', id: 'type', title: 'Datasettype', options: options(typeNames, datasetTypes) },
  { key: 'resources', id: 'resources', title: 'Ressursar', options: options(featureNames, datasetFeatures) },
  { key: 'fields', id: 'fields', title: 'Felt', options: fieldOptions() },
]

export const sortOptions = {
  namn: 'Namn A–Å',
  '-namn': 'Namn Å–A',
  '-oppslag': 'Flest oppslag',
  oppslag: 'Færrast oppslag',
  '-dato': 'Sist lagt til',
  dato: 'Først lagt til',
}

// Browsers without Nynorsk collation must still sort æ, ø and å last, as the server does.
const collator = new Intl.Collator(['nn', 'nb', 'no'], { numeric: true, sensitivity: 'base' })

const byName = (a: string, b: string) => collator.compare(datasetTitles[a], datasetTitles[b])

// By default the hits are sorted by name, with title hits before description hits in text searches.
export function findDatasets(params: URLSearchParams, counts: DatasetCounts) {
  const selected = filters.flatMap(group => {
    const values = params.getAll(group.key)
    return group.options.filter(option => values.includes(option.value))
  })
  const term = (params.get('search') ?? '').trim().normalize().toLowerCase()
  const titles: string[] = []
  const descriptions: string[] = []
  for (const code of listedDatasets) {
    if (!selected.every(option => option.datasets.has(code))) continue
    if (datasetTitles[code].normalize().toLowerCase().includes(term)) titles.push(code)
    else if ([datasetDescriptions[code], datasetShortDescriptions[code]].some(text =>
      text?.normalize().toLowerCase().includes(term))) descriptions.push(code)
  }

  const hits = [...titles.sort(byName), ...descriptions.sort(byName)]
  const sort = params.get('sort') ?? ''
  const direction = sort.startsWith('-') ? -1 : 1
  const key = sort.replace(/^-/, '')
  if (Object.hasOwn(sortOptions, sort)) {
    hits.sort((a, b) => {
      if (key === 'namn') return direction * byName(a, b)
      const first = key === 'dato' ? publishDates[a] : counts[a]?.doc_count
      const second = key === 'dato' ? publishDates[b] : counts[b]?.doc_count
      if (first === second) return byName(a, b)
      if (first == null) return 1
      if (second == null) return -1
      return direction * (first < second ? -1 : 1)
    })
  }
  return hits
}
