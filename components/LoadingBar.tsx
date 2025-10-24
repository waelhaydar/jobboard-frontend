'use client'

import React, { useEffect, useState } from 'react'

interface LoadingBarProps {
  isLoading: boolean
}

export default function LoadingBar({ isLoading }: LoadingBarProps) {
  const [progress, setProgress] = useState(0)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined
    let timeout: ReturnType<typeof setTimeout> | undefined

    if (isLoading) {
      setIsVisible(true)
      setProgress(5)

      interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) return prev
          const increment = Math.random() * 12 + 3 // 3-15%
          return Math.min(prev + increment, 90)
        })
      }, 250)
    } else {
      setProgress(100)
      timeout = setTimeout(() => {
        setIsVisible(false)
        setProgress(0)
      }, 400)
    }

    return () => {
      if (interval) clearInterval(interval)
      if (timeout) clearTimeout(timeout)
    }
  }, [isLoading])

  if (!isVisible) return null

  return (
    <div className="fixed top-0 left-0 right-0 z-[9999]">
      <div
        className="h-1 bg-primary transition-[width] duration-300 ease-out"
        style={{ width: `${progress}%` }}
      ></div>
    </div>
  )
}
