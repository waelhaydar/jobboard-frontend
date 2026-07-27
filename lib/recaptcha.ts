const RECAPTCHA_VERIFY_URL = 'https://www.google.com/recaptcha/api/siteverify'

type RecaptchaResponse = {
  success: boolean
  challenge_ts?: string
  hostname?: string
  score?: number
  action?: string
  'error-codes'?: string[]
}

export async function verifyRecaptchaToken(token?: string | null, remoteIp?: string | null) {
  if (process.env.NODE_ENV !== 'production') {
    console.warn('Skipping reCAPTCHA verification in non-production environment.')
    return true
  }

  if (!token) {
    return false
  }

  const secret = process.env.RECAPTCHA_SECRET_KEY
  if (!secret) {
    console.warn('RECAPTCHA_SECRET_KEY is not set. Skipping verification.')
    return false
  }

  const params = new URLSearchParams()
  params.append('secret', secret)
  params.append('response', token)
  if (remoteIp) {
    params.append('remoteip', remoteIp)
  }

  try {
    const res = await fetch(RECAPTCHA_VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
    })

    if (!res.ok) {
      console.error('ReCAPTCHA verification HTTP error', res.status, res.statusText)
      return false
    }

    const data = (await res.json()) as RecaptchaResponse
    if (!data.success) {
      console.warn('ReCAPTCHA verification failed', data['error-codes'])
    }
    return Boolean(data.success)
  } catch (error) {
    console.error('ReCAPTCHA verification error', error)
    return false
  }
}
