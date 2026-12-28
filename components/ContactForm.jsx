import { useState } from 'react'
import { Phone } from './Common'
export default function ContactForm({ c, enabled }) {
  const [status, setStatus] = useState('')
  async function submit(event) {
    event.preventDefault()
    if (!enabled) return
    const form = event.currentTarget
    setStatus('sending')
    try {
      const response = await fetch('/contact', {
        method: 'POST',
        headers: { 'X-Contact': '1' },
        body: new URLSearchParams(new FormData(form)),
      })
      if (!response.ok || !(await response.json()).sent) throw Error()
      setStatus('sent')
      form.reset()
    } catch {
      setStatus('failed')
    }
  }
  const form = (
    <form id="message" method="post" action="/contact" onSubmit={submit}>
      {[
        ['Nom', 'nom', 'text', 'family-name', true],
        ['Prénom', 'prenom', 'text', 'given-name'],
        ['E-mail', 'email', 'email', 'email', true],
        ['Téléphone', 'telephone', 'tel', 'tel'],
        ['Sujet', 'sujet', 'text', 'off', true],
      ].map(([label, name, type, auto, required]) => (
        <label key={name}>
          {label}
          <input
            disabled={!enabled}
            type={type}
            name={name}
            maxLength={160}
            autoComplete={auto}
            required={required}
          />
        </label>
      ))}
      <label>
        Message
        <textarea disabled={!enabled} rows={6} name="message" maxLength={4000} required />
      </label>
      <p>Merci de ne pas inclure de données médicales dans votre message.</p>
      {enabled && <button disabled={status === 'sending'}>Envoyer</button>}
      <output role="status">
        {status === 'sent' ? (
          'Votre message a été envoyé.'
        ) : status === 'sending' ? (
          'Envoi en cours…'
        ) : status === 'failed' ? (
          <>
            Message non envoyé. Réessayez ou appelez le <Phone c={c} />.
          </>
        ) : null}
      </output>
    </form>
  )
  return enabled ? (
    form
  ) : (
    <div id="fallback">
      Pour contacter le cabinet, appelez le <Phone c={c} />.{' '}
      <details>
        <summary>Aperçu du formulaire indisponible à l’envoi</summary>
        {form}
      </details>
    </div>
  )
}
