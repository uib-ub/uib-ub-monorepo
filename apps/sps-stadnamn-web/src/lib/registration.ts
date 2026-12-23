export function textValues(value: unknown): string[] {
  const values = Array.isArray(value) ? value : [value]
  return values.filter((v): v is string => typeof v === 'string' && !!v.trim())
}

export function registrationText(...parts: unknown[]) {
  return [...new Set(parts.flatMap(textValues))].join('\n\n')
}

export type RegistrationNames = {
  lookupForm?: string
  recordedForm?: string
  preposition?: string
  dative?: string
  pronunciations: string[]
}

/** The name forms are stored in rawData and are not searchable there. */
export function registrationNames(source?: { rawData?: Record<string, unknown>, phonetic?: unknown }): RegistrationNames {
  const raw = source?.rawData ?? {}
  const text = (key: string) => textValues(raw[key])[0]?.trim()
  return {
    lookupForm: text('lookupForm'),
    recordedForm: text('recordedForm'),
    preposition: text('preposition'),
    dative: text('dative'),
    pronunciations: textValues(raw.pronunciations ?? source?.phonetic),
  }
}

/** Fetch these with search hits so preferLookupForm can read them. */
export const registrationNameSource = ['rawData.lookupForm', 'rawData.recordedForm']

/**
 * The oppslagsform is the main name of a registration. REG releases before
 * 23 December 2026 have the oppskrivarform in label. Swap them in place, whichever way
 * they were stored. Remove this when all environments have a newer release.
 */
export function preferLookupForm(hits: any[] | undefined) {
  for (const hit of hits ?? []) {
    if (hit?._index?.split('-')[2] !== 'reg') continue
    const { lookupForm, recordedForm } = registrationNames(hit._source)
    if (!lookupForm) continue
    const altLabels = (value: unknown) => [...new Set([...textValues(recordedForm), ...textValues(value)])]
      .filter(name => name !== lookupForm)
    const { fields, _source: source } = hit
    if (fields?.label) fields.label = [lookupForm]
    if (fields?.['group.label']) fields['group.label'] = [lookupForm]
    if (fields?.altLabels) fields.altLabels = altLabels(fields.altLabels)
    if (source.label) source.label = lookupForm
    if (source.group?.label) source.group.label = lookupForm
    if (source.altLabels) source.altLabels = altLabels(source.altLabels)
  }
}

/** For routes that only return fields. */
export function preferLookupFormInFields(hits: any[] | undefined) {
  preferLookupForm(hits)
  for (const hit of hits ?? []) delete hit._source
}

export function registrationTeamSearch(teamId: string) {
  return `/search?dataset=reg&sourceView=on&teamId=${encodeURIComponent(teamId)}`
}

export function sourceUrl(value: string) {
  if (typeof value !== 'string' || !/^https?:\/\//i.test(value.trim())) return null
  try {
    const url = new URL(value)
    if (url.username || url.password) return null
    return url
  } catch {
    return null
  }
}

export function sourceLinks(value: unknown): string[] {
  return [...new Set(textValues(Array.isArray(value) ? value.flat() : value)
    .map(link => link.trim()).filter(link => sourceUrl(link)))]
}
