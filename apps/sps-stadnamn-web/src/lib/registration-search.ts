/** SNOR is a view of registrations from teams with at least one indexed support year. */
export function registrationSearchHref(params = new URLSearchParams()) {
  const query = new URLSearchParams(params)
  query.set('dataset', 'reg')
  if (!query.has('sourceView')) query.set('sourceView', 'on')
  if (!query.has('sprakradetSupportYears')) query.set('sprakradetSupportYears', '_true')
  return `/search?${query}`
}

export function registrationFilters(params: URLSearchParams) {
  const filters = new URLSearchParams()
  if (params.getAll('dataset').includes('reg') || params.has('teamId') || params.has('sprakradetSupportYears')) {
    for (const key of ['dataset', 'teamId', 'sprakradetSupportYears']) {
      for (const value of params.getAll(key)) filters.append(key, value)
    }
  }
  return filters
}
