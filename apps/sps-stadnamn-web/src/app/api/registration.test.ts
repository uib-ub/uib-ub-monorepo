import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'
import type { NextRequest } from 'next/server'
import { renderWithImages } from '@/app/render-with-images'
import { proxy } from '@/proxy'
import { registrationFilters, setSupportedTeamsOnly } from '@/lib/registration-search'
import { getAutocompleteSelection } from '@/state/hooks/autocomplete-data'
import { extractFacets } from './_utils/facets'
import { getQueryString } from './_utils/query-string'
import { GET as search } from './search/route'
import { POST as list } from './search/list/route'
import { GET as table } from './search/table/route'
import { GET as download } from './download/route'
import { POST as fuzzy } from './search/fuzzy/route'
import { GET as autocomplete } from './autocomplete/route'
import { GET as markers } from './markers/[precision]/[x]/[y]/route'
import { GET as facet } from './facet/route'
import { GET as present } from './fieldsPresent/route'
import { GET as teams } from './reg-teams/route'
import { fetchStats } from './_utils/stats'

const origin = 'https://example.invalid'
const request = (params: string) => new Request(origin + '/?' + params)
const uuid = '00000000-0000-3000-8000-000000000002'
const old = '00000000-0000-3000-8000-000000000001'
const teamId = '00000000-0000-3000-8000-000000000003'
const team = { teamId, teamName: 'Fjellag', postCount: 1, sprakradetSupportYears: [2021, 2024] }
const place = {
  uuid, teamId, teamName: team.teamName, label: 'Fjell', altLabels: ['Fjellet'],
  redirects: [old], sprakradetSupportYears: team.sprakradetSupportYears,
  adm1: ['Vestland'], adm2: ['Bergen'], knr: ['4601'], gnr: ['15'], bnr: ['1', '4'], cadastre: [{ gnr: 15, bnr: 4 }],
  cadastrePath: ['4601-15/4'], placeType: 'Myr, mose', sosi: ['myr'], wikiAdm: 'Q26793', year: '1931', resources: ['geo', 'note'],
  group: { id: 'test-group', label: 'Fjell', suggest: 'fjell' },
  h3: '8908308280fffff', location: { type: 'Point', coordinates: [5, 60] },
  rawData: { locationTypeFreetext: 'Ei lang skildring. '.repeat(60) }, content: { note: 'Ei <b>skildring</b>.' },
}
const index = 'search-stadnamn-reg-1'
const params = 'dataset=reg&teamId=' + teamId + '&sprakradetSupportYears=2024'
const year = 'sprakradetSupportYears'

// Select the server condition for the marker package alone, keeping normal React for the tests.
async function serverRoutes() {
  const hooks = registerHooks({
    resolve(id, context, resolve) {
      return resolve(id, id === 'server-only' ? { ...context, conditions: [...context.conditions, 'react-server'] } : context)
    },
  })
  try {
    return {
      teamPage: (await import('../info/datasets/reg/innsamlingslag/[teamId]/page')).default,
      page: (await import('../uuid/[uuid]/page')).default,
      searchPage: (await import('../search/page')).default,
      card: (await import('./card/route')).GET,
      doc: (await import('./doc/route')).GET,
      api: (await import('./uuid/[uuid]/route')).GET,
    }
  } finally {
    hooks.deregister()
  }
}

