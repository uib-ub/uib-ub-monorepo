import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { datasetPresentation, datasetTitles, listedDatasets } from '@/config/metadata-config'
import DatasetToolbar from './dataset-toolbar'

function links(itemDataset: string) {
  const html = renderToStaticMarkup(<DatasetToolbar itemDataset={itemDataset} />)
  return Array.from(html.matchAll(/href="([^"]+)"/g), match => match[1].replaceAll('&amp;', '&'))
}

test('every dataset page links to its search view', () => {
  for (const key of Object.keys(datasetPresentation).filter(key => key !== 'all')) {
    const hrefs = links(key)
    if (key === 'snor') {
      assert.deepEqual(hrefs, [
        '/search?dataset=reg&sourceView=on&sprakradetSupportYears=_true',
        '/info/datasets/reg',
      ])
      continue
    }
    assert.ok(hrefs.includes(`/search?dataset=${key}&sourceView=on`) ||
      hrefs.includes(`/search?dataset=${key}&sourceView=on&mode=table`), key)
  }
})

test('only REG is registered for place search, with a separate SNOR information page', () => {
  for (const codes of [listedDatasets, Object.keys(datasetTitles)]) {
    assert.ok(codes.includes('reg'))
    assert.ok(!codes.includes('reg_t') && !codes.includes('snor'))
  }
  assert.ok(links('reg').includes('/info/datasets/snor'))
})

test('ETYM has separate buttons for the place table and the full register', () => {
  assert.deepEqual(links('etym'), ['/search?dataset=etym&sourceView=on&mode=table', '/etymologi'])
})

test('Skulebarnsoppskriftene links to its archive collection alongside search', () => {
  assert.deepEqual(links('skul'), [
    '/search?dataset=skul&sourceView=on',
    '/iiif/dbf99896-d0a7-372e-805f-7053d4e00b1c',
  ])
  const html = renderToStaticMarkup(<DatasetToolbar itemDataset="skul" />)
  assert.match(html, /href="\/search\?dataset=skul[^"]*"[^>]*>[^]*?Vis i søket<\/a>/)
  assert.match(html, /href="\/iiif\/[^"]+"[^>]*>[^]*?Utforsk arkivet<\/a>/)
})

test('both Grunnord tables and the cadastral registers are available from their parent datasets', () => {
  for (const key of ['leks', 'rygh']) {
    assert.ok(links(key).includes(`/search?dataset=${key}_g&sourceView=on&mode=table`))
  }
  for (const key of ['m1838', 'm1886', 'mu1950', 'm2010']) {
    assert.ok(links(key).includes(`/search?tree=${key}`))
  }
})
