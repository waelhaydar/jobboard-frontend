'use client'

import React, { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Portal from './Portal'

interface SignInSignUpModalProps {
  isSignedIn: boolean;
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;
  jobId?: string;
  initialUserType?: 'candidate' | 'employer';
  redirectPath?: string | null;
}

const SignInSignUpModal: React.FC<SignInSignUpModalProps> = ({
  isSignedIn,
  isModalOpen,
  setIsModalOpen,
  jobId,
  redirectPath,
}) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isSignIn, setIsSignIn] = useState(true)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const router = useRouter()
  const modalRef = useRef<HTMLDivElement>(null)
  const firstInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isModalOpen) {
      firstInputRef.current?.focus()
      document.body.style.overflow = 'unset'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isModalOpen])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeModal()
      }
    }

    if (isModalOpen) {
      document.addEventListener('keydown', handleKeyDown)
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isModalOpen])

  const closeModal = () => {
    setIsModalOpen(false)
    setError('')
    setEmail('')
    setPassword('')
    setConfirmPassword('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    if (!isSignIn && password !== confirmPassword) {
      setError('Passwords do not match')
      setIsLoading(false)
      return
    }

    try {
      const payload = { email, password }
      let url = ''

      if (isSignIn) {
        url = '/api/auth/login'
      } else {
        url = '/api/auth/register'
      }

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      const data = await res.json()

      if (res.ok) {
        if (isSignIn) {
          closeModal()
          if (redirectPath) {
            router.push(redirectPath)
          } else {
            router.refresh()
          }
        } else {
          const validJobId = typeof jobId === 'string' && jobId.trim() ? jobId.trim() : null
          const redirectPath = validJobId
            ? `/candidate/profile?edit=true&jobId=${encodeURIComponent(validJobId)}`
            : '/candidate/profile?edit=true'
          router.push(redirectPath)
          closeModal()
        }
      } else {
        setError(data.error || 'An error occurred')
      }
    } catch (error) {
      setError('Network error. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  if (!isModalOpen) return null

  return (
    <Portal>
      <div
        className="fixed inset-0 backdrop-grayscale-100 z-[9998] flex items-center justify-center px-4"
        onClick={closeModal}
      >
        <div
          ref={modalRef}
          className="bg-card border border-border w-full max-w-2xl p-6 rounded-xl shadow-md max-h-[90vh] overflow-y-auto scroll-primary relative"
          onClick={(e) => e.stopPropagation()}
        >
        {/* Close Button */}
        <button
          onClick={closeModal}
          aria-label="Close modal"
          className="absolute right-4 top-4 text-muted-foreground hover:text-foreground transition-colors duration-200"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-foreground">{isSignIn ? 'Welcome Back' : 'Create Account'}</h2>
          <p className="text-muted-foreground mt-2">
            {isSignIn ? 'Sign in to your account' : 'Join our community today'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2 text-foreground">Email</label>
            <input
              ref={firstInputRef}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 bg-background border border-input text-foreground placeholder-muted-foreground rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
              placeholder="Enter your email"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-foreground">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 bg-background border border-input text-foreground placeholder-muted-foreground rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
              placeholder="Enter your password"
            />
            {isSignIn && (
              <div className="text-right mt-1">
                <a href="/auth/forgot-password" className="text-sm text-primary hover:text-primary/80 transition-colors duration-200">Forgot Password?</a>
              </div>
            )}
          </div>

          {!isSignIn && (
            <div>
              <label className="block text-sm font-medium mb-2 text-foreground">Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full px-4 py-3 bg-background border border-input text-foreground placeholder-muted-foreground rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                placeholder="Confirm your password"
              />
            </div>
          )}

          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
              <p className="text-destructive text-sm">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-lg btn-primary w-full"
          >
            {isLoading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                {isSignIn ? 'Signing In...' : 'Creating Account...'}
              </div>
            ) : (
              isSignIn ? 'Sign In' : 'Create Account'
            )}
          </button>
        </form>

        {/* Toggle between Sign In/Sign Up */}
        <button
          onClick={() => setIsSignIn(!isSignIn)}
          className="btn btn-md btn-ghost w-full"
        >
          {isSignIn ? "Don't have an account? Sign Up" : 'Already have an account? Sign In'}
        </button>
        </div>
      </div>
  </Portal>
  )
}

export default SignInSignUpModal