test('the default reader, list, suggestions and tiles use REG place fields and never select teams', async t => {
  const calls: { url: string, body: any }[] = []
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    calls.push({ url, body: JSON.parse(String(init.body)) })
    return Response.json({ hits: { hits: [] } })
  })
  await search(request('q=Fjell'))
  const req = request(params + '&q=Fjell')
  await list(new Request(req, { method: 'POST', body: '{}' }))
  await autocomplete(req)
  await markers(req, { params: Promise.resolve({ precision: '5', x: '16', y: '9' }) })
  for (const { url, body } of calls) {
    assert.match(url, /-all\/_search/)
    assert.deepEqual(body.query.bool.must_not.map((item: any) => item.prefix._index),
      ['search-stadnamn-reg_t-', 'search-stadnamn-snor-'])
  }
  assert.ok(calls[0].body.query.bool.must.bool.must.query_string.fields.includes('altLabels^4'))
  for (const { body } of calls.slice(1)) {
    const filters = body.query.bool.must.bool.filter
    assert.ok(filters.some((f: any) => f.bool?.should?.[0].term?._index?.endsWith('-reg')))
    assert.ok(filters.some((f: any) => f.bool?.should?.[0].terms?.teamId?.[0] === teamId))
    assert.ok(filters.some((f: any) => f.bool?.should?.[0].terms?.[year]?.[0] === 2024))
  }
  assert.equal(calls[1].body.collapse.field, 'group.id')
  assert.ok(calls[1].body.fields.includes('placeType'))
  assert.equal(calls[2].body.collapse.field, 'group.suggest')
  assert.equal(calls[3].body.aggs.grid.geotile_grid.field, 'location')
  const hit = { fields: { 'group.id': [place.group.id], uuid: [uuid], label: ['Fjell'], location: [place.location] } }
  assert.deepEqual(getAutocompleteSelection([hit], 1), { group: 'test-group', inputString: 'Fjell', coordinates: [5, 60] })
  assert.equal(getAutocompleteSelection([hit], 1, true)?.group, uuid)
  await list(new Request(origin + '/?dataset=reg&sourceView=on', { method: 'POST', body: '{}' }))
  assert.equal(calls.pop()?.body.collapse, undefined)
  for (const code of ['snor', 'reg_t', '*', 'reg,reg_t']) {
    assert.equal((await search(request('perspective=' + code))).status, 400)
  }
  assert.equal(calls.length, 4)
})

test('table, exports, fuzzy search, autocomplete and map tiles apply the same team and support filters', async t => {
  const queries: any[] = []
  t.mock.method(globalThis, 'fetch', async (_url: string, init: RequestInit) => {
    queries.push(JSON.parse(String(init.body)).query.bool.must.bool.filter)
    return Response.json({ hits: { hits: [] } })
  })
  for (const support of ['_true', '_false', '2021&' + year + '=2024']) {
    queries.length = 0
    const req = request('teamId=' + teamId + '&' + year + '=' + support + '&q=Fjell')
    await search(req)
    await table(req)
    await download(req)
    await fuzzy(new Request(req, { method: 'POST', body: JSON.stringify({ searchTerms: ['Fjell'] }) }))
    await autocomplete(req)
    await markers(req, { params: Promise.resolve({ precision: '5', x: '16', y: '9' }) })
    assert.equal(queries.length, 6)
    for (const filters of queries) {
      const facets = filters.filter((f: any) => !f.geo_grid)
      assert.equal(facets[0].bool.should[0].terms.teamId[0], teamId)
      assert.deepEqual(facets.slice(0, 2), queries[0].slice(0, 2))
      assert.ok(filters.some((f: any) => f.term?._index?.endsWith('-reg')))
    }
  }
})

test('map, list, table and download use the oppslagsform as the main name, however the index stores it', async t => {
  const forms = { lookupForm: 'Åa', recordedForm: '´åæ' }
  const read = async (label: string, altLabels: string[], code = 'reg', rawData: object = forms) => {
    const hit = () => ({ _index: `search-stadnamn-${code}-1`, _source: { rawData },
      fields: { label: [label], 'group.label': [label], altLabels } })
    t.mock.method(globalThis, 'fetch', async () => Response.json({
      hits: { hits: [hit()] },
      aggregations: { grid: { buckets: [{ groups: { buckets: [{ top: { hits: { hits: [hit()] } } }] } }] } },
    }))
    const tile = await (await markers(request(''), { params: Promise.resolve({ precision: '5', x: '16', y: '9' }) })).json()
    const rows = await (await list(new Request(origin, { method: 'POST', body: '{}' }))).json()
    const file = await (await download(request(''))).json()
    return [tile.aggregations.grid.buckets[0].groups.buckets[0].top.hits.hits[0], rows.hits.hits[0], file.hits.hits[0]]
  }
  for (const stored of [['´åæ', 'Åa'], ['Åa', '´åæ']]) {
    for (const hit of await read(stored[0], [stored[1]])) {
      assert.deepEqual(hit.fields, { label: ['Åa'], 'group.label': ['Åa'], altLabels: ['´åæ'] })
      assert.ok(!hit._source)
    }
  }
  for (const [hit] of [await read('Å', ['Aa'], 'ssr'), await read('Å', ['Aa'], 'reg', {})]) {
    assert.deepEqual(hit.fields, { label: ['Å'], 'group.label': ['Å'], altLabels: ['Aa'] })
  }
  t.mock.method(globalThis, 'fetch', async () => Response.json({ hits: { hits: [{ _index: index,
    _source: { label: '´åæ', altLabels: ['Åa'], group: { id: 'a', label: '´åæ' }, rawData: forms } }] } }))
  const row = (await (await table(request('dataset=reg'))).json()).hits.hits[0]._source
  assert.deepEqual(row, { label: 'Åa', altLabels: ['´åæ'], group: { id: 'a', label: 'Åa' }, rawData: forms })
})

