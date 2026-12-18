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

test('dataset results group the description, publication date and actions in a list', () => {
  const html = renderToStaticMarkup(<DatasetBrowser />)
  assert.doesNotMatch(html, /<table\b/)
  assert.match(html, /<select\b/)
  const items = html.match(/<li\b[^>]*>[^]*?<\/li>/g) ?? []
  assert.equal(items.length, listedDatasets.length)
  const item = items.find(row => row.includes('Hordanamn'))
  assert.ok(item)
  assert.match(item, /<time dateTime="2024-02-07">07\.02\.2024<\/time>/i)
  assert.match(item, /href="\/search\?dataset=hord/)
  assert.match(item, /href="\/info\/datasets\/hord"/)
  assert.match(item, /aria-label="Vis i søket – Hordanamn"/)
  assert.match(item, /aria-label="Les meir om Hordanamn"/)
})
