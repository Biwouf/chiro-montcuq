import { editor, update } from '../../lib/store'
import { contentSchema, readContent } from '../../lib/validation'
import { paths } from '../../lib/site'

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store')
  if (
    req.headers['x-editor'] !== '1' ||
    ['cross-site', 'same-site'].includes(req.headers['sec-fetch-site'])
  )
    return res.status(403).end()
  try {
    const access = await editor(req)
    if (!access) return res.status(403).json({ message: 'Session expirée ou accès non autorisé.' })
    const { state } = access
    if (req.method === 'GET')
      return res.json({
        version: state.version,
        live: readContent(state.published),
        draft: state.draft ? readContent(state.draft) : null,
        previous: state.previous ? readContent(state.previous) : null,
        publishedAt: state.published_at ?? null,
      })
    if (req.method !== 'POST') return res.status(405).end()
    const { action, version, content } = req.body
    const result = contentSchema.safeParse(content)
    if (!['save', 'publish'].includes(action) || !result.success)
      return res.status(400).json({ message: 'Contenu non valide.' })
    const publish = action === 'publish'
    const changes = publish
      ? {
          previous: readContent(state.published),
          published: result.data,
          draft: null,
          published_at: new Date().toISOString(),
        }
      : { draft: result.data }
    if (state.version !== version || !(await update(access, changes)))
      return res
        .status(409)
        .json({
          message: 'Une autre modification a été enregistrée. Copiez votre texte et rechargez la page.',
        })
    let warning
    if (publish && access.client) {
      const pages = await Promise.allSettled(paths.map((path) => res.revalidate(path)))
      if (pages.some((x) => x.status === 'rejected'))
        warning = 'Publication enregistrée. Certaines pages restent à actualiser, vérifiez le site.'
    }
    return res.json({ version: version + 1, publishedAt: changes.published_at, warning })
  } catch {
    return res
      .status(503)
      .json({ message: 'Service indisponible. Vos modifications restent dans cette fenêtre.' })
  }
}
