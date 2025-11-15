'use client'

import React, { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Portal from './Portal'
import ForgotPasswordModal from './auth/ForgotPasswordModal'
import { useAuthModal } from './AuthModalContext'
import { Lock } from 'lucide-react'

declare global {
  interface Window {
    grecaptcha?: {
      ready: (cb: () => void) => void
      execute: (siteKey: string, options: { action: string }) => Promise<string>
    }
  }
}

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
  const [isVerifying, setIsVerifying] = useState(false)
  const [showVerificationStep, setShowVerificationStep] = useState(false)
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)
  const [verificationCode, setVerificationCode] = useState('')
  const [verificationMessage, setVerificationMessage] = useState('')
  const [isBackdropAnimating, setIsBackdropAnimating] = useState(false)
  const recaptchaSiteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY
  const [recaptchaReady, setRecaptchaReady] = useState(false)
  const [isRequestingCaptcha, setIsRequestingCaptcha] = useState(false)
  const { closeModal: closeAuthModal, openForgotPassword } = useAuthModal()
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
    if (!recaptchaSiteKey) return

    const scriptId = 'google-recaptcha-script'
    const existingScript = document.getElementById(scriptId) as HTMLScriptElement | null

    const handleReady = () => {
      if (!window.grecaptcha) return
      window.grecaptcha.ready(() => setRecaptchaReady(true))
    }

    if (window.grecaptcha) {
      handleReady()
      return
    }

    if (existingScript) {
      existingScript.addEventListener('load', handleReady)
      return () => existingScript.removeEventListener('load', handleReady)
    }

    const script = document.createElement('script')
    script.id = scriptId
    script.src = `https://www.google.com/recaptcha/api.js?render=${recaptchaSiteKey}`
    script.async = true
    script.defer = true
    script.onload = handleReady
    script.onerror = () => setError('Failed to load verification challenge. Please refresh and try again.')
    document.body.appendChild(script)

    return () => {
      script.onload = null
    }
  }, [recaptchaSiteKey])

  useEffect(() => {
    if (isSignIn) {
      setShowVerificationStep(false)
      setPendingEmail(null)
      setVerificationCode('')
      setVerificationMessage('')
    }
  }, [isSignIn])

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
    // Close modal immediately
    setIsModalOpen(false)
    setError('')
    setEmail('')
    setPassword('')
    setConfirmPassword('')
    setShowVerificationStep(false)
    setPendingEmail(null)
    setVerificationCode('')
    setVerificationMessage('')
    
    // Start backdrop animation
    setIsBackdropAnimating(true)
    setTimeout(() => {
      setIsBackdropAnimating(false)
    }, 2000)
  }

  const handleSuccessfulAction = () => {
    // Close modal immediately
    setIsModalOpen(false)
    setError('')
    setEmail('')
    setPassword('')
    setConfirmPassword('')
    setShowVerificationStep(false)
    setPendingEmail(null)
    setVerificationCode('')
    setVerificationMessage('')
    
    // Start backdrop animation
    setIsBackdropAnimating(true)
    
    // Do redirects after a short delay
    setTimeout(() => {
      setIsBackdropAnimating(false)
    }, 2000)
  }

  const requestRecaptchaToken = async () => {
    if (!recaptchaSiteKey) return null
    if (!window.grecaptcha) {
      setError('Verification challenge is still loading. Please try again.')
      return null
    }
    try {
      setIsRequestingCaptcha(true)
      const token = await window.grecaptcha.execute(recaptchaSiteKey, {
        action: isSignIn ? 'login' : 'register',
      })
      return token
    } catch (captchaError) {
      console.error('reCAPTCHA execute error', captchaError)
      setError('Unable to complete the verification challenge. Please try again.')
      return null
    } finally {
      setIsRequestingCaptcha(false)
    }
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
      let captchaToken: string | null = null
      if (recaptchaSiteKey) {
        if (!recaptchaReady) {
          setError('Verification challenge is still initializing. Please wait a moment.')
          setIsLoading(false)
          return
        }
        captchaToken = await requestRecaptchaToken()
        if (!captchaToken) {
          setIsLoading(false)
          return
        }
      }

      const payload = { email, password, captchaToken }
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
          handleSuccessfulAction()
          const employerRedirect =
            data?.userType === 'employer'
              ? '/employer'
              : data?.userType === 'employer_pending'
                ? '/employer/profile?complete=true'
                : null
          if (redirectPath) {
            setTimeout(() => router.push(redirectPath), 100)
          } else if (employerRedirect) {
            setTimeout(() => router.push(employerRedirect), 100)
          } else {
            setTimeout(() => router.refresh(), 100)
          }
        } else {
          const normalizedEmail = email.trim().toLowerCase()
          setShowVerificationStep(true)
          setPendingEmail(normalizedEmail)
          setVerificationMessage(data.message || 'We sent a verification code to your email.')
          setVerificationCode('')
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

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pendingEmail) {
      setError('Please submit your email first.')
      return
    }
    if (!verificationCode.trim()) {
      setError('Enter the verification code from your email.')
      return
    }
    setError('')
    setIsVerifying(true)
    try {
      const res = await fetch('/api/auth/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: pendingEmail, code: verificationCode.trim() }),
      })
      const data = await res.json()
      if (res.ok) {
        setVerificationMessage(data.message || 'Email verified successfully.')
        handleSuccessfulAction()
        const validJobId = typeof jobId === 'string' && jobId.trim() ? jobId.trim() : null
        const nextPath = validJobId
          ? `/candidate/profile?edit=true&jobId=${encodeURIComponent(validJobId)}`
          : '/candidate/profile?edit=true'
        setTimeout(() => router.push(nextPath), 100)
      } else {
        setError(data.error || 'Invalid verification code.')
      }
    } catch (error) {
      setError('Unable to verify code right now. Please try again.')
    } finally {
      setIsVerifying(false)
    }
  }

  if (!isModalOpen && !isBackdropAnimating) return null

  return (
    <Portal>
      <div
        className={`fixed inset-0 backdrop-grayscale-100 z-[9998] flex items-center justify-center px-4 ${
          isBackdropAnimating ? 'backdrop-animate-out' : 'backdrop-animate-in'
        }`}
        onMouseDown={closeModal}
      >
        {isModalOpen && (
          <div
            ref={modalRef}
            className="bg-card border border-border w-full max-w-md p-6 rounded-xl shadow-md max-h-[90vh] overflow-y-auto scroll-primary relative"
            onMouseDown={(e) => e.stopPropagation()}
            onWheel={(e) => e.stopPropagation()}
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
                <Lock className="w-8 h-8 text-white" />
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
                    <button
                      type="button"
                      onClick={() => {
                        closeAuthModal()
                        openForgotPassword()
                      }}
                      className="text-sm text-primary hover:text-primary/80 transition-colors duration-200 underline underline-offset-2"
                    >
                      Forgot Password?
                    </button>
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

              {recaptchaSiteKey && (
                <p className="text-xs text-muted-foreground text-center">
                  This site is protected by reCAPTCHA and the Google{' '}
                  <a href="https://policies.google.com/privacy" className="underline" target="_blank" rel="noreferrer">
                    Privacy Policy
                  </a>{' '}
                  and{' '}
                  <a href="https://policies.google.com/terms" className="underline" target="_blank" rel="noreferrer">
                    Terms of Service
                  </a>{' '}
                  apply.
                </p>
              )}

              <button
                type="submit"
                disabled={isLoading || isRequestingCaptcha}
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
              className="text-sm text-primary hover:text-primary/80 transition-colors duration-200 underline underline-offset-2 w-full text-center"
            >
              {isSignIn ? "Don't have an account? Sign Up" : 'Already have an account? Sign In'}
            </button>

            {!isSignIn && showVerificationStep && pendingEmail && (
              <div className="mt-6 space-y-3 rounded-lg border border-primary/30 bg-primary/5 p-4">
                <p className="text-sm text-foreground">
                  We sent a verification code to <strong>{pendingEmail}</strong>. Enter it below to continue.
                </p>
                {verificationMessage && (
                  <p className="text-xs text-muted-foreground">{verificationMessage}</p>
                )}
                <input
                  type="text"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  placeholder="Enter verification code"
                  className="w-full px-4 py-2 rounded-lg border border-input bg-background text-foreground"
                />
                <button
                  onClick={handleVerifyCode}
                  disabled={isVerifying || verificationCode.trim().length < 4}
                  className="btn btn-primary w-full"
                >
                  {isVerifying ? 'Verifying...' : 'Verify Email'}
                </button>
                <p className="text-xs text-muted-foreground">
                  Need a new code? Submit the registration form again to resend.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </Portal>
  )
}

export default SignInSignUpModal
