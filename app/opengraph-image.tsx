import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'

function buildSiteUrl() {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
    'https://phoenixhired.com',
  ]

  const raw = candidates.find((value) => !!value)
  if (!raw) return 'https://phoenixhired.com'

  if (raw.startsWith('http://') || raw.startsWith('https://')) {
    return raw
  }

  return `https://${raw}`
}

const logoSrc = new URL('/PhoenixHired.svg', buildSiteUrl()).toString()

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          background: 'radial-gradient(circle at 20% 20%, #f97316, #a6261f 60%, #111827 100%)',
          color: '#f8fafc',
          padding: '80px',
          textAlign: 'center',
        }}
      >
        <img
          src={logoSrc}
          width={780}
          height={210}
          alt="PhoenixHired"
          style={{
            display: 'block',
            marginBottom: '32px',
          }}
        />
        <div
          style={{
            fontSize: 60,
            fontWeight: 600,
            letterSpacing: -1,
          }}
        >
          Hire Lebanese Talent with Confidence
        </div>
        <div
          style={{
            fontSize: 34,
            marginTop: 16,
            color: '#fef3c7',
          }}
        >
          Verified employers | Modern recruiting | Local-first
        </div>
      </div>
    ),
    {
      ...size,
    }
  )
}
