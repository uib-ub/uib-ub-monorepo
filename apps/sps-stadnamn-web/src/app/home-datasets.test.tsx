import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { datasetPresentation, datasetTitles, publishDates } from '@/config/metadata-config'
import HomeDatasets from './home-datasets'

const html = renderToStaticMarkup(<HomeDatasets />)

test('the news item uses the school collection photo and links to the article and local dataset', () => {
  const news = html.slice(0, html.indexOf('id="recently_added"'))
  const src = news.match(/<img [^>]*src="([^"]+)"/)?.[1]
  assert.ok(src)
  assert.ok(decodeURIComponent(src).includes(datasetPresentation.skul.img))
  assert.ok(news.includes('href="https://www.kulturdirektoratet.no/samlinger/norges-dokumentarv/skulebarnoppskriftene"'))
  assert.match(news, />Kulturdirektoratet<\/a>/)
  assert.match(news, /href="https:\/\/www\.pahoyden\.no\/[^"]+\/143251"[^>]*>På Høyden<\/a>/)
  assert.ok(news.indexOf('>Kulturdirektoratet<') < news.indexOf('>På Høyden<'))
  assert.ok(news.includes('href="/info/datasets/skul"'))
})

test('each homepage dataset card has exactly one link, to its info page', () => {
  const cards = html.match(/<li\b[^>]*>[\s\S]*?<\/li>/g) ?? []
  assert.equal(cards.length, 6)
  for (const card of cards) {
    const hrefs = Array.from(card.matchAll(/href="([^"]+)"/g), match => match[1])
    assert.equal(hrefs.length, 1)
    assert.match(hrefs[0], /^\/info\/datasets\/\w+$/)
    const code = hrefs[0].split('/').pop()!
    assert.ok(card.includes(datasetTitles[code]))
  }
})

test('Sist lagt til shows the two most recent datasets with info pages', () => {
  const recent = html.slice(html.indexOf('id="recently_added"'), html.indexOf('id="dataset_showcase"'))
  const links = Array.from(recent.matchAll(/href="\/info\/datasets\/(\w+)"/g), match => match[1])
  assert.equal(links.length, 2)
  assert.ok(publishDates.etym)
  assert.ok(publishDates[links[0]] >= publishDates[links[1]])
  for (const [code, date] of Object.entries(publishDates)) {
    if (datasetPresentation[code] && date > publishDates[links[1]]) assert.ok(links.includes(code))
  }
})
