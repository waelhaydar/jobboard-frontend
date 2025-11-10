const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'

type TurnstileResponse = {
  success: boolean
  'error-codes'?: string[]
}

export async function verifyTurnstileToken(token?: string | null, remoteIp?: string | null) {
  if (!token) {
    return false
  }

  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) {
    console.warn('TURNSTILE_SECRET_KEY is not set. Skipping verification.')
    return process.env.NODE_ENV !== 'production'
  }

  const formData = new URLSearchParams()
  formData.append('secret', secret)
  formData.append('response', token)
  if (remoteIp) {
    formData.append('remoteip', remoteIp)
  }

  try {
    const res = await fetch(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      body: formData,
    })
    const data = (await res.json()) as TurnstileResponse
    if (!data.success) {
      console.warn('Turnstile verification failed', data['error-codes'])
    }
    return Boolean(data.success)
  } catch (error) {
    console.error('Turnstile verification error', error)
    return false
  }
}
