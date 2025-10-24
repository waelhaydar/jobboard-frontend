'use client'

import React, { useState, useEffect } from 'react'
import TopMenu from './TopMenu'
import { useAuthModal } from '../components/AuthModalContext'
import { usePathname } from 'next/navigation'
import { UserType } from '../app/constants/menuConfig'
import { usePreloader } from './PreloaderContext'

interface HeaderProps {
  isSignedIn: boolean
  userType: UserType
  employerApproved: boolean | null
  isPending?: boolean
}

export default function Header({ 
  isSignedIn, 
  userType, 
  employerApproved, 
  isPending = false
}: HeaderProps) {
  const { openModal } = useAuthModal()
  const pathname = usePathname()
  const { isLoading } = usePreloader()
  const [isScrolled, setIsScrolled] = useState(false)
  const isHomePage = pathname === '/'

  // Handle body class for home page
  useEffect(() => {
    if (isHomePage) {
      document.body.classList.add('home-page')
    } else {
      document.body.classList.remove('home-page')
    }
    
    return () => {
      document.body.classList.remove('home-page')
    }
  }, [isHomePage])

  // Handle scroll behavior
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true)
      } else {
        setIsScrolled(false)
      }
    }

    if (isHomePage) {
      window.addEventListener('scroll', handleScroll)
      // Initially hide header on home page
      setIsScrolled(false)
    } else {
      // Always show on non-home pages
      setIsScrolled(true)
    }

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [isHomePage])
  let isInApplicationForm = false
  try {
    const ApplicationFormContext = require('./ApplicationFormContext')
    const context = ApplicationFormContext.useApplicationForm()
    isInApplicationForm = context?.isInApplicationForm || false
  } catch (error) {
    isInApplicationForm = false
  }

  const shouldShowHeader = !isHomePage || (isHomePage && isScrolled)

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isHomePage && !isScrolled
          ? 'bg-transparent border-transparent'
          : 'bg-card/95 backdrop-blur-md border-b border-border shadow-sm'
      } ${shouldShowHeader ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      aria-hidden={shouldShowHeader ? undefined : true}
    >
      {isLoading && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/20 via-primary to-primary/20">
          <div className="h-full bg-primary animate-pulse"></div>
        </div>
      )}
      
      <div className="max-w-7xl mx-auto">
        <TopMenu
          isSignedIn={isSignedIn}
          userType={userType}
          employerApproved={employerApproved}
          onOpenModal={openModal}
          isFixed={false}
          isInApplicationForm={isInApplicationForm}
          isPending={isPending}
        />
      </div>
    </header>
  )
}
