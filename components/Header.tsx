'use client'

import TopMenu from './TopMenu'
import { useAuthModal } from '../components/AuthModalContext'
import { UserType } from '../app/constants/menuConfig'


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
      {/* Removed isLoading check as it's no longer relevant */}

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
