export function textValues(value: unknown): string[] {
  const values = Array.isArray(value) ? value : [value]
  return values.filter((v): v is string => typeof v === 'string' && !!v.trim())
}

export function registrationText(description: unknown, note: unknown) {
  return [...new Set([...textValues(description), ...textValues(note)])].join('\n\n')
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
