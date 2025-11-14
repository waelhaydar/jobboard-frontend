'use client'

import React, { ReactNode, useEffect } from 'react'
import Lenis from 'lenis'
import { Toaster } from 'sonner'
import { AuthModalProvider } from './AuthModalContext'

interface ClientWrapperProps {
  children: ReactNode
  isSignedIn: boolean
}

export default function ClientWrapper({ children, isSignedIn }: ClientWrapperProps) {
  useEffect(() => {
    const lenis = new Lenis({
      smoothWheel: true,
      lerp: 0.08,
      wheelMultiplier: 0.8,
    })

    let rafId: number
    const raf = (time: number) => {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }

    rafId = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
    }
  }, [])

  return (
    <AuthModalProvider isSignedIn={isSignedIn}>
      {children}
      <Toaster position="top-right" richColors />
    </AuthModalProvider>
  )
}
