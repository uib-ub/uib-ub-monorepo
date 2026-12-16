import assert from 'node:assert/strict'
import test from 'node:test'
import { getValueByPath } from './utils'

test('place tables read multi-valued source fields in their original order', () => {
  const source = { rawData: { BIBLIOGRAFI: [
    { TITTEL: 'B' }, { TITTEL: null }, { TITTEL: 'A' }, { TITTEL: 'B' },
  ] } }
  assert.deepEqual(getValueByPath(source, 'rawData.BIBLIOGRAFI.TITTEL'), ['B', 'A'])
  assert.deepEqual(getValueByPath(source, 'rawData.BIBLIOGRAFI.FORFATTAR'), [])
  assert.equal(getValueByPath(source, 'rawData.BIBLIOGRAFI.0.TITTEL'), 'B')
})

test('direct fields, zeroes and cadastral paths still work', () => {
  assert.equal(getValueByPath({ 'misc.stadId': 7 }, 'misc.stadId'), 7)
  assert.equal(getValueByPath({ misc: { sourceCount: 0 } }, 'misc.sourceCount'), 0)
  assert.equal(getValueByPath({ cadastre: [{ gnr: 4 }, { gnr: 9 }] }, 'cadastre__gnr'), '4, 9')
})
