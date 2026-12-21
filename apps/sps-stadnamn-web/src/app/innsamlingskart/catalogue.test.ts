import assert from 'node:assert/strict'
import test from 'node:test'
import { catalogue, href, mapCount, navigation, options, search, sheet } from './catalogue'
import { mapLanguage } from './language'

function manifest(id: number, name = 'Akraberg') {
  const fields = {
    'Kart-ID': String(id), Arkiv: 'Namnearkivet, Oslo', Fylke: 'Østfold', Herad: 'Råde', Karttype: 'Ukjent',
  }
  return {
    uuid: 'manifest-' + id,
    label: { no: name },
    metadata: Object.entries(fields).map(([no, none]) => ({ label: { no }, value: { none } })),
    images: [{ uuid: 'image-' + id, width: 600, height: 400 }],
  }
}

test('map search pairs each metadata value with its field and removes only matching archive suffixes', () => {
  const rows = [sheet(manifest(64, 'Akraberg (kart-ID 64)')), sheet(manifest(65, 'Åkeberg'))]
  assert.equal(rows[0].kartnamn, 'Akraberg')
  assert.deepEqual(options(rows, 'herad'), ['Råde'])
  assert.deepEqual(search(rows, { herad: 'råde', fylke: 'ØSTFOLD', id: '64' }).hits, [rows[0]])
  assert.equal(search(rows, { fylke: 'Råde' }).hits.length, 0)
  assert.equal(search(rows, { kommentar: '%' }).hits.length, 0)
})

test('map names support SQL wildcards and literal punctuation, with case and Unicode normalization', () => {
  const rows = [sheet(manifest(65, 'Åkeberg')), sheet(manifest(66, 'A.B'))]
  assert.deepEqual(search(rows, { kartnamn: 'Å_E%G'.normalize('NFD') }).hits, [rows[0]])
  assert.equal(search(rows, { kartnamn: 'berg' }).hits.length, 0)
  assert.deepEqual(search(rows, { kartnamn: '%.%' }).hits, [rows[1]])
})

test('next and back links follow the filtered sort order across pages and retain the language', () => {
  const rows = Array.from({ length: 21 }, (_, i) => sheet(manifest(i + 1)))
  const params = { sort: '-id', lang: 'ENG', fylke: 'Østfold' }
  const last = navigation(rows, params, '1')
  assert.ok(last)
  assert.equal(last.next, undefined)
  assert.equal(last.prev, '/innsamlingskart/2?fylke=%C3%98stfold&lang=ENG&sort=-id')
  assert.equal(last.back, '/innsamlingskart?fylke=%C3%98stfold&lang=ENG&sort=-id&side=2#treff-1')
  assert.equal(navigation(rows, { ...params, id: '2' }, '1'), null)
})

test('map links drop the list page and back links use the current map position', () => {
  const rows = Array.from({ length: 51 }, (_, i) => sheet(manifest(i + 1)))
  const params = { tal: '50', side: '2' }
  assert.equal(href(params, {}, '51'), '/innsamlingskart/51?tal=50')
  assert.equal(navigation(rows, params, '51')?.prev, '/innsamlingskart/50?tal=50')
  assert.equal(navigation(rows, params, '50')?.next, '/innsamlingskart/51?tal=50')
  assert.equal(navigation(rows, params, '50')?.back, '/innsamlingskart?tal=50#treff-50')
  assert.equal(navigation(rows, { tal: '50' }, '51')?.back, '/innsamlingskart?tal=50&side=2#treff-51')
})

test('map links override the saved language, with Nynorsk as the default', () => {
  assert.equal(mapLanguage(''), 'NNO')
  assert.equal(mapLanguage('', 'ENG'), 'ENG')
  assert.equal(mapLanguage('nor', 'ENG'), 'NOR')
  assert.equal(mapLanguage('SWE', 'NOR'), 'NOR')
})

test('the count and catalogue use the same manifests and continue from the last UUID', async t => {
  t.mock.method(globalThis, 'fetch', async (_url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body))
    assert.deepEqual(body.query, { term: { type: 'Manifest' } })
    const hits = body.size ? [{ _source: manifest(body.search_after?.[0] === 'manifest-64' ? 65 : 64) }] : []
    return Response.json({ hits: { total: { value: 2 }, hits } })
  })
  assert.equal(await mapCount(), 2)
  assert.deepEqual((await catalogue())?.map(row => row.id), ['64', '65'])
})

test('an incomplete map catalogue is never displayed as a complete result', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    hits: { total: { value: 2 }, hits: [] },
  }))
  assert.equal(await catalogue(), null)
})
