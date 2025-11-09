'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'

export interface PaidAd {
  id: number
  title: string
  content?: string | null
  imageUrl?: string | null
}

interface PaidAdCardProps {
  ads: PaidAd[]
}

const DEFAULT_HEIGHT = 320
const MIN_HEIGHT = 200

const PaidAdCard: React.FC<PaidAdCardProps> = ({ ads }) => {
  const [cardHeight, setCardHeight] = useState(DEFAULT_HEIGHT)
  const [currentAdIndex, setCurrentAdIndex] = useState(0)

  useEffect(() => {
    const measureHeight = () => {
      const jobCard = document.querySelector('[data-job-card]')
      if (jobCard instanceof HTMLElement) {
        const height = jobCard.offsetHeight || jobCard.getBoundingClientRect().height
        if (height > MIN_HEIGHT) {
          setCardHeight(height)
        }
      }
    }

    const timeoutId = window.setTimeout(measureHeight, 300)
    window.addEventListener('load', measureHeight)
    window.addEventListener('resize', measureHeight)
    return () => {
      clearTimeout(timeoutId)
      window.removeEventListener('load', measureHeight)
      window.removeEventListener('resize', measureHeight)
    }
  }, [])

  // Rotate ads every 5 seconds
  useEffect(() => {
    if (ads.length > 1) {
      const interval = setInterval(() => {
        setCurrentAdIndex((prevIndex) => (prevIndex + 1) % ads.length)
      }, 8000)

      return () => clearInterval(interval)
    }
  }, [ads.length])

  const currentAd = ads[currentAdIndex]

  return (
    <Link href="/jobs" className="block h-full group">
      <div className="relative h-full">
        <span className="absolute -top-3 right-4 z-20 rounded-full bg-gradient-to-r from-destructive-600 to-destructive-500 text-primary-foreground text-shadow-sm text-shadow-destructive-500 px-3 py-1 text-xs font-semibold uppercase tracking-wide shadow-lg">
          Sponsored Ad
        </span>
        <article
          className="relative overflow-hidden rounded-xl border border-border bg-card/80 shadow-sm transition-all duration-300 hover:shadow-lg"
          style={{ minHeight: `${cardHeight}px` }}
        >
          {currentAd?.imageUrl ? (
            <Image
              src={currentAd.imageUrl}
              alt={`${currentAd.title} promotion`}
              fill
              className="object-cover"
              sizes="(min-width: 1024px) 320px, 100vw"
              priority={false}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-muted text-sm text-muted-foreground">
              Sponsored Ad opportunity
            </div>
          )}
        </article>
      </div>
    </Link>
  )
}

export default PaidAdCard
