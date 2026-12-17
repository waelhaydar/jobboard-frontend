'use client'

import { useEffect, useState } from 'react'

declare global {
  interface Window {
    grecaptcha?: {
      enterprise?: {
        ready: (callback: () => void) => void
        execute: (siteKey: string, options: { action: string }) => Promise<string>
      }
    }
  }
}

const buildTimeSiteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || ''

export function useRecaptchaSiteKey() {
  const [siteKey, setSiteKey] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    const loadSiteKey = async () => {
      try {
        const response = await fetch('/api/recaptcha/site-key', { cache: 'no-store' })
        if (!response.ok) {
          throw new Error(`Failed to load reCAPTCHA configuration: ${response.status}`)
        }

        const data: unknown = await response.json()
        const runtimeSiteKey =
          data !== null &&
          typeof data === 'object' &&
          'siteKey' in data &&
          typeof data.siteKey === 'string'
            ? data.siteKey.trim()
            : ''
        if (isMounted) {
          setSiteKey(runtimeSiteKey || buildTimeSiteKey)
        }
      } catch (error) {
        console.error('Failed to load reCAPTCHA site key', error)
        if (isMounted) {
          setSiteKey(buildTimeSiteKey)
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadSiteKey()

    return () => {
      isMounted = false
    }
  }, [])

  return { recaptchaSiteKey: siteKey, isRecaptchaConfigLoading: isLoading }
}
