import { ImageResponse } from 'next/og'
import { readFileSync } from 'node:fs'
import path from 'node:path'

export const runtime = 'nodejs'
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'

const logoPath = path.join(process.cwd(), 'public', 'PhoenixHired.svg')
const logoSvg = readFileSync(logoPath, 'utf-8')
const logoSrc = `data:image/svg+xml;base64,${Buffer.from(logoSvg).toString('base64')}`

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
          Verified employers · Modern recruiting · Local-first
        </div>
      </div>
    ),
    {
      ...size,
    }
  )
}
