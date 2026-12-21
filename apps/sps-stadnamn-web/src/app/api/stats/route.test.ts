import assert from 'node:assert/strict'
import test from 'node:test'
import { GET } from './route'

test('only complete public statistics qualify for CDN caching', async t => {
  let timedOut = false
  let datasets: { buckets: unknown[] } | undefined = { buckets: [] }
  t.mock.method(globalThis, 'fetch', async (url: string) => Response.json(url.includes('iiif_') ? {
    timed_out: timedOut,
    aggregations: { total_images: { value: 0 }, total_audio: { value: 0 } },
  } : {
    hits: { total: { value: 0 } },
    aggregations: { datasets, groups: { unique_group_ids: { value: 0 } } },
  }))
  const complete = await GET()
  assert.equal(complete.headers.get('Vercel-CDN-Cache-Control'), 'public, s-maxage=300')
  assert.equal((await complete.json()).groupCount, 0)

  timedOut = true
  const incomplete = await GET()
  assert.equal(incomplete.headers.get('Vercel-CDN-Cache-Control'), null)
  assert.equal(incomplete.headers.get('Cache-Control'), 'no-store')

  timedOut = false
  datasets = undefined
  const missingCounts = await GET()
  assert.equal(missingCounts.headers.get('Vercel-CDN-Cache-Control'), null)
  assert.equal(missingCounts.headers.get('Cache-Control'), 'no-store')
})
