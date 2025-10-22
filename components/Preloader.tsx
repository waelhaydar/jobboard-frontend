'use client'

import React from 'react'

interface PreloaderProps {
  isLoading?: boolean
  size?: 'sm' | 'md' | 'lg'
  text?: string
  overlay?: boolean
  className?: string
}

export default function Preloader({
  isLoading = true,
  size = 'md',
  text = 'Loading...',
  overlay = false,
  className = ''
}: PreloaderProps) {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4'
  }

  const containerClasses = overlay
    ? `fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50 ${className}`
    : `flex flex-col items-center justify-center py-8 ${className}`

  if (!isLoading) return null

  return (
    <div className={containerClasses}>
      <div className="flex flex-col items-center gap-3">
        {/* Spinner */}
        <div className="relative">
          <div 
            className={`
              rounded-full animate-spin
              border-primary/20
              border-t-primary
              ${sizeClasses[size]}
            `}
          ></div>
        </div>

        {/* Loading text */}
        {text && (
          <p className="text-muted-foreground text-sm font-medium">
            {text}
          </p>
        )}
      </div>
    </div>
  )
}