'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

interface HeaderHeightContextType {
  headerHeight: number
}

const HeaderHeightContext = createContext<HeaderHeightContextType>({
  headerHeight: 80, // Default fallback height
})

export const useHeaderHeight = () => useContext(HeaderHeightContext)

export default function HeaderHeightProvider({ 
  children 
}: { 
  children: React.ReactNode 
}) {
  const pathname = usePathname()
  const [headerHeight, setHeaderHeight] = useState(80)
  const isHomePage = pathname === '/'

  useEffect(() => {
    const updateHeaderHeight = () => {
      const header = document.querySelector('header')
      if (header) {
        const height = header.offsetHeight
        setHeaderHeight(height)
        
        // Update CSS variable
        document.documentElement.style.setProperty('--header-height', `${height}px`)
      }
    }

    // Initial measurement
    updateHeaderHeight()

    // Update on resize
    window.addEventListener('resize', updateHeaderHeight)
    
    // Update when route changes
    const timer = setTimeout(updateHeaderHeight, 100)

    return () => {
      window.removeEventListener('resize', updateHeaderHeight)
      clearTimeout(timer)
    }
  }, [pathname])

  // Apply dynamic padding to main content
  useEffect(() => {
    const mainContent = document.getElementById('main-content')
    if (mainContent) {
      if (isHomePage) {
        // On home page, no padding needed as header appears on scroll
        mainContent.style.paddingTop = '0'
      } else {
        // On other pages, add padding equal to header height
        mainContent.style.paddingTop = `${headerHeight}px`
      }
    }
  }, [headerHeight, isHomePage])

  return (
    <HeaderHeightContext.Provider value={{ headerHeight }}>
      {children}
    </HeaderHeightContext.Provider>
  )
}