test('supported teams toggle uses the REG existence filter and keeps other search choices', () => {
  const current = new URLSearchParams(params + '&sourceView=on&mode=table&q=Fjell&page=3&doc=old&' + year + '=_false')
  const supported = setSupportedTeamsOnly(current, true)
  assert.deepEqual(supported.getAll(year), ['_true'])
  assert.equal(supported.get('teamId'), teamId)
  assert.equal(supported.get('mode'), 'table')
  assert.equal(supported.has('page'), false)
  assert.equal(supported.has('doc'), false)
  const filters = extractFacets(request(supported.toString())).termFilters as any[]
  assert.deepEqual(filters[1].bool.should[0].bool.should, [{ exists: { field: year } }])
  const cleared = setSupportedTeamsOnly(supported, false)
  assert.equal(cleared.has(year), false)
  assert.equal(cleared.get('dataset'), 'reg')
  assert.equal(cleared.get('sourceView'), 'on')
  assert.equal(cleared.get('q'), 'Fjell')
  current.append(year, '!2021')
  const excluded = setSupportedTeamsOnly(current, true)
  assert.deepEqual(excluded.getAll(year), ['_true', '!2021'])
  assert.deepEqual(setSupportedTeamsOnly(excluded, false).getAll(year), ['!2021'])
})

test('year membership uses integer terms, indexed existence and an independent missing bucket', async t => {
  const filters = (values: string) => extractFacets(request(values)).termFilters as any[]
  const repeated = params + '&sprakradetSupportYears=2021'
  const selected = filters(repeated)[1].bool.should[0].terms[year]
  assert.deepEqual(selected, [2024, 2021])
  assert.deepEqual(registrationFilters(new URLSearchParams(repeated + '&q=Fjell')).toString(), repeated)
  assert.deepEqual(filters(year + '=_true')[0].bool.should[0].bool.should, [{ exists: { field: year } }])
  assert.deepEqual(filters(year + '=_false')[0].bool.should[0].bool.must_not, [{ exists: { field: year } }])
  assert.deepEqual(filters(year + '=!2021')[0].bool.must_not[0].terms[year], [2021])
  assert.deepEqual(filters(year + '=bad')[0], { match_none: {} })
  const calls: any[] = []
  t.mock.method(globalThis, 'fetch', async (_url: string, init: RequestInit) => {
    calls.push(JSON.parse(String(init.body)))
    return Response.json({ hits: { total: { value: 3 } }, aggregations: {
      [year]: { buckets: [{ key: 2024, doc_count: 2 }, { key: 2021, doc_count: 1 }] }, missingValues: { doc_count: 1 },
    } })
  })
  const response = await facet(request('dataset=reg&facets=' + year))
  assert.deepEqual(calls[0].aggs[year].terms, { field: year, size: 100 })
  assert.equal(calls[0].aggs.missingValues.missing.field, year)
  assert.deepEqual((await response.json()).aggregations[year].buckets, [
    { key: '_true', doc_count: 2 }, { key: 2024, doc_count: 2 },
    { key: 2021, doc_count: 1 }, { key: '_false', doc_count: 1 },
  ])
  for (const query of [year + '=_false', 'facets=' + year, 'facets=teamId']) {
    assert.ok(filters(query).some(f => f.term?._index?.endsWith('-reg')))
  }
  await present(request('dataset=reg'))
  const fields = calls[1].aggs.fields_present
  for (const key of [year, 'teamId']) {
    assert.equal(fields.filters.filters[key].exists.field, key)
    assert.equal(fields.aggs[key].terms.field, key)
  }
  for (const [key, field] of [['placeType', 'placeType.keyword'], ['gnr', 'gnr.keyword'], ['sosi', 'sosi'], ['year', 'year.keyword']]) {
    await facet(request('dataset=reg&facets=' + key))
    assert.equal(calls.at(-1).aggs[key].terms.field, field)
  }
})

