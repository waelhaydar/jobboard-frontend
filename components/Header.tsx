// components/Header.tsx
'use client'

import React from 'react'
import TopMenu from './TopMenu'
import { useAuthModal } from '../components/AuthModalContext'
import CryptoMarketWidget from './CryptoMarketWidget'
import Breadcrumbs from './Breadcrumbs'
import { usePathname } from 'next/navigation'
import { UserType } from '../app/constants/menuConfig'
import { usePreloader } from './PreloaderContext'
import { useEffect, useState } from 'react'

interface HeaderProps {
  isSignedIn: boolean
  userType: UserType
  employerApproved: boolean | null
  isPending?: boolean
  applicationTitle?: string
  candidateName?: string
}

export default function Header({ isSignedIn, userType, employerApproved, isPending = false, applicationTitle, candidateName }: HeaderProps) {
  const { openModal } = useAuthModal()
  const pathname = usePathname()
  const { isLoading } = usePreloader()
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) { // Adjust this value as needed
        setIsScrolled(true)
      } else {
        setIsScrolled(false)
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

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

  // For application detail pages, the data will be passed from the page component
  // We can't fetch it here because this is a header component used across the app

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-card/95 backdrop-blur-md border-b border-border shadow-sm' : 'bg-transparent'}`}>
      {/* Loading Bar */}
      {isLoading && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/20 via-primary to-primary/20">
          <div className="h-full bg-primary animate-pulse"></div>
        </div>
      )}
      {isScrolled && (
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
      )}
    </header>
  )
}