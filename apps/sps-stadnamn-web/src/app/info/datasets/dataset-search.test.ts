import assert from 'node:assert/strict'
import test from 'node:test'
import { datasetDescriptions, datasetShortDescriptions, datasetTitles, listedDatasets, publishDates } from '@/config/metadata-config'
import { facetField, fieldConfig } from '@/config/search-config'
import { contentSettings } from '@/config/server-config'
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

test('the December registers have searchable titles, publication dates and map search', () => {
  for (const [code, title] of Object.entries({
    m1904: 'Matrikkelen 1904',
    n50: 'N50 (M711) – stadnamn frå 1990–91',
    sf1972: 'Stedsfortegnelse 1972',
  })) {
    assert.equal(datasetTitles[code], title)
    assert.ok(search('resources=coordinates&search=' + encodeURIComponent(title)).includes(code))
    assert.equal(publishDates[code], '2026-12-23')
    assert.equal(contentSettings[code].display, 'map')
    assert.ok(fieldConfig[code].adm && fieldConfig[code].label)
    for (const field of ['snid', 'gnidu', 'midu', 'ssr']) {
      if (fieldConfig[code][field]) assert.equal(facetField(field), field)
    }
  }
})

test('the catalogue searches descriptions and keeps the four N50 paragraphs', () => {
  assert.deepEqual(search('search=UTM-rutereferanse'), ['n50'])
  assert.deepEqual(search('search=ABBYY'), ['sf1972'])
  assert.equal(datasetDescriptions.n50.split('\n\n').length, 4)
  assert.match(datasetShortDescriptions.n50, /M711/)
  assert.match(datasetShortDescriptions.sf1972, /Postverket/)
  assert.deepEqual(search('search=Tolddepartementet'), ['m1904'])
  assert.match(datasetShortDescriptions.m1904, /Ajourført utgåve av 1886-matrikkelen/)
  assert.match(datasetDescriptions.m1904, /bruk\.\n\nMatrikkelen vart gjeven ut/)
  assert.doesNotMatch(datasetDescriptions.m1904, /\[tal\]/)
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
  const dated = codes.map(code => publishDates[code]).filter(Boolean).sort().reverse()
  assert.deepEqual(dates.slice(0, dated.length), dated)
  assert.ok(dates.slice(dated.length).every(date => date === undefined))
})
