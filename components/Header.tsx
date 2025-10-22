// components/Header.tsx
'use client'

import React from 'react'
import TopMenu from './TopMenu'
import { useAuthModal } from '../components/AuthModalContext'
import CryptoMarketWidget from './CryptoMarketWidget'
import Breadcrumbs from './Breadcrumbs'
import { usePathname } from 'next/navigation'
import { UserType } from '../app/constants/menuConfig'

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
    <header className="bg-card/95 backdrop-blur-md border-b border-border sticky top-0 z-50 shadow-sm">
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