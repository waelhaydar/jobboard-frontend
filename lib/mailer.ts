import nodemailer from 'nodemailer'

let transporter: nodemailer.Transporter | null = null

function getTransporter() {
  if (transporter) return transporter

  const host = process.env.SMTP_HOST ?? 'mail.spacemail.com'
  const port = Number(process.env.SMTP_PORT ?? 465)
  const user = process.env.SMTP_USER ?? 'contact@phoenixhired.com'
  const pass = process.env.SMTP_PASS ?? 'secret'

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

export async function sendEmail(to: string, subject: string, html: string) {
  const from = process.env.SMTP_FROM ?? process.env.SMTP_USER ?? 'contact@phoenixhired.com'
  const mailer = getTransporter()
  await mailer.sendMail({
    from,
    to,
    subject,
    html,
  })
}
