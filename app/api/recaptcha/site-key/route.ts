import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET() {
  const runtimeSiteKeyEnv = 'RECAPTCHA_SITE_KEY'
  const publicKeyEnv = 'NEXT_PUBLIC_RECAPTCHA_SITE_KEY'
  const siteKey = process.env[runtimeSiteKeyEnv] || process.env[publicKeyEnv] || ''

  return NextResponse.json(
    { siteKey },
    { headers: { 'Cache-Control': 'no-store, max-age=0' } },
  )
}
