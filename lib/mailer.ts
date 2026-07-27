import nodemailer from 'nodemailer'
import Mailjet from 'node-mailjet'

type MailjetClient = ReturnType<typeof Mailjet.apiConnect> | null

let transporter: nodemailer.Transporter | null = null
let mailjetClient: MailjetClient = null

function getMailjetClient(): MailjetClient {
  if (mailjetClient) return mailjetClient

  const apiKey = process.env.MAILJET_API_KEY
  const apiSecret = process.env.MAILJET_API_SECRET

  if (!apiKey || !apiSecret) {
    return null
  }

  mailjetClient = Mailjet.apiConnect(apiKey, apiSecret, {
    config: {},
    options: {
      timeout: 10_000,
    },
  })

  return mailjetClient
}

function getTransporter() {
  if (transporter) return transporter

  const host = process.env.SMTP_HOST
  const port = Number(process.env.SMTP_PORT ?? 465)
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS

  if (!host || !user || !pass) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn('SMTP credentials are missing. Emails will be logged to the console in this environment.')
      return null
    }
    throw new Error('SMTP credentials are not configured')
  }

  transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
  })

  return transporter
}

function devLogEmail(to: string, subject: string, html: string) {
  console.info('--- Email (dev fallback) ---')
  console.info('To:', to)
  console.info('Subject:', subject)
  console.info(html)
  console.info('---------------------------')
}

export async function sendEmail(to: string, subject: string, html: string) {
  const fromEmail =
    process.env.SMTP_FROM ??
    process.env.SMTP_USER ??
    process.env.MAILJET_FROM_EMAIL ??
    'contact@phoenixhired.com'
  const fromName = process.env.MAILJET_FROM_NAME ?? 'PhoenixHired'

  const mailer = getTransporter()
  if (mailer) {
    console.info(`Sending email via SMTP to ${to}`)
    await mailer.sendMail({
      from: fromEmail,
      to,
      subject,
      html,
    })
    console.info(`SMTP email sent to ${to}`)
    return
  }

  const mailjet = getMailjetClient()
  if (mailjet) {
    console.info(`Sending email via Mailjet to ${to}`)
    await mailjet
      .post('send', { version: 'v3.1' })
      .request({
        Messages: [
          {
            From: {
              Email: fromEmail,
              Name: fromName,
            },
            To: [{ Email: to }],
            Subject: subject,
            HTMLPart: html,
          },
        ],
      })
    console.info(`Mailjet email sent to ${to}`)
    return
  }

  if (process.env.NODE_ENV !== 'production') {
    console.info('No SMTP/Mailjet transport configured; falling back to dev log email output.')
    devLogEmail(to, subject, html)
    return
  }

  throw new Error('No email transport is configured.')
}


