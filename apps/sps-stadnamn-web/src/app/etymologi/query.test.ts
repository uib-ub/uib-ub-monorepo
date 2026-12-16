import assert from 'node:assert/strict'
import test from 'node:test'
import { display, language, languages } from './language'
import { formatDate, fullFields, href, prepare, slipNavigation, slipQuery } from './query'

test('ETYM searches only its own indices', () => {
  const search = prepare({ namn: 'A\u030aland', forfattar: 'Fält%', perspective: 'all' })
  assert.equal(search.index, 'legacy_etym')
  assert.deepEqual(search.query.query.bool.filter, [
    { term: { kind: 'rad' } }, { term: { 'sok.namn': 'åland' } },
    { wildcard: { 'sok.forfattar': { value: 'fält*' } } },
  ])
  const books = prepare({ vis: 'litteratur', biblId: '3077', namn: 'ignored' })
  assert.equal(books.index, 'legacy_etym_litt')
  assert.deepEqual(books.query.query.bool.filter, [{ term: { kind: 'verk' } }, { term: { biblId: 3077 } }])
  assert.equal(prepare({ oppsett: 'kjelder' }).columns.length, 5)
})

test('only the register wildcards are special', () => {
  const search = prepare({ namn: 'B?rg%%_*' })
  assert.deepEqual(search.query.query.bool.filter[1], { wildcard: { 'sok.namn': { value: 'b\\?rg*?\\*' } } })
  assert.equal(prepare({}).submitted, false)
  assert.ok(prepare({ setelId: '1.1' }).invalid)
  assert.equal(slipQuery('invalid'), undefined)
  assert.deepEqual(slipQuery('6962')?.query.bool.filter, [{ term: { kind: 'setel' } }, { term: { setelId: 6962 } }])
})

test('sorting and backwards paging are deterministic', () => {
  const back = prepare({ sort: 'tittel', fra: '20', for: '["x",123]', tal: '10' })
  assert.equal(back.start, 20)
  assert.equal(back.size, 10)
  assert.equal(back.reverse, true)
  assert.deepEqual(back.query.search_after, ['x', 123])
  assert.deepEqual(back.query.sort, [{ tittel: { order: 'desc', missing: '_first' } }, { rekkje: 'desc' }])
  const invalid = prepare({ sort: 'unsupported', etter: '[{}]', fra: '20', tal: '9000' })
  assert.equal(invalid.start, 0)
  assert.equal(invalid.size, 20)
  assert.deepEqual(invalid.query.sort, [{ rekkje: 'asc' }])
})

test('the display language changes labels without changing a search or its page', () => {
  const params = { namn: 'Åland', etter: '[879]', fra: '10', tal: '10' }
  for (const code of ['NOR', 'NNO', 'ENG', 'SWE']) {
    const lang = language(code.toLowerCase())
    assert.equal(lang, code)
    assert.ok(languages[lang].tag)
    const url = new URL(href(params, { lang }), 'http://localhost')
    assert.equal(url.searchParams.get('lang'), lang)
    assert.deepEqual(prepare(Object.fromEntries(url.searchParams)), prepare(params))
  }
  assert.equal(language('constructor'), 'NOR')
  assert.equal(display('SWE').search, 'Sök')
  assert.equal(prepare({ lang: 'ENG' }).submitted, false)
})

test('the full tree has 34 inputs, including two different people, and 31 output columns', () => {
  assert.equal(new Set(fullFields).size, 34)
  const search = prepare({ tre: 'full', signatur: 'A', kjeldeSignatur: 'B', tal: '5' })
  assert.equal(search.kind, 'full')
  assert.equal(search.size, 5)
  assert.equal(search.columns.length, 31)
  assert.equal(search.columns[25], 'kjeldeSignatur')
  assert.deepEqual(search.query.query.bool.filter.slice(1), [
    { term: { 'sok.kjeldeSignatur': 'b' } }, { term: { 'sok.signatur': 'a' } },
  ])
  for (const field of fullFields) {
    const value = field === 'dato' || field === 'kjeldeDato' ? '1.6.1976' : '1'
    const q = prepare({ tre: 'full', [field]: value })
    assert.ok(q.submitted && !q.invalid, field)
    assert.equal(q.query.query.bool.filter.length, 2, field)
  }
})

test('dates, wildcards and empty branches follow Inger', () => {
  for (const kjeldeDato of ['01.06.1976', '1/6/1976', '01-JUN-1976']) {
    assert.deepEqual(prepare({ kjeldeDato }).query.query.bool.filter[1], { term: { 'sok.kjeldeDato': '1976-06-01' } })
  }
  assert.equal(formatDate('1976-06-01'), '01-JUN-76')
  assert.ok(prepare({ dato: '31.02.1976' }).invalid)
  assert.equal(prepare({ tre: 'full' }).submitted, false)
  assert.deepEqual(prepare({ etymologi: '1%' }).query.query.bool.filter[1], { wildcard: { 'sok.etymologi': { value: '1*' } } })
  const q = prepare({ oppsett: 'kjelder', gammaltNamn: '%', kode: 'u1' })
  assert.deepEqual(q.query.query.bool.must_not, [{ terms: { ekstra: ['alternativ', 'referanse'] } }])
  assert.equal(q.wide, false)
  assert.equal(prepare({ vis: 'litteratur', tre: 'full', namn: 'x' }).submitted, false)
})

test('record links preserve search, page, language and the exact return row', () => {
  const params = { namn: 'Åland', lang: 'SWE', sort: 'tittel', fra: '5', etter: '["A",1]', rad: '1' }
  const hits = [10, 11, 11, 12].map(setelId => ({ _source: { uuid: String(setelId), setelId }, sort: [setelId] }))
  const links = slipNavigation(params, '11', hits)
  assert.equal(links.back, '/etymologi?namn=%C3%85land&lang=SWE&sort=tittel&fra=5&etter=%5B%22A%22%2C1%5D#treff-1')
  assert.equal(links.prev, href(params, { rad: 0 }, '10'))
  assert.equal(links.next, href(params, { rad: 3 }, '12'))
  assert.match(links.next!, /^\/etymologi\/12\?/)
  assert.equal(slipNavigation(params, '12', hits).next, undefined)
  assert.deepEqual(slipNavigation({}, '11', []), { back: '/etymologi', prev: undefined, next: undefined })
})