test('dataset statistics count all registrations once in REG', async t => {
  const queries: any[] = []
  t.mock.method(globalThis, 'fetch', async (url: string, options: RequestInit) => {
    if (url.includes('-iiif_')) return Response.json({ aggregations: {} })
    queries.push(JSON.parse(String(options.body)))
    return Response.json({
      hits: { total: { value: 2 } },
      aggregations: {
        datasets: { buckets: [{ key: index, doc_count: 2 }] },
        groups: { unique_group_ids: { value: 2 } },
      },
    })
  })
  const stats = await fetchStats()
  assert.deepEqual(Object.keys(stats.datasets), ['reg'])
  assert.equal(stats.datasets.reg.doc_count, 2)
  assert.ok(!Object.hasOwn(queries[0].aggs, 'fundedRegistrations'))
})

test('old SNOR links go to REG without inferring team support', async () => {
  const { searchPage } = await serverRoutes()
  for (const dataset of ['snor', ['snor', 'reg', 'ssr']]) {
    await assert.rejects(searchPage({ searchParams: Promise.resolve({ dataset, q: 'Fjell' }) }), (e: any) => {
      const target = new URL(e.digest.split(';')[2], origin)
      assert.equal(target.pathname, '/search')
      assert.equal(target.searchParams.get('q'), 'Fjell')
      assert.deepEqual(target.searchParams.getAll('dataset'), Array.isArray(dataset) ? ['reg', 'ssr'] : ['reg'])
      assert.equal(target.searchParams.has(year), false)
      return true
    })
  }
  const info = await proxy(new Request(origin + '/info/datasets/snor?lang=nn') as NextRequest)
  assert.equal(info?.headers.get('location'), origin + '/info/datasets/reg?lang=nn')
  const detail = await proxy(new Request(origin + '/view/snor/doc/' + old) as NextRequest)
  assert.equal(detail?.headers.get('location'), origin + '/uuid/' + old)
  const legacy = await proxy(new Request(origin + '/view/snor?q=Fjell') as NextRequest)
  const url = new URL(legacy!.headers.get('location')!)
  assert.equal(url.pathname, '/search')
  assert.equal(url.searchParams.get('dataset'), 'reg')
  assert.equal(url.searchParams.get('q'), 'Fjell')
  assert.equal(url.searchParams.has(year), false)
  const filtered = await proxy(new Request(origin + '/view/snor?teamId=' + teamId + '&' + year + '=2021&' + year + '=2024') as NextRequest)
  const explicit = new URL(filtered!.headers.get('location')!).searchParams
  assert.equal(explicit.get('teamId'), teamId)
  assert.deepEqual(explicit.getAll(year), ['2021', '2024'])
})

test('farm numbers match one parcel in REG, from both filters and the search field', () => {
  const guard = (filters: any[]) => filters.find(f => f.bool?.must_not?.[0]?.bool?.should)?.bool.must_not[0].bool
  const facets = (values: string) => guard(extractFacets(request(values)).termFilters as any[])
  const typed = (q: string) => guard(getQueryString({ q }).simple_query_string.bool.should[1].bool.filter)
  for (const rule of [facets('gnr=201&bnr=1'), typed('201/1')]) {
    assert.match(rule.filter[0].term._index, /-reg$/)
    assert.equal(rule.should.length, 1)
    assert.deepEqual(rule.should[0].bool.must_not[0].nested.query.bool.filter,
      [{ terms: { 'cadastre.gnr': [201] } }, { terms: { 'cadastre.bnr': [1] } }])
  }
  for (const rule of [facets('knr=1003&gnr=233&bnr=10'), typed('1003-233/10')]) {
    assert.deepEqual(rule.should[1].bool.must_not, [{ terms: { 'cadastrePath.keyword': ['1003-233/10'] } }])
  }
  for (const rule of [facets('knr=1003&gnr=233'), typed('1003-233')]) {
    assert.deepEqual(rule.should[0].bool.must_not,
      [{ terms: { 'cadastrePath.keyword': ['1003-233'] } }, { prefix: { 'cadastrePath.keyword': '1003-233/' } }])
  }
  for (const values of ['gnr=201', 'bnr=1', 'gnr=201&bnr=_true', 'gnr=201&bnr=!1', 'gnr=a&bnr=1']) assert.equal(facets(values), undefined)
})

test('the metadata route returns only team IDs and names', async t => {
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    assert.match(url, /-reg_t\/_search$/)
    const query = JSON.parse(String(init.body))
    assert.deepEqual(query._source, ['teamId', 'teamName'])
    assert.deepEqual(query.query.range.postCount, { gt: 0 })
    return Response.json({ hits: { hits: [{ _source: team }] } })
  })
  assert.deepEqual(await (await teams()).json(), { [teamId]: team.teamName })
})

