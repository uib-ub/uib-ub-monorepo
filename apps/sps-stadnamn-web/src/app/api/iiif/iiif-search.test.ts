import assert from 'node:assert/strict'
import test from 'node:test'
import { fetchIIIFCollectionItems } from './iiif-search'

test('IIIF exports all KART children, including ties at a page boundary', async t => {
  const docs = Array.from({ length: 273 }, (_, i) => ({
    uuid: String(i).padStart(3, '0'), type: 'Manifest', label: { no: String(i) },
  }))
  const queries: { query: unknown, sort: string[], search_after?: [number, string] }[] = []
  t.mock.method(globalThis, 'fetch', async (_url: string, options: RequestInit) => {
    const query = JSON.parse(String(options.body))
    queries.push(query)
    const start = query.search_after ? Number(query.search_after[1]) + 1 : 0
    const hits = docs.slice(start, start + (query.size ?? 10)).map(doc => ({
      _source: doc, sort: [1, doc.uuid],
    }))
    return Response.json({ hits: { hits } })
  })

  const { items, status } = await fetchIIIFCollectionItems('kvinnherad')
  assert.equal(status, 200)
  assert.deepEqual(items, docs)
  assert.deepEqual(queries[0].query, { term: { partOf: 'kvinnherad' } })
  assert.deepEqual(queries[0].sort, ['order', 'uuid'])
  assert.equal(queries[0].search_after, undefined)
  assert.deepEqual(queries[1].search_after, [1, '249'])
})

test('a partial Elasticsearch response cannot be exported as a complete collection', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    timed_out: true, hits: { hits: [] },
  }))
  assert.deepEqual(await fetchIIIFCollectionItems('oslo'), { items: null, status: 502 })
})

test('a repeated full page stops the collection export instead of looping', async t => {
  const hits = Array.from({ length: 250 }, (_, i) => ({ _source: { uuid: String(i) }, sort: [i, String(i)] }))
  let calls = 0
  t.mock.method(globalThis, 'fetch', async () => {
    if (++calls > 2) return Response.json({}, { status: 500 })
    return Response.json({ hits: { hits } })
  })
  assert.deepEqual(await fetchIIIFCollectionItems('oslo'), { items: null, status: 502 })
  assert.equal(calls, 2)
})
