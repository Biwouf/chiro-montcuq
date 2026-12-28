import { createClient } from '@supabase/supabase-js'
import { readFileSync, writeFileSync, mkdirSync, renameSync } from 'node:fs'
import { readContent } from './validation'
export const local =
  process.env.LOCAL_EDITOR === '1' && !process.env.VERCEL && process.env.NODE_ENV === 'development'
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
export const connected = Boolean(url && key)
function db(token) {
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: token ? { Authorization: 'Bearer ' + token } : {} },
  })
}
const localPath = '.local/editor.json'
function localRead() {
  try {
    return JSON.parse(readFileSync(localPath, 'utf8'))
  } catch (e) {
    if (e.code !== 'ENOENT') throw e
    return { version: 0 }
  }
}
export async function published() {
  if (local) return readContent(localRead().published)
  if (!connected) return readContent()
  const { data, error } = await db().rpc('published_content').abortSignal(AbortSignal.timeout(6000))
  if (error) throw Error('Publication Supabase inaccessible')
  return readContent(data)
}
export async function editor(req) {
  if (local && /^((127\.0\.0\.1)|(localhost)):\d+$/.test(req.headers.host)) return { state: localRead() }
  const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1]
  if (!connected || !token) return null
  const client = db(token)
  // RLS restreint cette requête aux comptes autorisés par le cabinet.
  const { data, error } = await client.from('site_content').select('*').eq('id', 1).maybeSingle()
  if (error || !data) return null
  return { client, state: data }
}
export async function update({ client, state }, changes) {
  const version = state.version + 1
  if (!client && local) {
    if (localRead().version !== state.version) return false
    mkdirSync('.local', { recursive: true })
    writeFileSync(localPath + '.tmp', JSON.stringify({ ...state, ...changes, version }))
    renameSync(localPath + '.tmp', localPath)
    return true
  }
  const result = await client
    .from('site_content')
    .update({ ...changes, version })
    .eq('id', 1)
    .eq('version', state.version)
    .select('version')
    .maybeSingle()
  if (result.error) throw Error('Écriture impossible')
  return !!result.data
}
