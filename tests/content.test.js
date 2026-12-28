import test from 'node:test'
import assert from 'node:assert/strict'
import { readContent } from '../lib/validation.js'
import { paths, pageKey, groups, schema } from '../lib/site.js'

test('les neuf routes ont des métadonnées et une URL stable', () => {
  const data = readContent()
  assert.equal(new Set(paths).size, 9)
  paths.forEach((url, i) => {
    assert(!url.includes('.html'))
    assert(data[pageKey(i)].seo)
    assert(schema(data, i)['@graph'][1].url.endsWith(url))
  })
})
test('coordonnées et horaires cohérents dans les données structurées', () => {
  const data = readContent()
  assert.equal(groups(data.hours).length, 2)
  data.hours.Mercredi = '14h - 17h30'
  data.cabinet.phone = '01 23 45 67 89'
  const business = schema(readContent(data), 5)['@graph'][0]
  assert.equal(business.telephone, data.cabinet.phone)
  assert.equal(business.openingHoursSpecification[2].closes, '17:30')
  assert.equal(groups(data.hours).length, 3)
})
test('rejet des liens non autorisés, champs manquants et horaires erronés', () => {
  for (const [section, key, value] of [
    ['cabinet', 'booking', 'https://serveur.mdsl.fr.example.org'],
    ['cabinet', 'first', ''],
    ['cabinet', 'image', 'javascript:alert()'],
    ['hours', 'Samedi', '26h - 30h'],
    ['hours', 'Lundi', '20h - 9h'],
    ['home', 'title', null],
  ]) {
    const data = readContent()
    data[section][key] = value
    assert.throws(() => readContent(data))
  }
})
