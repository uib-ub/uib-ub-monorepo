import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { datasetTitles } from '@/config/metadata-config'
import { infoPageRenderers } from '@/config/info-renderers'
import { sourceLinks } from '@/lib/registration'
import RegistrationTeam from '../registration-team'
import SourceLink from './source-link'
import { TextItemsSection } from './text-items-section'

test('REG notes are literal text in cards, even when a search highlight is present', () => {
  const text = 'Fjell <b>ved sjøen</b>'
  const items = [{ dataset: 'reg', text, teamName: 'Fjellag', uuid: 'test', links: ['https://example.invalid/source'] }]
  const html = renderToStaticMarkup(<TextItemsSection textItems={items} highlight="<mark>Fjell</mark>" />)
  assert.ok(html.includes('Fjell &lt;b&gt;ved sjøen&lt;/b&gt;'))
  assert.ok(html.includes('Fjellag'))
  assert.ok(html.includes('href="https://example.invalid/source"'))
  assert.doesNotMatch(html, /<b>|<mark>|<audio|<img/)
})

test('team headings show support only for recorded integer years, independently of redirects', () => {
  const team = { teamName: 'Fjellag', teamId: 'a&b', sprakradetSupportYears: [2021, 2024] }
  const html = renderToStaticMarkup(<RegistrationTeam {...team} />)
  assert.match(html, /teamId=a%26b/)
  assert.match(html, /Fjellag.*Støtte frå Språkrådet.*2021, 2024/)
  assert.ok(!html.includes(datasetTitles.reg))
  for (const years of [undefined, [], [null, '2024']]) {
    const item = { dataset: 'reg', uuid: 'test', redirects: ['old'], teamName: 'Fjellag', sprakradetSupportYears: years }
    const card = renderToStaticMarkup(<TextItemsSection textItems={[item]} />)
    assert.match(card, /Fjellag/)
    assert.doesNotMatch(card, /Språkrådet/)
  }
  const item = { ...team, dataset: 'reg', uuid: 'test', text: 'Skildring' }
  const body = renderToStaticMarkup(<TextItemsSection textItems={[item]} teamInHeader />)
  assert.match(body, /Skildring/)
  assert.doesNotMatch(body, /Fjellag|Språkrådet/)
})

test('the record page keeps full descriptions, names, sources and approved credits', () => {
  const render = infoPageRenderers.reg!
  const description = 'Ei lang skildring. '.repeat(80)
  const html = renderToStaticMarkup(render({
    label: 'Fjell', altLabels: ['Fjell', 'Fjellet'], teamId: 'a&b', teamName: 'Fjellag',
    rawData: {
      locationTypeFreetext: description, url: 'https://example.invalid/source',
      creatorName: 'Ola', collectors: ['Kari', 'Marit'], collectorTitle: 'Lærar',
      collectorAdditionalInfo: 'Tillegg', informants: [{ name: 'Per', birthYear: 1934 }],
      sourceKind: 'publication', literatureReference: 'Bygdeboka', pronunciations: ['fjell'],
    },
    content: { note: '<i>tekst</i>', text: 'Heile teksten' }, links: ['broken'],
  }))
  assert.ok(html.includes(description))
  for (const value of ['Fjellet', 'Ola', 'Kari, Marit', 'Lærar', 'Tillegg', 'Per (f. 1934)', 'Publikasjon', 'Bygdeboka', 'Heile teksten']) {
    assert.ok(html.includes(value), value)
  }
  assert.ok(html.includes('&lt;i&gt;tekst&lt;/i&gt;'))
  assert.ok(html.includes('https://example.invalid/source'))
  assert.doesNotMatch(html, /broken|<audio|<img/)
  assert.equal(render({ label: 'Fjell', sprakradetSupportYears: [], links: [] }), null)
})

test('only absolute web links can be rendered, with or without an explicit label', () => {
  const invalid = ['', '/relative', 'bad', 'mailto:team@example.invalid', 'ftp://example.invalid', 'https://name:pass@example.invalid']
  for (const url of invalid) {
    assert.equal(renderToStaticMarkup(<SourceLink url={url} label="Kjelde" />), '')
    assert.equal(renderToStaticMarkup(<SourceLink url={url} />), '')
  }
  const valid = ['https://example.invalid/1', 'http://example.invalid/2']
  assert.deepEqual(sourceLinks([...invalid, valid, valid[0], null]), valid)
})
