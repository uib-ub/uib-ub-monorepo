import assert from 'node:assert/strict'
import test from 'node:test'
import robots from './robots'

test('production limits search and parameterized crawls while keeping record URLs open', t => {
  const previous = process.env.VERCEL_ENV
  t.after(() => {
    if (previous === undefined) delete process.env.VERCEL_ENV
    else process.env.VERCEL_ENV = previous
  })
  process.env.VERCEL_ENV = 'production'
  const { rules, sitemap } = robots()
  assert.equal(sitemap, 'https://stadnamn.no/sitemap-index.xml')
  assert.ok(!Array.isArray(rules) && Array.isArray(rules.disallow))
  const patterns = rules.disallow.map(rule => new RegExp('^' + rule.replaceAll('?', '\\?').replaceAll('*', '.*')))
  for (const path of ['/search', '/search?q=Oslo', '/innsamlingskart?side=2', '/innsamlingskart/51?sort=id',
    '/etymologi/12?rad=4', '/info/datasets?sort=namn', '/iiif/abc?q=test']) {
    assert.ok(patterns.some(pattern => pattern.test(path)), path)
  }
  for (const path of ['/', '/innsamlingskart/51', '/etymologi/12', '/iiif/manifest/abc', '/info/datasets', '/uuid/abc']) {
    assert.ok(!patterns.some(pattern => pattern.test(path)), path)
  }
  process.env.VERCEL_ENV = 'preview'
  assert.deepEqual(robots().rules, { userAgent: '*', disallow: '/' })
  assert.equal(robots().sitemap, undefined)
})
