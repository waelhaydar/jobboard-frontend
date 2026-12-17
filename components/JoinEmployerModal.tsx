'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Portal from './Portal'
import { useRecaptchaSiteKey } from '../lib/useRecaptchaSiteKey'
import { Building } from 'lucide-react'

interface JoinEmployerModalProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export default function JoinEmployerModal({ isOpen, setIsOpen }: JoinEmployerModalProps) {
  const [companyName, setCompanyName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [showVerificationStep, setShowVerificationStep] = useState(false)
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)
  const [verificationCode, setVerificationCode] = useState('')
  const [verificationMessage, setVerificationMessage] = useState('')
  const [isVerifying, setIsVerifying] = useState(false)
  const [recaptchaReady, setRecaptchaReady] = useState(false)
  const [isRequestingCaptcha, setIsRequestingCaptcha] = useState(false)
  const { recaptchaSiteKey, isRecaptchaConfigLoading } = useRecaptchaSiteKey()
  const firstInputRef = useRef<HTMLInputElement>(null)
  const modalRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  const closeModal = () => {
    setIsOpen(false)
    setError('')
    setSuccess('')
    setCompanyName('')
    setEmail('')
    setPassword('')
    setShowVerificationStep(false)
    setPendingEmail(null)
    setVerificationCode('')
    setVerificationMessage('')
  }

