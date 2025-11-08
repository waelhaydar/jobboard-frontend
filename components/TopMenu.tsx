'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { Menu, X } from 'lucide-react'
import { useApplicationForm } from './ApplicationFormContext'
import { NavigationItem } from './NavigationItem'
import { MENU_ITEMS, UserType } from '../app/constants/menuConfig'
import { FaPhoenixFramework, FaFire } from 'react-icons/fa'

const NotificationPoller = dynamic(() => import('./NotificationPoller'), { ssr: false })

const PhoenixWordmark = () => (
  <span className="uncialantiquaregular text-2xl tracking-wide font-semibold flex items-baseline gap-1">
    <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Phoenix</span>
    <span className="text-accent-700">Hired</span>
  </span>
)

interface TopMenuProps {
  isSignedIn: boolean
  userType: UserType
  employerApproved: boolean | null
  onOpenModal: (jobId?: string, initialUserType?: 'candidate' | 'employer') => void
  isFixed?: boolean
  isInApplicationForm?: boolean
  isPending?: boolean
  isSolid?: boolean
  phoenixFlames?: number
}

const TopMenu: React.FC<TopMenuProps> = ({
  isSignedIn,
  userType,
  employerApproved,
  onOpenModal,
  isFixed = false,
  isInApplicationForm = false,
  isPending = false,
  isSolid = false,
  phoenixFlames,
}) => {
  const router = useRouter()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const { showAccessDenied } = useApplicationForm()

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])
  const variant: 'default' | 'application' | 'pending' =
    userType === 'candidate' && isInApplicationForm
      ? 'application'
      : userType === 'candidate' && isPending
      ? 'pending'
      : 'default'

  const handleLogout = useCallback(async () => {
    setIsLoggingOut(true)
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      router.push('/')
      router.refresh()
    } catch (error) {
      console.error('Logout failed', error)
    } finally {
      setIsLoggingOut(false)
    }
  }, [router])

  const getNavigationItems = useCallback(() => {
    const items = [...MENU_ITEMS.COMMON]
    
    if (!isSignedIn) return items
    
    // Add profile link based on user type
    if (userType === 'employer' || userType === 'employer_pending') {
      items.push({ href: '/employer/profile', label: 'Profile' })
    } else if (userType === 'candidate') {
      items.push({ href: '/candidate/profile', label: 'Profile' })
    }
    
    // Add role-specific links
    if (userType === 'employer' && employerApproved !== false) {
      items.push(
        { href: '/employer', label: 'Dashboard' },
        { href: '/employer/applications', label: 'Applications' }
      )
    } else if (userType === 'admin') {
      items.push({ href: '/admin', label: 'Admin' })
    }
    
    return items
  }, [isSignedIn, userType, employerApproved])

  // Unified restricted states handled via variant rendering below

  const navigationItems = getNavigationItems()

  const toggleMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(prev => !prev)
  }, [])

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false)
  }, [])

  if (variant !== 'default') {
    return (
      <div className="max-w-7xl mx-auto w-full flex items-center justify-between px-4 sm:px-6 lg:px-8 py-3 md:py-4">
        <div className="inline-flex items-center gap-2 text-2xl font-semibold text-foreground">
          <FaPhoenixFramework className="h-10 w-10 text-primary" aria-hidden="true" />
          <PhoenixWordmark />
        </div>
        <div className="flex items-center gap-4">
        {variant === 'pending' && (
          <span className="text-sm font-medium px-3 py-1.5 rounded-full bg-warning/10 text-warning border border-warning/20">
            Complete Registration Required
          </span>
        )}
        {userType === 'employer' && typeof phoenixFlames === 'number' && (
          <div className="flex items-center gap-1 text-orange-500">
            <FaFire className="h-5 w-5" />
            <span className="font-semibold">{phoenixFlames}</span>
          </div>
        )}
        <NotificationPoller />
        <button onClick={handleLogout} disabled={isLoggingOut} className="btn btn-md btn-destructive w-full">
          {isLoggingOut ? 'Logging out...' : 'Logout'}
        </button>
      </div>
      </div>
    )
  }

  return (
    <>
      <div
        className={`relative max-w-7xl mx-auto w-full top-0 left-0 right-0 transition-all duration-500 flex items-center justify-between px-4 sm:px-6 lg:px-8 py-3 md:py-4 z-50`}
      >
        {/* Navigation Items - Desktop */}
        <div className="hidden md:flex items-center gap-6">
          {navigationItems.map((item) => (
            <NavigationItem
              key={`${item.href}-${item.label}`}
              href={item.href}
              label={item.label}
              isLogo={item.isLogo}
              onAccessDenied={showAccessDenied}
              icon={
                item.isLogo ? (
                  <span className="inline-flex items-center gap-1">
                     <FaPhoenixFramework className="h-10 w-10 text-primary" aria-hidden="true" />
                  </span>
                ) : undefined
              }
            />
          ))}
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden flex items-center gap-4">
          <button
            type="button"
            onClick={toggleMobileMenu}
            className="p-2 rounded-lg hover:bg-muted transition-colors duration-200"
            aria-label="Toggle mobile menu"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* User Actions */}
        <div className="flex items-center gap-4">
        {isSignedIn ? (
          <>
            {userType === 'employer' && typeof phoenixFlames === 'number' && (
              <div className="flex items-center gap-1 text-orange-500">
                <FaFire className="h-5 w-5" />
                <span className="font-semibold">{phoenixFlames}</span>
              </div>
            )}
            <NotificationPoller />
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="btn btn-md btn-destructive w-full"
            >
              {isLoggingOut ? 'Logging out...' : 'Logout'}
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => onOpenModal()}
            className="btn btn-md btn-primary w-full"
          >
            Sign In
          </button>
        )}
      </div>
      </div>

      {/* Mobile Menu Overlay */}
      <div className={`fixed inset-0 z-60 md:hidden transition-opacity duration-300 ${isMobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={closeMobileMenu}
        />

        {/* Menu Panel */}
        <div className={`absolute top-0 left-0 bottom-0 w-80 bg-card/80 border-r border-border shadow-lg transform transition-transform duration-300 ease-in-out mobile-menu-panel ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="flex flex-col h-full">
            {/* Close Button */}
            <div className="flex justify-end p-4">
              <button
                type="button"
                onClick={closeMobileMenu}
                className="p-2 rounded-lg hover:bg-muted transition-colors duration-200"
                aria-label="Close mobile menu"
              >
                <X size={24} />
              </button>
            </div>

            {/* Mobile Navigation Items */}
            <nav className="flex flex-col space-y-4 px-4 pb-6">
              {navigationItems.map((item) => (
                <NavigationItem
                  key={`${item.href}-${item.label}-mobile`}
                  href={item.href}
                  label={item.label}
                  isLogo={item.isLogo}
                  onAccessDenied={() => {
                    showAccessDenied()
                    closeMobileMenu()
                  }}
                  onClick={closeMobileMenu}
                  className="w-full justify-start py-3 px-4 rounded-lg hover:bg-muted transition-colors duration-200"
                  icon={
                    item.isLogo ? (
                      <span className="inline-flex items-center gap-2">
                        <FaPhoenixFramework className="h-8 w-8 text-primary" aria-hidden="true" />
                      </span>
                    ) : undefined
                  }
                />
              ))}
            </nav>

            {/* Mobile User Actions */}
            <div className="mt-auto px-4 pb-6 pt-4 border-t border-border">
              {isSignedIn ? (
                <button
                  type="button"
                  onClick={() => {
                    handleLogout()
                    closeMobileMenu()
                  }}
                  disabled={isLoggingOut}
                  className="w-full btn btn-md btn-destructive"
                >
                  {isLoggingOut ? 'Logging out...' : 'Logout'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onOpenModal()
                    closeMobileMenu()
                  }}
                  className="w-full btn btn-md btn-primary"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default TopMenu
