'use client'

import React from 'react'
import { usePathname } from 'next/navigation'
import Header from './Header'
import { UserType } from '../app/constants/menuConfig'

interface DynamicHeaderProps {
  isSignedIn: boolean
  userType: UserType
  employerApproved: boolean | null
  isPending: boolean
}

export default function DynamicHeader({
  isSignedIn,
  userType,
  employerApproved,
  isPending,
}: DynamicHeaderProps) {
  const pathname = usePathname()

  return (
    <Header
      isSignedIn={isSignedIn}
      userType={userType}
      employerApproved={employerApproved}
      isPending={isPending}
    />
  )
}