  useEffect(() => {
    if (isOpen) {
      firstInputRef.current?.focus()
    }
  }, [isOpen])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeModal()
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown)
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  useEffect(() => {
    if (!recaptchaSiteKey) return

    const scriptId = 'google-recaptcha-enterprise-script'
    const existingScript = document.getElementById(scriptId) as HTMLScriptElement | null

    const handleReady = () => {
      const recaptcha = window.grecaptcha?.enterprise
      if (!recaptcha) return
      recaptcha.ready(() => setRecaptchaReady(true))
    }

    if (window.grecaptcha?.enterprise) {
      handleReady()
      return
    }

    if (existingScript) {
      existingScript.addEventListener('load', handleReady)
      return () => existingScript.removeEventListener('load', handleReady)
    }

    const script = document.createElement('script')
    script.id = scriptId
    script.src = `https://www.google.com/recaptcha/enterprise.js?render=${recaptchaSiteKey}`
    script.async = true
    script.defer = true
    script.onload = handleReady
    script.onerror = () => setError('Failed to load reCAPTCHA. Please refresh and try again.')
    document.body.appendChild(script)

    return () => {
      script.onload = null
    }
  }, [recaptchaSiteKey])

  const requestRecaptchaToken = async () => {
    const recaptcha = window.grecaptcha?.enterprise
    if (!recaptchaSiteKey || !recaptcha) {
      setError('reCAPTCHA is not available. Please refresh and try again.')
      return null
    }

    try {
      setIsRequestingCaptcha(true)
      return await new Promise<string | null>((resolve) => {
        recaptcha.ready(() => {
          recaptcha
            .execute(recaptchaSiteKey, { action: 'employer_register' })
            .then((token: string) => resolve(token))
            .catch((captchaError: unknown) => {
              console.error('reCAPTCHA execution error', captchaError)
              setError('Unable to verify reCAPTCHA. Please try again.')
              resolve(null)
            })
        })
      })
    } finally {
      setIsRequestingCaptcha(false)
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    
    try {
      if (isRecaptchaConfigLoading) {
        setError('Verification challenge is still loading. Please wait a moment.')
        setLoading(false)
        return
      }
      if (!recaptchaSiteKey) {
        setError('reCAPTCHA is not configured. Please try again later.')
        setLoading(false)
        return
      }
      if (!recaptchaReady) {
        setError('Verification challenge is still loading. Please wait a moment.')
        setLoading(false)
        return
      }

      const captchaToken = await requestRecaptchaToken()
      if (!captchaToken) {
        setLoading(false)
        return
      }

      const res = await fetch('/api/employer/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyName, email, password, captchaToken })
      })
      const data = await res.json()
      
      if (res.ok) {
        if (data.requiresVerification) {
          setSuccess(data.message || 'Registration successful! Check your email for a verification code.')
          setShowVerificationStep(true)
          setPendingEmail(email)
          setVerificationMessage(data.message || 'We sent a verification code to your email.')
          setVerificationCode('')
        } else {
          setSuccess('Registration successful! Let’s complete your company profile next.')
          closeModal()
          router.push('/employer/profile?complete=true')
        }
      } else {
        setError(data.error || 'Registration failed')
      }
    } catch (err) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Portal isOpen={isOpen} onClose={closeModal}>
      <div
        ref={modalRef}
        className="bg-card border border-border w-full max-w-md p-6 rounded-xl shadow-md max-h-[90vh] overflow-y-auto scroll-primary relative"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* Your modal content - same as before */}
        <button
          onClick={closeModal}
          className="absolute right-4 top-4 text-muted-foreground hover:text-foreground transition-colors duration-200"
          aria-label="Close modal"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <Building className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-foreground">Join as Employer</h2>
          <p className="text-muted-foreground mt-2">Start hiring talented candidates today</p>
        </div>

        {/* Form */}
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2 text-foreground">Company Name</label>
            <input
              ref={firstInputRef}
              value={companyName}
              onChange={e => setCompanyName(e.target.value)}
              required
              className="w-full px-4 py-3 bg-background border border-input text-foreground placeholder-muted-foreground rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
              placeholder="Enter your company name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-foreground">Email</label>
            <input
              value={email}
              onChange={e => setEmail(e.target.value)}
              type="email"
              required
              className="w-full px-4 py-3 bg-background border border-input text-foreground placeholder-muted-foreground rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
              placeholder="Enter your email"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-foreground">Password</label>
            <input
              value={password}
              onChange={e => setPassword(e.target.value)}
              type="password"
              required
              className="w-full px-4 py-3 bg-background border border-input text-foreground placeholder-muted-foreground rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
              placeholder="Create a password"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
              <p className="text-destructive text-sm">{error}</p>
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="p-3 bg-primary/10 border border-primary/20 rounded-lg">
              <p className="text-primary text-sm">{success}</p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="btn btn-lg btn-primary w-full"
          >
            {loading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Registering...
              </div>
            ) : (
              'Register as Employer'
            )}
          </button>
        </form>

        {/* Toggle between Sign In/Sign Up */}
        <div className="mt-4 text-center">
          <button
            onClick={() => {
              // Add logic to switch to sign in or close modal
            }}
            className="text-sm text-primary hover:text-primary/80 transition-colors duration-200 underline underline-offset-2"
          >
            Already have an account? Sign In
          </button>
        </div>

        {showVerificationStep && pendingEmail && (
          <div className="mt-6 space-y-3 rounded-lg border border-primary/30 bg-primary/5 p-4">
            <p className="text-sm text-foreground">
              We sent a verification code to <strong>{pendingEmail}</strong>. Enter it below to complete registration.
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
              onClick={async (e) => {
                e.preventDefault()
                if (!pendingEmail || !verificationCode.trim()) {
                  setError('Enter the verification code from your email.')
                  return
                }
                setError('')
                setIsVerifying(true)
                try {
                  const res = await fetch('/api/auth/verify-employer', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: pendingEmail, code: verificationCode.trim() }),
                  })
                  const data = await res.json()
                  if (res.ok) {
                    setSuccess('Registration complete! Redirecting to your employer dashboard...')
                    closeModal()
                    router.push('/employer')
                  } else {
                    setError(data.error || 'Invalid verification code.')
                  }
                } catch (error) {
                  setError('Unable to verify code. Please try again.')
                } finally {
                  setIsVerifying(false)
                }
              }}
              disabled={isVerifying || verificationCode.trim().length < 4}
              className="btn btn-primary w-full"
            >
              {isVerifying ? 'Verifying...' : 'Complete Registration'}
            </button>
          </div>
        )}
      </div>
    </Portal>
  )
}