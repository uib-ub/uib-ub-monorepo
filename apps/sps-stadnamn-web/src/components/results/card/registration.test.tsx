import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { infoPageRenderers } from '@/config/info-renderers'
import { sourceLinks } from '@/lib/registration'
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

test('the record page keeps full descriptions, years and names, omitting missing optional fields', () => {
  const render = infoPageRenderers.reg!
  const description = 'Ei lang skildring. '.repeat(80)
  const html = renderToStaticMarkup(render({
    label: 'Fjell', altLabels: ['Fjell', 'Fjellet'], teamId: 'a&b', teamName: 'Fjellag',
    rawData: { locationTypeFreetext: description }, content: { note: '<i>tekst</i>' },
    sprakradetSupportYears: [2021, 2024], links: ['broken', 'https://example.invalid/source'],
  }))
  assert.ok(html.includes(description))
  assert.ok(html.includes('Fjellet') && html.includes('2021, 2024'))
  assert.ok(html.includes('&lt;i&gt;tekst&lt;/i&gt;'))
  assert.ok(html.includes('teamId=a%26b'))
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