test('the team info page shows support years and a scoped search link, and 404s for unknown teams', async t => {
  const { teamPage } = await serverRoutes()
  let hits: any[] = [{ _source: { ...team, lastEditedAt: '2025-04-28' } }]
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    assert.match(url, /-reg_t\/_search$/)
    assert.equal(init.cache, 'no-store')
    assert.deepEqual(JSON.parse(String(init.body)).query.bool.filter[0], { term: { teamId } })
    return Response.json({ hits: { hits } })
  })
  const props = { params: Promise.resolve({ teamId }) }
  const html = renderWithImages(await teamPage(props))
  assert.match(html, /<nav.*href="\/info\/datasets\/reg".*<h1[^>]*>Fjellag<\/h1>/)
  assert.match(html, /Tilskot frå Språkrådet<\/dt><dd>2021, 2024<\/dd>/)
  assert.doesNotMatch(html, /<img/)
  assert.match(html, /28\.0?4\.2025/)
  assert.ok(html.includes('teamId=' + teamId))
  hits = [{ _source: { ...team, [year]: [] } }]
  assert.doesNotMatch(renderWithImages(await teamPage(props)), /Språkrådet<\/dt>/)
  hits = []
  await assert.rejects(teamPage(props), { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' })
})

test('source and group cards keep the filters, free text, flat names and safe links without media', async t => {
  const { card } = await serverRoutes()
  const links = ['https://example.invalid/1', 'malformed', 'https://example.invalid/2']
  const fields = { uuid: [uuid], 'group.id': ['test-group'], label: ['Fjell'], 'group.label': ['Fjell'],
    'content.note': [place.content.note], altLabels: place.altLabels, teamName: [place.teamName], links,
    placeType: [place.placeType], gnr: place.gnr, bnr: place.bnr, cadastre: [{ gnr: [15], bnr: [4] }] }
  const url = 'https://example.invalid/archive'
  const hit = { fields: { ...fields, [year]: team[year] }, _index: index, _source: { rawData: { ...place.rawData, url,
    lookupForm: 'Fjellet', recordedForm: 'Fjell', preposition: 'på', dative: 'Fjello', pronunciations: ['fjel'] } } }
  const queries: any[] = []
  t.mock.method(globalThis, 'fetch', async (_url: string, init: RequestInit) => {
    const query = JSON.parse(String(init.body))
    queries.push(query)
    const row = query.collapse ? { ...hit, inner_hits: { items: { hits: { hits: [hit] } } } } : hit
    return Response.json({ hits: { hits: [row], total: { value: 1 } } })
  })
  for (const source of [true, false]) {
    const id = source ? uuid : 'test-group'
    const r = await card(request(params + '&id=' + id + (source ? '&sourceView=on' : '')))
    const data = await r.json()
    assert.equal(data.id, id)
    const filters = queries.at(-1).query.bool.must.bool.filter
    assert.equal(filters[0].bool.should[0].terms.teamId[0], teamId)
    assert.equal(filters[1].bool.should[0].terms[year][0], 2024)
    assert.equal(data.label, 'Fjellet')
    assert.ok(queries.at(-1).fields.includes('placeType'))
    assert.deepEqual([data.fields.placeType, data.fields.gnr, data.fields.bnr], [['Myr, mose'], ['15'], ['4']])
    assert.deepEqual(data.additionalLabels, ['Fjell'])
    assert.equal(data.textItems[0].text, place.rawData.locationTypeFreetext + '\n\n' + place.content.note)
    const projection = queries.at(-1).collapse?.inner_hits ?? queries.at(-1)
    assert.ok(projection.fields.includes(year))
    assert.deepEqual(projection._source, ['rawData.locationTypeFreetext', 'rawData.url',
      ...['lookupForm', 'recordedForm', 'preposition', 'dative', 'pronunciations'].map(key => 'rawData.' + key)])
    assert.deepEqual(data.textItems[0].names, {
      lookupForm: 'Fjellet', recordedForm: 'Fjell', preposition: 'på', dative: 'Fjello', pronunciations: ['fjel'] })
    assert.deepEqual(data.textItems[0][year], team[year])
    assert.deepEqual(data.textItems[0].links, [links[0], links[2], url])
    assert.equal(data.textItems[0].teamName, place.teamName)
    assert.ok(!data.audioItems && !data.iiifItems)
  }
})

