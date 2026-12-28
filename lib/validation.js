import { formatted, richDocument, documentFromText } from './rich.js'
import { z } from 'zod'
import initial from '../content/initial.json' with { type: 'json' }
const imagePrefix = process.env.NEXT_PUBLIC_SUPABASE_URL + '/storage/v1/object/public/photos/'
const hh = '(?:[01]?\\d|2[0-3])h(?:[0-5]\\d)?'
const time = new RegExp('^' + hh + ' - ' + hh + '$')
const minutes = (t) => {
  const [h, m] = t.split('h')
  return +h * 60 + Number(m)
}
const text = z.string().trim().min(1)
function field(section, key, value) {
  if (formatted(key)) return richDocument
  if (section === 'hours')
    return text.refine(
      (v) => v === 'Fermé' || (time.test(v) && minutes(v.split(' - ')[0]) < minutes(v.split(' - ')[1])),
      'Exemple attendu « 9h - 12h30 » ou « Fermé »',
    )
  if (key === 'phone') return text.regex(/^0[1-9](?: ?\d{2}){4}$/, 'Numéro français à 10 chiffres')
  if (key === 'postal') return text.regex(/^\d{5}$/, 'Code postal à 5 chiffres')
  if (key === 'video') return text.regex(/^[\w-]{11}$/, 'Identifiant YouTube à 11 caractères')
  if (key === 'first' || key === 'follow')
    return text.regex(/^\d{1,4}([,.]\d{1,2})?$/, 'Tarif en euros, sans symbole')
  if (key === 'booking')
    return text.max(512).refine((v) => {
      try {
        return new URL(v).origin === 'https://serveur.mdsl.fr'
      } catch {
        return false
      }
    }, 'Lien HTTPS sur serveur.mdsl.fr')
  if (key === 'image' || key.startsWith('photo'))
    return text.refine(
      (v) =>
        /^\/assets\/[\w-]+\.(jpeg|webp|png|jpg)$/.test(v) ||
        (v.startsWith(imagePrefix) &&
          /^[\da-f-]{36}\.(jpeg|webp|png)$/.test(v.slice(imagePrefix.length))),
      'Image non valide',
    )
  return text.max(key === 'legal' ? 30000 : value.length > 150 || value.includes('\n') ? 8000 : 350)
}
const object = (values, make) =>
  z.strictObject(Object.fromEntries(Object.entries(values).map(([k, v]) => [k, make(k, v)])))
export const contentSchema = object(initial, (section, fields) =>
  object(fields, (k, v) => field(section, k, v)),
)
export function readContent(value) {
  if (value) return contentSchema.parse(value)
  const data = structuredClone(initial)
  for (const section of Object.values(data))
    for (const key in section) if (formatted(key)) section[key] = documentFromText(section[key])
  return contentSchema.parse(data)
}
