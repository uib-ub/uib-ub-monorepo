import assert from 'node:assert/strict'
import test from 'node:test'
import { renderWithImages } from './render-with-images'
import { datasetPresentation, datasetTitles, publishDates, sprakradetGrantUrl } from '@/config/metadata-config'
import HomeDatasets from './home-datasets'

const html = renderWithImages(<HomeDatasets datasetCount={29} mapCount={4076} archiveCount={731959} />)

test('collection links follow Utvalde datasett and include their counts', () => {
  const showcase = html.indexOf('id="dataset_showcase"')
  const nav = html.indexOf('aria-label="Samlingar"')
  assert.ok(showcase >= 0 && nav > html.indexOf('</section>', showcase))
  const links = Array.from(html.slice(nav).matchAll(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/g))
  assert.deepEqual(links.map(([, href, content]) => [
    href, content.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(),
  ]), [
    ['/info/datasets', 'Alle datasett 29 datasett'],
    ['/innsamlingskart', 'Innsamlingskart 4 076 kart'],
    ['/iiif', 'Bilet- og lydarkiv 731 959 bilete og lydopptak'],
  ])
})

test('the news item uses the school collection photo and links to the article and local dataset', () => {
  const news = html.slice(0, html.indexOf('</article>'))
  const src = news.match(/<img [^>]*src="([^"]+)"/)?.[1]
  assert.ok(src)
  assert.ok(decodeURIComponent(src).includes(datasetPresentation.skul.img))
  assert.ok(news.includes('href="https://www.kulturdirektoratet.no/samlinger/norges-dokumentarv/skulebarnoppskriftene"'))
  assert.match(news, />Kulturdirektoratet<\/a>/)
  assert.match(news, /href="https:\/\/www\.pahoyden\.no\/[^"]+\/143251"[^>]*>På Høyden<\/a>/)
  assert.ok(news.indexOf('>Kulturdirektoratet<') < news.indexOf('>På Høyden<'))
  assert.ok(news.includes('href="/info/datasets/skul"'))
})

test('the second news item links to all registrations and explains the scope', () => {
  const news = html.slice(0, html.indexOf('id="recently_added"')).match(/<article\b[^]*?<\/article>/g) ?? []
  assert.ok(news[0] && news[1])
  assert.match(news[0], /id="skul-news"/)
  const reg = news[1]
  assert.ok(reg.includes('Språkrådet og Språksamlinganes registreringsverktøy'))
  assert.match(reg, /publiserte stadnamn frå Språkrådets registreringsverktøy/)
  assert.ok(reg.includes('src="/datasets/uib-ub-lockup-positive-centered-no.svg"'))
  assert.ok(reg.includes('aria-label="Logoane til Universitetsbiblioteket i Bergen og Språkrådet"'))
  assert.doesNotMatch(reg, /Carta_Marina/)
  assert.ok(reg.includes(encodeURIComponent('https://sprakradet.no/wp-content/uploads/sprakradet_logo.png')))
  assert.ok(reg.includes('href="/search?dataset=reg&amp;sourceView=on"'))
  assert.ok(reg.includes('href="/info/datasets/reg"'))
  assert.ok(reg.includes(`href="${sprakradetGrantUrl}"`))
})

test('each news item has adjacent Info and Søk i datasettet actions after the text', () => {
  for (const code of ['skul', 'reg']) {
    const article = html.split(`id="${code}-news"`)[1].split('</article>')[0]
    const paragraph = article.match(/<p\b[^]*?<\/p>/)?.[0]
    assert.ok(paragraph)
    assert.doesNotMatch(paragraph, /<a\b|Les meir/)
    const actions = article.split('</p>')[1].match(/<a\b[^]*?<\/a>/g)?.slice(-2)
    assert.ok(actions && actions.length === 2)
    const [info, search] = actions
    assert.ok(info.includes(`href="/info/datasets/${code}"`))
    assert.ok(info.includes(`aria-label="Info om ${datasetTitles[code]}"`))
    assert.match(info, / Info<\/a>$/)
    assert.ok(search.includes(`href="/search?dataset=${code}&amp;sourceView=on"`))
    assert.ok(search.includes(`aria-label="Søk i datasettet ${datasetTitles[code]}"`))
    assert.match(search, / Søk i datasettet<\/a>$/)
  }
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
