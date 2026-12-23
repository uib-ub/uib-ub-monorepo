/**
 * knr, gnr and bnr are independent lists on a REG post, so matching them separately
 * can combine numbers from different parcels. Exclude those combinations. Posts
 * without parcel data and other datasets are unaffected.
 */
export function registrationParcelFilter(knr: string[], gnr: string[], bnr: string[]) {
  if (!gnr.length || !(knr.length || bnr.length)) return null
  // cadastre is mapped as integer, and other values would fail the whole search.
  if (![...gnr, ...bnr].every(value => /^\d{1,9}$/.test(value))) return null

  const nested = (query: object) => ({ nested: { path: 'cadastre', query, ignore_unmapped: true } })
  const mismatches: object[] = []
  if (bnr.length) {
    mismatches.push({ bool: {
      filter: [nested({ exists: { field: 'cadastre.gnr' } })],
      must_not: [nested({ bool: { filter: [
        { terms: { 'cadastre.gnr': gnr.map(Number) } },
        { terms: { 'cadastre.bnr': bnr.map(Number) } },
      ] } })],
    } })
  }
  if (knr.length) {
    // Only cadastrePath (knr-gnr/bnr) ties a parcel to its municipality.
    const field = 'cadastrePath.keyword'
    const farms = knr.flatMap(k => gnr.map(g => `${k}-${g}`))
    mismatches.push({ bool: {
      filter: [{ exists: { field } }],
      must_not: bnr.length
        ? [{ terms: { [field]: farms.flatMap(farm => bnr.map(b => `${farm}/${b}`)) } }]
        : [{ terms: { [field]: farms } }, ...farms.map(farm => ({ prefix: { [field]: `${farm}/` } }))],
    } })
  }
  return { bool: { must_not: [{ bool: {
    filter: [{ term: { _index: `search-stadnamn-${process.env.SN_ENV}-reg` } }],
    should: mismatches,
    minimum_should_match: 1,
  } }] } }
}
