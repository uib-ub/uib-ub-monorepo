/** Old SNOR bookmarks select REG. Support years are an independent filter. */
export function registrationSearchHref(params = new URLSearchParams()) {
  const query = new URLSearchParams(params)
  query.set('dataset', 'reg')
  if (!query.has('sourceView')) query.set('sourceView', 'on')
  return `/search?${query}`
}

export function onlyRegistrations(params: URLSearchParams) {
  const datasets = params.getAll('dataset')
  return params.has('teamId') || params.has('sprakradetSupportYears') ||
    (datasets.length === 1 && ['reg', 'snor'].includes(datasets[0]))
}

/** Any recorded support replaces individual years and the "no support" choice. */
export function setSupportedTeamsOnly(current: URLSearchParams, checked: boolean) {
  const params = new URLSearchParams(current)
  const field = 'sprakradetSupportYears'
  if (checked) {
    const exclusions = params.getAll(field).filter(value => /^!\d+$/.test(value))
    params.set(field, '_true')
    for (const value of exclusions) params.append(field, value)
  } else {
    params.delete(field, '_true')
  }
  for (const key of ['page', 'parent', 'zoom', 'center', 'doc', 'group', 'init']) params.delete(key)
  return params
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
