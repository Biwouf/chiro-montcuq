import { z } from 'zod'

// Conversion du contenu d’origine. Les nouvelles éditions restent en JSON structuré.
export function documentFromText(value) {
  const blocks = []
  for (const raw of value.split('\n')) {
    const line = raw.trim()
    if (!line) continue
    const list = line.startsWith('- ') ? 'bulletList' : line.startsWith('1. ') ? 'orderedList' : null
    const level = line.startsWith('### ') ? 3 : line.startsWith('## ') ? 2 : 0
    const content = line
      .replace(/^(### |## |- |1\. )/, '')
      .split(/\*\*(.+?)\*\*/g)
      .flatMap((text, i) =>
        text ? [{ type: 'text', text, ...(i % 2 ? { marks: [{ type: 'bold' }] } : {}) }] : [],
      )
    const block = level ? { type: 'heading', attrs: { level }, content } : { type: 'paragraph', content }
    if (!list) blocks.push(block)
    else {
      if (blocks.at(-1)?.type !== list) blocks.push({ type: list, content: [] })
      blocks.at(-1).content.push({ type: 'listItem', content: [block] })
    }
  }
  return { type: 'doc', content: blocks }
}

export function formatted(key) {
  return /^(section[123]|info|degrees|bio|common|intro|body[0-5]|duration|payment|refund|message|legal|near|appointments)$/.test(
    key,
  )
}
const span = z.discriminatedUnion('type', [
  z.strictObject({
    type: z.literal('text'),
    text: z.string().min(1),
    marks: z
      .array(z.strictObject({ type: z.enum(['bold', 'italic', 'underline']) }))
      .max(3)
      .optional(),
  }),
  z.strictObject({ type: z.literal('hardBreak') }),
])
const inline = z.array(span).max(1000).optional()
const paragraph = z.strictObject({ type: z.literal('paragraph'), content: inline })
const items = z
  .array(z.strictObject({ type: z.literal('listItem'), content: z.tuple([paragraph]) }))
  .min(1)
  .max(200)
const block = z.discriminatedUnion('type', [
  paragraph,
  z.strictObject({
    type: z.literal('heading'),
    attrs: z.strictObject({ level: z.union([z.literal(2), z.literal(3)]) }),
    content: inline,
  }),
  z.strictObject({ type: z.literal('bulletList'), content: items }),
  z.strictObject({
    type: z.literal('orderedList'),
    attrs: z
      .object({
        start: z.number().int().min(1).max(9999),
        type: z.enum(['1', 'a', 'A', 'i', 'I']).nullable(),
      })
      .optional(),
    content: items,
  }),
])
export const richDocument = z
  .strictObject({ type: z.literal('doc'), content: z.array(block).min(1).max(400) })
  .refine((doc) => JSON.stringify(doc).length <= 120000, 'Ce texte est trop long.')
  .refine(
    (doc) =>
      doc.content.some((node) =>
        node.content?.some(
          (item) => item.text?.trim() || item.content?.[0]?.content?.some((part) => part.text?.trim()),
        ),
      ),
    'Ajoutez du texte.',
  )
