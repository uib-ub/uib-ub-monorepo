import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'
import type { NextRequest } from 'next/server'
import { proxy } from '@/proxy'
import { registrationFilters } from '@/lib/registration-search'
import { getAutocompleteSelection } from '@/state/hooks/autocomplete-data'
import { extractFacets } from './_utils/facets'
import { GET as search } from './search/route'
import { POST as list } from './search/list/route'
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
const team = { uuid: teamId, teamName: 'Fjellag', postCount: 1, sprakradetSupportYears: [2021, 2024] }
const place = {
  uuid, teamId, teamName: team.teamName, dataset: 'reg', label: 'Fjell', altLabels: ['Fjellet'],
  redirects: [old], sprakradetSupportYears: team.sprakradetSupportYears,
  adm1: 'Vestland', adm2: 'Bergen', group: { id: 'test-group', label: 'Fjell', suggest: 'fjell' },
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
    return Response.json({ aggregations: {
      [year]: { buckets: [{ key: 2024, doc_count: 1 }] }, missingValues: { doc_count: 1 },
    } })
  })
  const response = await facet(request('dataset=reg&facets=' + year))
  assert.deepEqual(calls[0].aggs[year].terms, { field: year, size: 100 })
  assert.equal(calls[0].aggs.missingValues.missing.field, year)
  assert.deepEqual((await response.json()).aggregations[year].buckets.map((b: any) => b.key), [2024, '_false'])
  await present(request('dataset=reg'))
  const fields = calls[1].aggs.fields_present
  for (const key of [year, 'teamId']) {
    assert.equal(fields.filters.filters[key].exists.field, key)
    assert.equal(fields.aggs[key].terms.field, key)
  }
})

test('the SNOR landing page counts funded registrations without adding a second place dataset', async t => {
  const queries: any[] = []
  t.mock.method(globalThis, 'fetch', async (url: string, options: RequestInit) => {
    if (url.includes('-iiif_')) return Response.json({ aggregations: {} })
    queries.push(JSON.parse(String(options.body)))
    return Response.json({
      hits: { total: { value: 2 } },
      aggregations: {
        datasets: { buckets: [{ key: index, doc_count: 2 }] },
        groups: { unique_group_ids: { value: 2 } },
        fundedRegistrations: { doc_count: 1 },
      },
    })
  })
  const stats = await fetchStats()
  assert.deepEqual(Object.keys(stats.datasets), ['reg'])
  assert.equal(stats.fundedCount, 1)
  const filters = queries[0].aggs.fundedRegistrations.filter.bool.filter
  assert.ok(filters[0].term._index.endsWith('-reg'))
  assert.deepEqual(filters[1].exists, { field: year })
  const legacy = await proxy(new Request(origin + '/view/snor?q=Fjell') as NextRequest)
  const url = new URL(legacy!.headers.get('location')!)
  assert.equal(url.pathname, '/search')
  assert.equal(url.searchParams.get('dataset'), 'reg')
  assert.equal(url.searchParams.get('q'), 'Fjell')
  assert.equal(url.searchParams.get(year), '_true')
})

test('the metadata route returns only team IDs and names', async t => {
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    assert.match(url, /-reg_t\/_search$/)
    assert.deepEqual(JSON.parse(String(init.body))._source, ['uuid', 'teamName'])
    return Response.json({ hits: { hits: [{ _source: team }] } })
  })
  assert.deepEqual(await (await teams()).json(), { [teamId]: team.teamName })
})

test('source and group cards keep the filters, free text, flat names and safe links without media', async t => {
  const { card } = await serverRoutes()
  const links = ['https://example.invalid/1', 'malformed', 'https://example.invalid/2']
  const fields = { uuid: [uuid], 'group.id': ['test-group'], label: ['Fjell'], 'group.label': ['Fjell'],
    'content.note': [place.content.note], altLabels: place.altLabels, teamName: [place.teamName], links }
  const hit = { fields, _index: index, _source: place }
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
    assert.deepEqual(data.additionalLabels, ['Fjellet'])
    assert.equal(data.textItems[0].text, place.rawData.locationTypeFreetext + '\n\n' + place.content.note)
    assert.deepEqual(data.textItems[0].links, [links[0], links[2]])
    assert.equal(data.textItems[0].teamName, place.teamName)
    assert.ok(!data.audioItems && !data.iiifItems)
  }
})

test('historic and canonical UUIDs follow publication across both APIs and every file route', async t => {
  const { api, doc } = await serverRoutes()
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
      const detail = await doc(request('uuid=' + id))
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
