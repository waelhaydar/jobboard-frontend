const RECAPTCHA_ENTERPRISE_PROJECT_ID = 'newddd-1797509153898'
const RECAPTCHA_ENTERPRISE_URL = `https://recaptchaenterprise.googleapis.com/v1/projects/${RECAPTCHA_ENTERPRISE_PROJECT_ID}/assessments`
const MINIMUM_RISK_SCORE = 0.5

type EnterpriseAssessmentResponse = {
  tokenProperties?: {
    valid?: boolean
    invalidReason?: string
    action?: string
  }
  riskAnalysis?: {
    score?: number
    reasons?: string[]
  }
}

export async function verifyRecaptchaToken(
  token?: string | null,
  expectedAction?: string,
  remoteIp?: string | null,
  userAgent?: string | null,
) {
  if (process.env.NODE_ENV !== 'production') {
    console.warn('Skipping reCAPTCHA Enterprise verification in non-production environment.')
    return true
  }

  if (!token || !expectedAction) {
    return false
  }

  const apiKey = process.env.RECAPTCHA_ENTERPRISE_API_KEY
  const siteKeyEnv = 'NEXT_PUBLIC_RECAPTCHA_SITE_KEY'
  const siteKey = process.env.RECAPTCHA_SITE_KEY || process.env[siteKeyEnv]
  if (!apiKey || !siteKey) {
    console.error('reCAPTCHA Enterprise is not configured: API key or site key is missing.')
    return false
  }

  try {
    const response = await fetch(`${RECAPTCHA_ENTERPRISE_URL}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify({
        event: {
          token,
          siteKey,
          expectedAction,
          ...(remoteIp ? { userIpAddress: remoteIp } : {}),
          ...(userAgent ? { userAgent } : {}),
        },
      }),
    })

    if (!response.ok) {
      console.error('reCAPTCHA Enterprise assessment request failed', response.status)
      return false
    }

    const assessment = (await response.json()) as EnterpriseAssessmentResponse
    const tokenProperties = assessment?.tokenProperties
    if (!tokenProperties?.valid) {
      console.warn('reCAPTCHA Enterprise token is invalid', tokenProperties?.invalidReason)
      return false
    }

    if (tokenProperties.action !== expectedAction) {
      console.warn('reCAPTCHA Enterprise action mismatch', {
        expectedAction,
        receivedAction: tokenProperties.action,
      })
      return false
    }

    const score = assessment.riskAnalysis?.score
    if (typeof score !== 'number' || score < MINIMUM_RISK_SCORE) {
      console.warn('reCAPTCHA Enterprise risk score was below the minimum', {
        score,
        minimum: MINIMUM_RISK_SCORE,
        reasons: assessment.riskAnalysis?.reasons,
      })
      return false
    }

    return true
  } catch (error) {
    console.error('reCAPTCHA Enterprise assessment error', error)
    return false
  }
}
