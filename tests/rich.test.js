import { test } from 'node:test'
import assert from 'node:assert/strict'
import { documentFromText, richDocument } from '../lib/rich.js'
import { readContent } from '../lib/validation.js'

test('les témoignages ne figurent plus dans le contenu éditable', () => {
  const data = readContent()
  assert(!('quote' in data.home || 'author' in data.home))
  assert(!JSON.stringify(data).includes('Par Bibi'))
})
test('conservation des titres, des listes et du gras du prototype', () => {
  const doc = documentFromText('## Équipe\nUn **mot**.\n- A\n- B\n1. C\n1. D')
  assert.deepEqual(
    doc.content.map((n) => n.type),
    ['heading', 'paragraph', 'bulletList', 'orderedList'],
  )
  assert.equal(doc.content[1].content[1].marks[0].type, 'bold')
  assert.equal(doc.content[2].content.length, 2)
  assert.deepEqual(richDocument.parse(doc), doc)
})
test('le rendu accepte les styles de la barre d’outils et rejette le HTML arbitraire', () => {
  const doc = documentFromText('Texte')
  const text = doc.content[0].content[0]
  text.marks = [{ type: 'italic' }, { type: 'underline' }]
  assert(richDocument.safeParse(doc).success)
  text.marks.push({ type: 'script' })
  assert(!richDocument.safeParse(doc).success)
  assert(!richDocument.safeParse({ type: 'doc', content: [{ type: 'paragraph' }] }).success)
})
