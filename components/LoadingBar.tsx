'use client'

import React, { useEffect, useState } from 'react'

interface LoadingBarProps {
  isLoading: boolean
}

export default function LoadingBar({ isLoading }: LoadingBarProps) {
  const [width, setWidth] = useState(0)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    let timer: NodeJS.Timeout
    if (isLoading) {
      setIsVisible(true)
      setWidth(0)
      // Start animation after a short delay to ensure it's visible
      timer = setTimeout(() => {
        setWidth(80) // Animate to 80% quickly
      }, 100)
    } else {
      // If not loading, complete the bar and then hide it
      setWidth(100)
      timer = setTimeout(() => {
        setIsVisible(false)
        setWidth(0)
      }, 300) // Complete animation duration
    }

    return () => clearTimeout(timer)
  }, [isLoading])

  if (!isVisible) return null

  return (
    <div className="fixed top-0 left-0 right-0 z-[9999]">
      <div
        className="h-1 bg-primary transition-all duration-300 ease-out"
        style={{ width: `${width}%` }}
      ></div>
    </div>
  )
}