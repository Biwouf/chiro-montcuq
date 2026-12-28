import { useRef, useState } from 'react'
import styles from '../styles/admin.module.css'

export default function Account({ client }) {
  const dialog = useRef(null)
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  async function open() {
    setStatus('')
    const { data } = await client.auth.getSession()
    setEmail(data.session?.user.email || '')
    dialog.current.showModal()
  }
  async function change(event) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const current = values.get('current')
    const password = values.get('password')
    if (password !== values.get('repeat')) return setStatus('Les mots de passe ne correspondent pas.')
    if (password === current) return setStatus('Choisissez un mot de passe différent du précédent.')
    setBusy(true)
    setStatus('Modification en cours…')
    try {
      const { data } = await client.auth.getSession()
      if (!email || data.session?.user.email !== email) throw Error()
      const { error } = await client.auth.updateUser({ password, current_password: current })
      if (error) throw error
      form.reset()
      setStatus('Votre mot de passe a été modifié.')
    } catch {
      setStatus('Modification impossible. Vérifiez le mot de passe actuel et votre connexion.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <button onClick={open}>Mon compte</button>
      <dialog
        className={styles.account}
        ref={dialog}
        aria-labelledby="accountTitle"
        onClose={(e) => e.currentTarget.querySelector('form').reset()}
        onCancel={(e) => {
          if (busy) e.preventDefault()
        }}
      >
        <form onSubmit={change} method="dialog">
          <h2 id="accountTitle">Mon compte</h2>
          <p>{email}</p>
          <input hidden readOnly autoComplete="username" value={email} />
          <label>
            Mot de passe actuel
            <input name="current" required type="password" autoComplete="current-password" />
          </label>
          <label>
            Nouveau mot de passe (12 caractères minimum)
            <input name="password" required type="password" autoComplete="new-password" minLength={12} />
          </label>
          <label>
            Confirmer le nouveau mot de passe
            <input name="repeat" required type="password" autoComplete="new-password" minLength={12} />
          </label>
          <output role="status">{status}</output>
          <div>
            <button type="button" disabled={busy} onClick={() => dialog.current.close()}>
              Fermer
            </button>
            <button type="submit" className={styles.primary} disabled={busy}>
              Modifier le mot de passe
            </button>
          </div>
        </form>
      </dialog>
    </>
  )
}
