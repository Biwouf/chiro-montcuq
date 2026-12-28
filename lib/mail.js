import { z } from 'zod'
import nodemailer from 'nodemailer'
const env = process.env
export const enabled = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASSWORD', 'MAIL_FROM', 'MAIL_TO'].every(
  (k) => env[k],
)
const short = z.string().trim().min(1).max(160)
const optional = z.string().trim().max(160).optional()
export const fields = z.strictObject({
  nom: short,
  prenom: optional,
  email: z.email().max(160),
  telephone: optional,
  sujet: short,
  message: z.string().trim().min(1).max(4000),
})
export async function send(fields) {
  const port = Number(env.SMTP_PORT || 465)
  const mail = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port,
    secure: port === 465,
    requireTLS: true,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
    connectionTimeout: 8000,
    socketTimeout: 12000,
    greetingTimeout: 8000,
  })
  const info = await mail.sendMail({
    from: env.MAIL_FROM,
    to: env.MAIL_TO,
    replyTo: fields.email,
    subject: 'Formulaire du cabinet de Montcuq',
    text: Object.entries(fields)
      .map(([k, v]) => k + ' : ' + v)
      .join('\n'),
  })
  return info.accepted.length > 0 && info.rejected.length === 0
}
