'use client'

import React, { useState, useEffect } from 'react'
import TopMenu from './TopMenu'
import { useAuthModal } from '../components/AuthModalContext'
import Breadcrumbs from './Breadcrumbs'
import { usePathname } from 'next/navigation'
import { UserType } from '../app/constants/menuConfig'
import { usePreloader } from './PreloaderContext'

interface HeaderProps {
  isSignedIn: boolean
  userType: UserType
  employerApproved: boolean | null
  isPending?: boolean
  applicationTitle?: string
  candidateName?: string
}

export default function Header({ 
  isSignedIn, 
  userType, 
  employerApproved, 
  isPending = false, 
  applicationTitle, 
  candidateName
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
  let jobSlug: string | null = null
  try {
    const ApplicationFormContext = require('./ApplicationFormContext')
    const context = ApplicationFormContext.useApplicationForm()
    isInApplicationForm = context?.isInApplicationForm || false
    jobSlug = context?.jobSlug || null
  } catch (error) {
    isInApplicationForm = false
    jobSlug = null
  }

  const shouldShowHeader = !isHomePage || (isHomePage && isScrolled)

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-card/95 backdrop-blur-md border-b border-border shadow-sm ${
      shouldShowHeader ? 'translate-y-0' : '-translate-y-full'
    }`}>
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
        
        {pathname.startsWith('/employer/applications') && (
          <Breadcrumbs
            pathname={pathname}
            jobSlug={jobSlug}
            applicationTitle={applicationTitle}
            candidateName={candidateName}
          />
        )}
      </div>
    </header>
  )
}