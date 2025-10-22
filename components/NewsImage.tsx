'use client'

import Image from 'next/image'
import { useState } from 'react'

interface NewsImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
  priority?: boolean;
}

export default function NewsImage({ 
  src, 
  alt, 
  className = '', 
  fallbackIcon = '📰',
  priority = false 
}: NewsImageProps) {
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(true)

  if (error) {
    return (
      <div className={`bg-muted flex items-center justify-center ${className}`}>
        <span className="text-muted-foreground text-2xl">{fallbackIcon}</span>
      </div>
    )
  }

  return (
    <div className={`relative ${className}`}>
      <Image
        src={src}
        alt={alt}
        className="object-cover"
        fill
        priority={priority}
        onLoad={() => setLoading(false)}
        onError={() => setError(true)}
      />
      {loading && (
        <div className="absolute inset-0 bg-muted animate-pulse flex items-center justify-center">
          <span className="text-muted-foreground text-lg">Loading...</span>
        </div>
      )}
    </div>
  )
}