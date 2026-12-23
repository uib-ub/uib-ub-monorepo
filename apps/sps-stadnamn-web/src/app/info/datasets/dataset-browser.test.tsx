import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import DatasetImageCredit from '@/components/ui/dataset-image-credit'
import { datasetPresentation, listedDatasets } from '@/config/metadata-config'
import { renderWithImages } from '@/app/render-with-images'
import DatasetBrowser from './dataset-browser'

test('dataset search has an accessible name and an uncluttered initial state', () => {
  const html = renderWithImages(<DatasetBrowser />)
  assert.match(html, /<input[^>]*type="search"[^>]*aria-label="Søk i datasett"/)
  assert.doesNotMatch(html, /Namn eller omtale|Nullstill/)
  assert.ok(html.includes(`>${listedDatasets.length} datasett</h2>`))
})

test('the REG catalogue entry pairs the two logos and includes teams without funding', () => {
  const items = renderWithImages(<DatasetBrowser />).match(/<li\b[^>]*>[^]*?<\/li>/g) ?? []
  const reg = items.find(row => row.includes('href="/info/datasets/reg"'))
  assert.ok(reg)
  assert.ok(reg.includes('src="/datasets/uib-ub-lockup-positive-centered-no.svg"'))
  assert.ok(reg.includes(encodeURIComponent('https://sprakradet.no/wp-content/uploads/sprakradet_logo.png')))
  assert.match(reg, /med og utan tilskot frå Språkrådet/)
})

test('new register illustrations have dated cards, crop credits and linked sources and rights', () => {
  const html = renderWithImages(<DatasetBrowser />)
  const items = html.match(/<li\b[^>]*>[^]*?<\/li>/g) ?? []
  for (const code of ['m1904', 'n50', 'sf1972']) {
    const { img, imageAttribution, imageLicense, imageUrl } = datasetPresentation[code]
    const item = items.find(row => row.includes(`href="/info/datasets/${code}"`))
    assert.ok(item && imageUrl && imageLicense)
    assert.match(item, /<time dateTime="2026-12-23">23\.12\.2026<\/time>/i)
    assert.ok(item.includes(encodeURIComponent(img)))
    assert.ok(item.includes(`${imageAttribution} (utsnitt) · ${imageLicense.name}`))
    const credit = renderToStaticMarkup(<DatasetImageCredit dataset={code} />)
    assert.ok(credit.includes(imageAttribution))
    assert.ok(credit.includes(`href="${imageUrl.url}"`))
    assert.ok(credit.includes(`href="${imageLicense.url}"`))
  }
})

test('dataset results are list items that only link to the info page, sorted by name', () => {
  const html = renderWithImages(<DatasetBrowser />)
  assert.doesNotMatch(html, /<table\b/)
  assert.match(html, /<option value="namn" selected="">/)
  assert.doesNotMatch(html, /Standard|Beste treff/)
  const items = html.match(/<li\b[^>]*>[^]*?<\/li>/g) ?? []
  assert.equal(items.length, listedDatasets.length)
  const item = items.find(row => row.includes('Hordanamn'))
  assert.ok(item)
  assert.match(item, /<time dateTime="2024-02-07">07\.02\.2024<\/time>/i)
  for (const row of items) assert.equal(row.match(/<(a|button)\b/g)?.length, 1)
  assert.match(item, /<h3[^>]*><a[^>]*href="\/info\/datasets\/hord"[^>]*>Hordanamn/)
})
