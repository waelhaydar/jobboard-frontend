'use client'

import { useEffect } from 'react'

interface GoogleAdSlotProps {
  slot: string
  className?: string
  format?: string
  responsive?: boolean
  style?: React.CSSProperties
}

declare global {
  interface Window {
    adsbygoogle?: unknown[]
  }
}

export default function GoogleAdSlot({
  slot,
  className,
  format = 'auto',
  responsive = true,
  style,
}: GoogleAdSlotProps) {
  useEffect(() => {
    try {
      if (typeof window === 'undefined') return
      window.adsbygoogle = window.adsbygoogle || []
      window.adsbygoogle.push({})
    } catch (error) {
      console.error('adsbygoogle push failed', error)
    }
  }, [])

  return (
    <ins
      className={`adsbygoogle ${className ?? ''}`.trim()}
      style={style ?? { display: 'block' }}
      data-ad-client="ca-pub-4743085730966739"
      data-ad-slot={slot}
      data-ad-format={format}
      data-full-width-responsive={responsive ? 'true' : 'false'}
    />
  )
}
