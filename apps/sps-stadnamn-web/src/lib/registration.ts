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
