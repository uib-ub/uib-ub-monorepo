import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { AppRouterContext, type AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { datasetTitles } from '@/config/metadata-config'
import { renderWithImages } from '@/app/render-with-images'
import { infoPageRenderers } from '@/config/info-renderers'
import { registrationNames, sourceLinks } from '@/lib/registration'
import RegistrationNameDetails, { RecordedForm } from '../registration-name-details'
import CadastralSearchLinks from '@/app/uuid/[uuid]/cadastral-search-links'
import DatasetInfoLink from '@/components/ui/dataset-info-link'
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
  const html = renderWithImages(<RegistrationTeam {...team} />)
  assert.match(html, /<a [^>]*href="\/info\/datasets\/reg\/innsamlingslag\/a%26b"[^>]*>Fjellag<\/a><\/span><img alt="Tilskot frå Språkrådet"[^>]*><\/span>$/)
  assert.equal(html.match(/<a /g)?.length, 1)
  assert.doesNotMatch(html, /2021|2024/)
  assert.doesNotMatch(renderWithImages(<RegistrationTeam {...team} teamId={undefined} />), /<a /)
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

test('dataset titles link to an existing info page', () => {
  assert.match(renderToStaticMarkup(<DatasetInfoLink dataset="hord" />), /href="\/info\/datasets\/hord"/)
  assert.match(renderToStaticMarkup(<DatasetInfoLink dataset="rygh_g" />), /href="\/info\/datasets\/rygh"/)
  assert.equal(renderToStaticMarkup(<DatasetInfoLink dataset="unknown" />), 'unknown')
})

test('name forms follow the registration tool and stay out of the list when the header has them', () => {
  const names = registrationNames({ rawData: {
    lookupForm: 'Haugen', recordedForm: 'Hævven', preposition: 'på', dative: null, pronunciations: ['hæv:en', 'hau:gen'] } })
  const details = renderToStaticMarkup(<RegistrationNameDetails names={names} />)
  assert.match(details, /Uttale:.*hæv:en \/ hau:gen.*Preposisjon:.*på/)
  assert.doesNotMatch(details, /Dativ|Oppskrivarform/)
  assert.match(renderToStaticMarkup(<RecordedForm names={names} />), /Oppskrivarform: <\/span>Hævven/)
  assert.equal(renderToStaticMarkup(<RecordedForm names={{ ...names, recordedForm: 'Haugen' }} />), '')
  const items = [{ dataset: 'reg', uuid: 'test', text: '', names }]
  assert.match(renderToStaticMarkup(<TextItemsSection textItems={items} teamInHeader />), /Oppskrivarform:.*Hævven.*Uttale:/)
  assert.equal(renderToStaticMarkup(<TextItemsSection textItems={items} teamInHeader namesInHeader />), '')
})

test('the record page does not repeat the title or the oppskrivarform under other names', () => {
  const rawData = { lookupForm: 'Åa', recordedForm: '´åæ' }
  for (const [label, alt] of [['´åæ', 'Åa'], ['Åa', '´åæ']]) {
    assert.equal(infoPageRenderers.reg!({ label, altLabels: [alt], rawData }), null)
  }
})

test('the record page shows the place type and the year, which newer releases store as text', () => {
  const render = (source: object) => renderToStaticMarkup(<>{infoPageRenderers.reg!({ label: 'Fjell', ...source })}</>)
  assert.match(render({ year: '1931', placeType: 'Myr, mose' }), /Lokalitetstype<\/dt><dd[^>]*>Myr, mose<.*År<\/dt><dd[^>]*>1931</)
  assert.match(render({ year: 1931 }), /1931/)
  assert.equal(render({ year: '0' }), '')
})

test('cadastre links use the municipality of each parcel and need a gardsnummer', () => {
  const render = (source: object) => renderToStaticMarkup(<AppRouterContext.Provider value={{} as AppRouterInstance}>
    <CadastralSearchLinks dataset="reg" source={source} />
  </AppRouterContext.Provider>)
  const html = render({ knr: ['4206', '1003'], gnr: ['233'], bnr: ['10', '2'],
    cadastre: [{ gnr: 233, bnr: 10 }, { gnr: 233, bnr: 2 }], cadastrePath: ['4206-233/10', '1003-233/2'] })
  assert.match(html, />4206-233\/10<.*>1003-233\/2</)
  assert.doesNotMatch(html, /4206-233\/2/)
  assert.match(render({ knr: ['4206'], gnr: ['5'], cadastre: [{ gnr: 5 }] }), />4206-5</)
  assert.equal(render({ knr: ['4206'], bnr: ['7'] }), '')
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
