'use client'

import React, { useCallback, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useApplicationForm } from './ApplicationFormContext'

interface LinkGuardProps {
  href: string
  children: React.ReactNode
  className?: string
  onAccessDenied?: () => void
  disabledClassName?: string
  onClick?: () => void
}

export default function LinkGuard({
  href,
  children,
  className = '',
  onAccessDenied,
  disabledClassName = 'opacity-50 cursor-not-allowed pointer-events-none',
  onClick
}: LinkGuardProps) {
  const { isInApplicationForm } = useApplicationForm()
  const pathname = usePathname()

  const handleClick = useCallback((e: React.MouseEvent) => {
    if (isInApplicationForm) {
      e.preventDefault()
      e.stopPropagation()

      if (onAccessDenied) {
        onAccessDenied()
      } else {
        alert('You are currently filling out an application form. Please complete or cancel your application before accessing other pages.')
      }
      return false
    }
    if (onClick) {
      onClick()
    }
    // Removed old preloader show/hide logic
    return true
  }, [isInApplicationForm, onAccessDenied, onClick])

  useEffect(() => {
    // Removed old preloader hide logic
  }, [pathname])

  // Check if this is a relative link (internal navigation)
  const isRelativeLink = href.startsWith('/') || href.startsWith('#')

  // If in application form and it's not a relative link, disable it
  if (isInApplicationForm && !isRelativeLink) {
    return (
      <span className={`${className} ${disabledClassName}`}>
        {children}
      </span>
    )
  }

  return (
    <Link href={href} className={className} onClick={handleClick}>
      {children}
    </Link>
  )
}