test('REG exports page past the result window by UUID and keep all selected years', async t => {
  t.mock.method(globalThis, 'fetch', async (_url: string, init: RequestInit) => {
    const query = JSON.parse(String(init.body))
    assert.equal(init.cache, 'no-store')
    assert.deepEqual(query.sort, [{ uuid: 'asc' }])
    assert.deepEqual(query.search_after, [uuid])
    assert.equal(query.track_total_hits, true)
    assert.deepEqual(query.query.bool.must.bool.filter[1].bool.should[0].terms[year], [2024, 2021])
    return Response.json({ hits: { hits: [] } })
  })
  const response = await download(request(params + '&' + year + '=2021&downloadAfter=' + uuid))
  assert.equal(response.status, 200)
  assert.match(response.headers.get('cache-control')!, /no-store/)
})

test('source cards resolve old UUIDs independently of years and never reuse a withdrawn response', async t => {
  const { card } = await serverRoutes()
  let published = true
  t.mock.method(globalThis, 'fetch', async (_url: string, init: RequestInit) => {
    const query = JSON.parse(String(init.body))
    assert.equal(init.cache, 'no-store')
    const lookup = query.query.bool.must.bool.filter.at(-1).bool.should
    assert.equal(lookup[0].term.uuid, old)
    const redirect = lookup[1].bool.filter
    assert.match(redirect[0].term._index, /-reg$/)
    assert.equal(redirect[1].term.redirects, old)
    const hits = published ? [{ _index: index, fields: { uuid: [uuid], teamName: [team.teamName] } }] : []
    return Response.json({ hits: { hits, total: { value: hits.length } } })
  })
  for (published of [true, false, true]) {
    const response = await card(request('sourceView=on&id=' + old))
    assert.equal(response.status, published ? 200 : 404)
    assert.match(response.headers.get('cache-control')!, /no-store/)
    if (published) {
      const data = await response.json()
      assert.equal(data.id, uuid)
      assert.deepEqual(data.textItems[0][year], [])
    }
  }
})

test('historic and canonical UUIDs follow publication across both APIs and every file route', async t => {
  const { api, doc, page } = await serverRoutes()
  const read = (id: string) => api(request(''), { params: Promise.resolve({ uuid: id }) })
  let hits: any[] = []
  const modes: RequestCache[] = []
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    modes.push(init.cache!)
    if (url.startsWith(origin + '/api/uuid/')) return read(url.split('/').pop()!)
    return Response.json({ hits: { hits } })
  })
  const stale = { _index: 'search-stadnamn-snor-1', _source: { uuid: old, label: 'Retired' } }
  const reg = { _index: index, _source: place }
  for (const years of [null, [2021, 2024], null, []]) {
    hits = years ? [{ ...reg, _source: { ...place, [year]: years } }] : []
    for (const id of [old, uuid]) {
      const landing = page({ params: Promise.resolve({ uuid: id }) })
      if (!years) await assert.rejects(landing, { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' })
      else if (id === old) await assert.rejects(landing, { digest: `NEXT_REDIRECT;replace;/uuid/${uuid};307;` })
      else assert.ok(await landing)
      const detail = await doc(request('uuid=' + id))
      assert.equal(detail.status, years ? 200 : 404)
      assert.match(detail.headers.get('cache-control')!, /no-store/)
      assert.equal((await detail.json()).hits.hits[0]?._source.uuid, years ? uuid : undefined)
      for (const ext of ['json', 'jsonld', 'geojson']) {
        const response = await proxy(new Request(origin + '/uuid/' + id + '.' + ext) as NextRequest)
        assert.equal(response?.status, years ? 200 : 404)
        assert.match(response!.headers.get('cache-control')!, /no-store/)
        if (years) assert.ok((await response!.text()).includes(uuid))
      }
    }
  }
  const scoped = await doc(request('dataset=snor&uuid=' + old))
  assert.equal((await scoped.json()).hits.hits[0]._source.uuid, uuid)
  hits = [stale, reg]
  assert.equal((await (await read(old)).json())._source.uuid, uuid)
  hits = [stale]
  assert.equal((await read(old)).status, 404)
  hits = [{ _index: 'search-stadnamn-reg_t-1', _source: team }]
  assert.equal((await read(teamId)).status, 404)
  hits = [{ _index: index, _source: { uuid } }]
  assert.equal((await read(old)).status, 404)
  assert.equal((await read(uuid)).status, 200)
  hits = [reg, { ...reg, _index: 'search-stadnamn-reg-2' }]
  assert.equal((await read(old)).status, 404)
  assert.equal((await doc(request('dataset=reg_t&uuid=' + teamId))).status, 400)
  assert.ok(modes.every(mode => mode === 'no-store'))
})
