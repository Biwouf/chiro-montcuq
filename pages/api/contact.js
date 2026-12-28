import { enabled, fields, send } from '../../lib/mail'
export const config = { api: { bodyParser: { sizeLimit: '50kb' } } }
let recent = []
export default async function contact(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const fail = (code) => res.status(code).json({ sent: false })
  if (req.method !== 'POST') return fail(405)
  if (
    req.headers['x-contact'] !== '1' ||
    (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')
  )
    return fail(403)
  if (!enabled) return fail(503)
  const input = fields.safeParse(req.body)
  if (!input.success) return fail(400)
  recent = recent.filter((t) => Date.now() - t < 60000)
  if (recent.length >= 6) return fail(429)
  recent.push(Date.now())
  try {
    if (await send(input.data)) return res.json({ sent: true })
  } catch {}
  return fail(502)
}
