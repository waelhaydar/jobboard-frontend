'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import TopMenu from './TopMenu'
import { useAuthModal } from '../components/AuthModalContext'
import { UserType } from '../app/constants/menuConfig'


interface HeaderProps {
  isSignedIn: boolean
  userType: UserType
  employerApproved: boolean | null
  isPending?: boolean
  phoenixFlames?: number
}

export default function Header({
  isSignedIn,
  userType,
  employerApproved,
  isPending = false,
  phoenixFlames,
}: HeaderProps) {
  const { openModal } = useAuthModal()
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const isHome = pathname === '/'
  const [mounted, setMounted] = useState(false)

  let isInApplicationForm = false
  try {
    const ApplicationFormContext = require('./ApplicationFormContext')
    const context = ApplicationFormContext.useApplicationForm()
    isInApplicationForm = context?.isInApplicationForm || false
  } catch (error) {
    isInApplicationForm = false
  }

  useEffect(() => {
    setMounted(true)
    const handleScroll = () => {
      if (!isHome) return
      setScrolled(window.scrollY > 10)
    }
    if (isHome) {
      handleScroll()
      window.addEventListener('scroll', handleScroll, { passive: true })
      return () => window.removeEventListener('scroll', handleScroll)
    } else {
      setScrolled(true)
    }
  }, [isHome, pathname])

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-500 ${
        mounted && scrolled && isHome
          ? 'bg-card border-b border-border shadow-sm'
          : mounted && isHome
          ? 'bg-transparent border-b border-transparent'
          : 'bg-white border-b border-border/60'
      }`}
    >
      {/* Removed isLoading check as it's no longer relevant */}

      <TopMenu
          isSignedIn={isSignedIn}
          userType={userType}
          employerApproved={employerApproved}
          onOpenModal={openModal}
          isFixed={false}
          isInApplicationForm={isInApplicationForm}
          isPending={isPending}
          isSolid={isHome ? scrolled : true}
          phoenixFlames={phoenixFlames}
        />
    </header>
  )
}
