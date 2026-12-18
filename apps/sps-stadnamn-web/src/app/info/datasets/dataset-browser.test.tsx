import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { listedDatasets } from '@/config/metadata-config'
import DatasetBrowser from './dataset-browser'

test('dataset search has an accessible name and an uncluttered initial state', () => {
  const html = renderToStaticMarkup(<DatasetBrowser />)
  assert.match(html, /<input[^>]*type="search"[^>]*aria-label="Søk i datasett"/)
  assert.doesNotMatch(html, /Namn eller omtale|Nullstill/)
  assert.ok(html.includes(`>${listedDatasets.length} datasett</h2>`))
})

test('dataset results are list items that only link to the info page, sorted by name', () => {
  const html = renderToStaticMarkup(<DatasetBrowser />)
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
