'use client'

import TopMenu from './TopMenu'
import { useAuthModal } from '../components/AuthModalContext'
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
  isPending = false,
}: HeaderProps) {
  const { openModal } = useAuthModal()
  const { isLoading } = usePreloader()

  let isInApplicationForm = false
  try {
    const ApplicationFormContext = require('./ApplicationFormContext')
    const context = ApplicationFormContext.useApplicationForm()
    isInApplicationForm = context?.isInApplicationForm || false
  } catch (error) {
    isInApplicationForm = false
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card shadow-sm">
      {isLoading && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/20 via-primary to-primary/20">
          <div className="h-full bg-primary animate-pulse"></div>
        </div>
      )}

      <TopMenu
        isSignedIn={isSignedIn}
        userType={userType}
        employerApproved={employerApproved}
        onOpenModal={openModal}
        isFixed={false}
        isInApplicationForm={isInApplicationForm}
        isPending={isPending}
      />
    </header>
  )
}
