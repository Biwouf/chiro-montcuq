import Head from 'next/head'
import { useEffect, useState, useRef } from 'react'
import { createPortal } from 'react-dom'
import { createClient } from '@supabase/supabase-js'
import { local, connected } from '../lib/store'
import { routes, pageKey } from '../lib/site'
import dynamic from 'next/dynamic'
import { formatted } from '../lib/rich'
import { contentSchema, readContent } from '../lib/validation'
import initial from '../content/initial.json'
import { Brand } from '../components/Common'
import Site from '../components/Site'
import Account from '../components/Account'
import styles from '../styles/admin.module.css'

const RichField = dynamic(() => import('../components/RichField'), {
  ssr: false,
  loading: () => <p>Chargement de l’éditeur…</p>,
})
export function getServerSideProps({ res }) {
  res.setHeader('Cache-Control', 'private, no-store')
  return { props: { mode: local ? 'local' : connected ? 'supabase' : 'demo' } }
}
const labels = {
  name: 'Nom',
  place: 'Lieu sous le logo',
  street: 'Rue et numéro',
  postal: 'Code postal',
  city: 'Ville',
  phone: 'Téléphone',
  booking: 'Lien de réservation MDSL',
  first: 'Première consultation (€)',
  follow: 'Suivi (€)',
  near: 'Villes proches',
  image: 'Photographie',
  title: 'Titre principal',
  seo: 'Titre des résultats de recherche',
  description: 'Description pour les moteurs de recherche',
  accent: 'Suite du titre en italique',
  subtitle: 'Sous-titre',
  team: 'Titre de l’équipe',
  teamAccent: 'Suite du titre de l’équipe',
  practice: 'Titre du bloc pratique',
  appointments: 'Prise de rendez-vous',
  info: 'Informations pratiques',
  degrees: 'Diplômes et parcours',
  bio: 'Biographie',
  common: 'Points communs',
  video: 'Identifiant de la vidéo YouTube',
  intro: 'Introduction',
  steps: 'Titre des étapes',
  duration: 'Durée et fréquence',
  fees: 'Titre des honoraires',
  payment: 'Paiement et remboursement',
  refund: 'Remboursement',
  message: 'Introduction du formulaire',
  legal: 'Mentions légales',
}
const groups = [
  [
    'Cabinet',
    [
      ['cabinet', 'Coordonnées et tarifs', 5],
      ['hours', 'Horaires', 5],
      ['charlene', 'Charlène Chéron', 1],
      ['philippe', 'Philippe Prételat', 1],
    ],
  ],
  ['Pages', routes.map(({ name }, i) => [pageKey(i), name, i])],
]
const entries = groups.flatMap(([, items]) => items)
function label(key, value) {
  const n = Number(key.slice(-1)) + 1
  return (
    labels[key] ||
    {
      section: value.split('\n')[0].replace(/[#*]/g, '').trim(),
      body: 'Texte ' + n,
      profile: 'Profil ' + n,
      photo: 'Photo ' + n,
      step: 'Étape ' + n,
    }[key.slice(0, -1)] ||
    key
  )
}

function Preview({ content, index, onClose }) {
  const [target, setTarget] = useState(null),
    [mobile, setMobile] = useState(false),
    [page, setPage] = useState(index)
  const modal = useRef(null)
  useEffect(() => {
    modal.current.showModal()
  }, [])
  return (
    <dialog className={styles.preview} ref={modal} onClose={onClose}>
      <div className={styles.bar}>
        <select
          aria-label="Page à prévisualiser"
          value={page}
          onChange={(e) => setPage(+e.target.value)}
        >
          {routes.map((r, i) => (
            <option key={i} value={i}>
              {r.name}
            </option>
          ))}
        </select>
        <button onClick={() => setMobile(!mobile)}>{mobile ? 'Ordinateur' : 'Mobile'}</button>
        <button onClick={onClose}>Fermer</button>
      </div>
      <iframe
        title="Aperçu du brouillon"
        width={mobile ? 390 : '100%'}
        srcDoc={
          '<!doctype html><html lang="fr"><head><link rel="stylesheet" href="/assets/site.css"></head><body id="haut" class="t1"></body></html>'
        }
        onLoad={(event) => setTarget(event.currentTarget.contentDocument.body)}
      />
      {target &&
        createPortal(
          <div
            onClickCapture={(e) => {
              const a = e.target.closest('a')
              if (!a) return
              e.preventDefault()
              const href = a.getAttribute('href')
              const [path, id] = href.split('#')
              const next = path ? routes.findIndex((r) => '/' + r.slug === path) : page
              if (next < 0) return
              setPage(next)
              requestAnimationFrame(() =>
                target.ownerDocument.getElementById(id || 'haut')?.scrollIntoView(),
              )
            }}
          >
            <Site key={page} data={content} index={page} mail={false} />
          </div>,
          target,
        )}
    </dialog>
  )
}

function Photos({ value, original, change, client }) {
  const [items, setItems] = useState([]),
    [status, setStatus] = useState('')
  const bucket = client?.storage.from('photos')
  const url = (name) => bucket.getPublicUrl(name).data.publicUrl
  async function library() {
    const { data, error } = await bucket.list('', {
      limit: 100,
      sortBy: { column: 'created_at', order: 'desc' },
    })
    setStatus(error ? 'Médiathèque inaccessible.' : !data.length ? 'Aucune image importée.' : '')
    if (data) setItems(data.map((f) => url(f.name)))
  }
  async function upload(file) {
    if (!file) return
    if (!['image/jpeg', 'image/webp', 'image/png'].includes(file.type) || file.size > 3145728)
      return setStatus('Choisissez un JPEG, PNG ou WebP de 3 Mo maximum.')
    setStatus('Import en cours…')
    const name = crypto.randomUUID() + '.' + file.type.split('/')[1]
    const { error } = await bucket.upload(name, file)
    if (error) return setStatus('Échec de l’import. Vérifiez le format et vos droits.')
    change(url(name))
    setStatus('Image importée.')
    setItems([])
  }
  return (
    <div className={styles.photo}>
      <img src={value} alt="Sélection actuelle" />
      <div>
        {bucket && (
          <>
            <label>
              Importer une photo publique (3 Mo maximum)
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => upload(e.target.files[0])}
              />
            </label>
            <button onClick={library}>Médiathèque</button>
          </>
        )}
        {value !== original && <button onClick={() => change(original)}>Photo d’origine</button>}
        <span role="status">{status}</span>
        {items.map((src, i) => (
          <button
            key={src}
            onClick={() => {
              change(src)
              setItems([])
            }}
          >
            <img src={src} alt={'Photo ' + (i + 1)} />
          </button>
        ))}
      </div>
    </div>
  )
}
function Workspace({ record, api, client, mode, leave }) {
  const [tab, setTab] = useState('cabinet'),
    [preview, setPreview] = useState(false)
  const [value, setValue] = useState(record.draft || record.live),
    [saved, setSaved] = useState(record)
  const [status, setStatus] = useState(''),
    [busy, setBusy] = useState(false)
  const changed = JSON.stringify(value) !== JSON.stringify(saved.draft || saved.live)
  const [id, title, index] = entries.find(([key]) => key === tab)
  useEffect(() => {
    if (!changed) return
    const confirmExit = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', confirmExit)
    return () => window.removeEventListener('beforeunload', confirmExit)
  }, [changed])
  function check() {
    const validation = contentSchema.safeParse(value)
    if (!validation.success) {
      const {
        path: [section, key],
        message,
      } = validation.error.issues[0]
      setTab(section)
      setStatus(label(key, initial[section][key]) + ' — ' + message)
      return false
    }
    return validation.data
  }
  async function submit(action) {
    const content = check()
    if (!content) return
    const publish = action === 'publish'
    if (
      publish &&
      !confirm(
        'Publier le contenu de toutes les rubriques ? Vérifiez que le cabinet a validé les informations médicales.',
      )
    )
      return
    setBusy(true)
    setStatus('Enregistrement…')
    try {
      const result = await api({ action, version: saved.version, content })
      setSaved({
        ...saved,
        version: result.version,
        ...(publish
          ? { previous: saved.live, live: content, draft: null, publishedAt: result.publishedAt }
          : { draft: content }),
      })
      setValue(content)
      setStatus(result.warning || (publish ? 'Site publié.' : 'Brouillon enregistré.'))
    } catch (e) {
      setStatus(e.message)
    } finally {
      setBusy(false)
    }
  }
  const select = (k) => {
    setTab(k)
    setStatus('')
    window.scrollTo(0, 0)
  }
  const fields = Object.entries(initial[id]).sort(
    ([a], [b]) =>
      Number(['seo', 'description'].includes(a)) - Number(['seo', 'description'].includes(b)),
  )
  return (
    <>
      <div className={styles.top}>
        <Brand c={initial.cabinet} />
        <span>
          Administration {mode === 'local' ? '· Locale' : mode === 'demo' ? '· Démonstration' : ''}
        </span>
        <a href="/" target="_blank" rel="noopener">
          Voir le site ↗
        </a>
        {client && <Account client={client} />}
        {client && (
          <button
            onClick={() => {
              if (!changed || confirm('Quitter sans enregistrer ?')) leave()
            }}
          >
            Déconnexion
          </button>
        )}
      </div>
      <div className={styles.layout}>
        <aside>
          {groups.map(([group, items]) => (
            <div key={group}>
              <small>{group}</small>
              {items.map(([key, name]) => (
                <button key={key} aria-current={tab === key} onClick={() => select(key)}>
                  {name}
                </button>
              ))}
            </div>
          ))}
          <small>Versions</small>
          <button
            onClick={() => {
              if (confirm('Remplacer les champs par le contenu publié ?')) {
                setValue(saved.live)
                setStatus('Version publiée chargée. Enregistrez pour remplacer le brouillon.')
              }
            }}
          >
            Revenir au contenu publié
          </button>
          {saved.previous && (
            <button
              onClick={() => {
                if (confirm('Charger la publication précédente dans l’éditeur ?')) {
                  setValue(saved.previous)
                  setStatus('Version précédente chargée. Vérifiez puis publiez.')
                }
              }}
            >
              Publication précédente
            </button>
          )}
        </aside>
        <div className={styles.work}>
          <div className={styles.actions}>
            <div>
              <small>
                {changed
                  ? 'Modifications en cours'
                  : saved.draft
                    ? 'Brouillon partagé'
                    : 'Version publiée'}
              </small>
              <div role="status">{status}</div>
            </div>
            <button
              onClick={() => {
                if (check()) setPreview(true)
              }}
            >
              Aperçu
            </button>
            <button disabled={busy || mode === 'demo'} onClick={() => submit('save')}>
              Enregistrer
            </button>
            <button
              className={styles.primary}
              disabled={busy || mode === 'demo'}
              onClick={() => submit('publish')}
            >
              Publier
            </button>
          </div>
          <div className={styles.inner}>
            <select
              className={styles.tabs}
              aria-label="Rubrique"
              onChange={(e) => select(e.target.value)}
              value={tab}
            >
              {entries.map(([key, name]) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
            </select>
            <h1>{title}</h1>
            {mode === 'demo' && (
              <p>
                Mode démonstration. Les modifications restent dans cet onglet. La publication et l’import
                de photos nécessitent la connexion à Supabase.
              </p>
            )}
            {saved.publishedAt && (
              <p>Dernière publication le {new Date(saved.publishedAt).toLocaleString('fr-FR')}</p>
            )}
            {tab === 'hours' ? (
              <p>
                Indiquez une plage horaire comme « 9h - 12h30 » ou « Fermé ». Les horaires sont repris
                sur tout le site.
              </p>
            ) : tab === 'cabinet' ? (
              <p>
                Ces informations alimentent les pages du site, le pied de page et la carte du cabinet.
              </p>
            ) : (
              <p>
                Sélectionnez du texte pour le mettre en forme. Ouvrez l’aperçu pour vérifier le résultat
                sur ordinateur ou mobile.
              </p>
            )}
            <fieldset disabled={busy} className={styles.fields}>
              {fields.map(([key, original]) => {
                const current = value[id][key]
                const change = (v) => {
                  setValue((prev) => ({ ...prev, [id]: { ...prev[id], [key]: v } }))
                  setStatus('')
                }
                const photo = key === 'image' || key.startsWith('photo')
                const long =
                  formatted(key) ||
                  original.length > 75 ||
                  original.includes('\n') ||
                  ['seo', 'description'].includes(key)
                const name = label(key, original)
                const props = { value: current, onChange: (e) => change(e.target.value) }
                return (
                  <div key={id + key} className={long || photo ? styles.full : undefined}>
                    {formatted(key) ? (
                      <RichField name={name} value={current} change={change} busy={busy} />
                    ) : photo ? (
                      <>
                        <b>{name}</b>
                        <Photos original={original} value={current} change={change} client={client} />
                      </>
                    ) : (
                      <label>
                        {name}
                        {long ? (
                          <textarea
                            rows={Math.min(
                              18,
                              Math.max(3, original.split('\n').length + Math.ceil(original.length / 88)),
                            )}
                            {...props}
                          />
                        ) : (
                          <input {...props} />
                        )}
                      </label>
                    )}
                  </div>
                )
              })}
            </fieldset>
          </div>
        </div>
      </div>
      {preview && <Preview index={index} content={value} onClose={() => setPreview(false)} />}
    </>
  )
}
export default function Admin({ mode }) {
  const [client, setClient] = useState(null),
    [record, setRecord] = useState(null),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false)
  async function api(body, auth = client) {
    const token = (await auth?.auth.getSession())?.data.session?.access_token
    const res = await fetch('/api/editor', {
      method: body ? 'POST' : 'GET',
      headers: {
        'X-Editor': '1',
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
    const result = await res.json()
    if (!res.ok) throw Error(result.message || 'Accès impossible.')
    return result
  }
  useEffect(() => {
    if (mode === 'demo') {
      setRecord({ live: readContent() })
      return
    }
    if (mode === 'local') {
      api()
        .then(setRecord)
        .catch((e) => setError(e.message))
      return
    }
    const db = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    )
    setClient(db)
    db.auth
      .getSession()
      .then(async ({ data }) => {
        if (data.session) setRecord(await api(null, db))
      })
      .catch((e) => setError(e.message))
  }, [mode])
  async function login(e) {
    e.preventDefault()
    const details = Object.fromEntries(new FormData(e.currentTarget))
    setBusy(true)
    try {
      const result = await client.auth.signInWithPassword(details)
      if (result.error)
        throw Error('Connexion impossible. Vérifiez votre adresse et votre mot de passe.')
      setRecord(await api())
      setError('')
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className={styles.admin}>
      <Head>
        <title>Administration · Montcuq</title>
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      {record ? (
        <Workspace
          record={record}
          mode={mode}
          client={client}
          api={api}
          leave={async () => {
            await client.auth.signOut({ scope: 'local' })
            setRecord(null)
          }}
        />
      ) : (
        <div className={styles.login}>
          <form onSubmit={login}>
            <Brand c={initial.cabinet} />
            <h1>Espace du cabinet</h1>
            <label>
              Adresse e-mail
              <input name="email" type="email" autoComplete="email" required />
            </label>
            <label>
              Mot de passe
              <input name="password" type="password" autoComplete="current-password" required />
            </label>
            <button className={styles.primary} disabled={busy || !client}>
              Se connecter
            </button>
            <output>{error}</output>
          </form>
        </div>
      )}
    </div>
  )
}
