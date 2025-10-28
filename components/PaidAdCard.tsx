'use client'

import { useEffect, useState } from 'react'
import Link from 'node_modules/next/link'

export interface PaidAd {
  id: number
  title: string
  content?: string | null
  imageUrl?: string | null
}

interface PaidAdCardProps {
  ad: PaidAd
}

const DEFAULT_HEIGHT = 320
const MIN_HEIGHT = 200

const PaidAdCard: React.FC<PaidAdCardProps> = ({ ad }) => {
  const [cardHeight, setCardHeight] = useState(DEFAULT_HEIGHT)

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

    // Measure after a delay to ensure DOM is ready
    const timeoutId = setTimeout(measureHeight, 300)
    
    // Also measure when window loads
    window.addEventListener('load', measureHeight)
    
    return () => {
      clearTimeout(timeoutId)
      window.removeEventListener('load', measureHeight)
    }
  }, [])

  return (
    <Link href={""} className="block h-full">
      
      <article
        className="relative p-6 rounded-xl bg-card border border-border shadow-sm hover:shadow-md transition-all duration-300 group"
        style={{ minHeight: `${cardHeight}px` }}
      >
           <span className="absolute top-0 right-4 px-3 py-1 rounded-lg text-xs font-bold bg-destructive text-primary-foreground uppercase tracking-wide transform -translate-y-1/2 z-20">
          Sponsored Ad
        </span>
        
{ad.imageUrl && (
  <img
    src={ad.imageUrl}
    alt="Sponsored promotion"
    loading="lazy"
    className="absolute inset-0 h-full w-full object-cover rounded-xl transition-transform duration-500"
  />
)}
        
        {/* Same hover overlay as JobCard */}
        <div className="pointer-events-none absolute inset-0 rounded-xl z-10 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
   
      </article>
      
    </Link>
  )
}

export default PaidAdCard