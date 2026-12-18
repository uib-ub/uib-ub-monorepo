import assert from 'node:assert/strict'
import test from 'node:test'
import { datasetTitles, listedDatasets, publishDates } from '@/config/metadata-config'
import { findDatasets } from './dataset-search'

function search(query: string) {
  return findDatasets(new URLSearchParams(query), {})
}

test('datasets are sorted by name by default, with title hits first for text searches', () => {
  assert.deepEqual(search('').toSorted(), listedDatasets.toSorted())
  assert.deepEqual(search(''), search('sort=namn'))
  const hits = search('search=+NoRsKe+')
  assert.equal(hits[0], 'rygh')
  assert.ok(hits.includes('geonames'))
  assert.notDeepEqual(hits, search('search=norske&sort=namn'))
  assert.deepEqual(search('search=zzzzzzzz'), [])
})

test('dataset links can combine text, types, multiple resources and fields', () => {
  assert.deepEqual(search('search=Hord&types=collection&resources=audio&resources=coordinates&fields=Kommune'), ['hord'])
  assert.deepEqual(search('resources=audio&resources=image'), [])
})

test('sorting by number of entries keeps missing stats last in either direction', () => {
  const counts = { hord: { doc_count: 10 }, bsn: { doc_count: 2 }, rygh: { doc_count: 0 } }
  const sorted = (sort: string) => findDatasets(new URLSearchParams({ sort }), counts).slice(0, 3)
  assert.deepEqual(sorted('oppslag'), ['rygh', 'bsn', 'hord'])
  assert.deepEqual(sorted('-oppslag'), ['hord', 'bsn', 'rygh'])
})

test('sorting works with Norwegian titles and publication dates within filtered results', () => {
  const collator = new Intl.Collator('nn', { numeric: true, sensitivity: 'base' })
  const codes = search('types=public')
  assert.deepEqual(search('types=public&sort=namn'), [...codes].sort((a, b) => collator.compare(datasetTitles[a], datasetTitles[b])))
  const dates = search('types=public&sort=-dato').map(code => publishDates[code])
  assert.deepEqual(dates, codes.map(code => publishDates[code]).sort().reverse())
})
