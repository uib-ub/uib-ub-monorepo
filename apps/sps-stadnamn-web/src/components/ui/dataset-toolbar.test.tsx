import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { datasetPresentation } from '@/config/metadata-config'
import DatasetToolbar from './dataset-toolbar'

function links(itemDataset: string, detail = true) {
  const html = renderToStaticMarkup(<DatasetToolbar itemDataset={itemDataset} detail={detail} />)
  return Array.from(html.matchAll(/href="([^"]+)"/g), match => match[1].replaceAll('&amp;', '&'))
}

test('every dataset page has the overview actions without a link to itself', () => {
  for (const key of Object.keys(datasetPresentation).filter(key => key !== 'all')) {
    const detail = links(key)
    assert.ok(detail.includes(`/search?dataset=${key}&sourceView=on`) ||
      detail.includes(`/search?dataset=${key}&sourceView=on&mode=table`), key)
    assert.deepEqual(links(key, false), [...detail, `/info/datasets/${key}`])
  }
})

test('ETYM has separate buttons for the place table and the full register', () => {
  assert.deepEqual(links('etym'), ['/search?dataset=etym&sourceView=on&mode=table', '/etymologi'])
})

test('Skulebarnsoppskriftene links to its archive collection alongside search', () => {
  assert.deepEqual(links('skul'), [
    '/search?dataset=skul&sourceView=on',
    '/iiif/dbf99896-d0a7-372e-805f-7053d4e00b1c',
  ])
  for (const detail of [true, false]) {
    const html = renderToStaticMarkup(<DatasetToolbar itemDataset="skul" detail={detail} />)
    assert.match(html, /href="\/search\?dataset=skul[^"]*"[^>]*>[^]*?Vis i søket<\/a>/)
    assert.match(html, /href="\/iiif\/[^"]+"[^>]*>[^]*?Utforsk arkivet<\/a>/)
  }
})

test('both Grunnord tables and the cadastral registers are available from their parent datasets', () => {
  for (const key of ['leks', 'rygh']) {
    assert.ok(links(key).includes(`/search?dataset=${key}_g&sourceView=on&mode=table`))
  }
  for (const key of ['m1838', 'm1886', 'mu1950', 'm2010']) {
    assert.ok(links(key).includes(`/search?tree=${key}`))
  }
})
