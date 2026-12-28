import { SMTPServer } from 'smtp-server'
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import tls from 'node:tls'

test('formulaire SMTP avec serveur de recette TLS isolé', async (t) => {
  const dir = mkdtempSync(tmpdir() + '/chiro-smtp-')
  t.after(() => rmSync(dir, { recursive: true }))
  execFileSync(
    'openssl',
    [
      'req',
      '-x509',
      '-newkey',
      'rsa:2048',
      '-nodes',
      '-subj',
      '/CN=localhost',
      '-addext',
      'subjectAltName=IP:127.0.0.1',
      '-days',
      '1',
      '-keyout',
      dir + '/key',
      '-out',
      dir + '/cert',
    ],
    { stdio: 'ignore' },
  )
  const cert = readFileSync(dir + '/cert')
  tls.setDefaultCACertificates([cert.toString()])
  let accepted = true,
    received = ''
  const server = new SMTPServer({
    key: readFileSync(dir + '/key'),
    cert,
    onAuth(auth, session, done) {
      done(null, { user: auth.username })
    },
    onData(stream, session, done) {
      stream.on('data', (chunk) => {
        received += chunk
      })
      stream.on('end', () => done(accepted ? null : new Error('Refus de test')))
    },
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  Object.assign(process.env, {
    SMTP_HOST: '127.0.0.1',
    SMTP_PORT: String(server.server.address().port),
    SMTP_USER: 'recette',
    SMTP_PASSWORD: 'fictif',
    MAIL_FROM: 'cabinet@example.org',
    MAIL_TO: 'recette@example.org',
  })
  const { send, fields } = await import('../lib/mail.js')
  const input = fields.parse({
    nom: 'Test',
    email: 'test@example.org',
    sujet: 'Vérification',
    message: 'Exemple fictif',
  })
  assert.throws(() => fields.parse({ ...input, email: 'bad\nBcc: spam@example.org' }))
  assert.equal(await send(input), true)
  assert.match(received, /To: recette@example.org/)
  assert.match(received, /Reply-To: test@example.org/)
  accepted = false
  await assert.rejects(send(input))
})
