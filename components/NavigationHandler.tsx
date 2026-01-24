'use client'

import { useEffect, useRef } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { usePreloader } from './PreloaderContext'

export default function NavigationHandler() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { showPreloader, hidePreloader } = usePreloader()
  const isInitialLoad = useRef(true)

  useEffect(() => {
    // Skip preloader on initial page load
    if (isInitialLoad.current) {
      isInitialLoad.current = false
      return
    }

    // Show preloader on route change
    showPreloader('Loading page...')
    
    // Hide preloader after a short delay
    const timer = setTimeout(() => {
      hidePreloader()
    }, 300)

    return () => clearTimeout(timer)
  }, [pathname, searchParams, showPreloader, hidePreloader])

  return null
}