'use client'
import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Building, Mail, Lock, ArrowRight, CheckCircle, AlertCircle } from 'lucide-react'

export default function Join() {
  const [companyName, setCompanyName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [employerType, setEmployerType] = useState<'COMPANY' | 'AGENCY'>('COMPANY')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [showVerificationStep, setShowVerificationStep] = useState(false)
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)
  const [verificationCode, setVerificationCode] = useState('')
  const [verificationMessage, setVerificationMessage] = useState('')
  const [isVerifying, setIsVerifying] = useState(false)

  const accountTypeOptions = [
    {
      value: 'COMPANY' as const,
      title: 'Company',
      description: 'You are recruiting for your own organization.',
    },
    {
      value: 'AGENCY' as const,
      title: 'Recruitment Agency',
      description: 'You recruit on behalf of client companies.',
    },
  ]

  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const status = searchParams.get('status')
    if (!status) {
      setSuccess('')
      setError('')
      return
    }

    const fetchStatus = async () => {
      try {
        const res = await fetch('/api/employer/status', { cache: 'no-store' })
        if (!res.ok) {
          if (status === 'rejected') {
            setError('Your application was rejected. Please review your profile and resubmit.')
            setSuccess('')
          } else {
            setSuccess('Your account is pending admin approval. You will receive an email when it is reviewed.')
            setError('')
          }
          return
        }

        const data = await res.json()
        const approvalStatus = (data.approvalStatus as string | undefined)?.toLowerCase()
        if (approvalStatus === 'rejected') {
          const reason = data.rejectionReason as string | null
          setError(
            reason
              ? `Your application was rejected: ${reason}`
              : 'Your application was rejected. Please review your profile and resubmit.',
          )
          setSuccess('')
        } else {
          setSuccess('Your account is pending admin approval. You will receive an email when it is reviewed.')
          setError('')
        }
      } catch (err) {
        console.error('Failed to load employer approval status', err)
        setError('Unable to load approval status. Please try again later.')
        setSuccess('')
      }
    }

    fetchStatus()
  }, [searchParams])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setShowVerificationStep(false)
    setPendingEmail(null)
    setVerificationCode('')
    setLoading(true)
    try {
      const res = await fetch('/api/employer/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyName, email, password, employerType })
      })
      const data = await res.json()
      if (res.ok) {
        const normalizedEmail = email.trim().toLowerCase()
        setSuccess('Registration received. We emailed you a verification code.')
        setVerificationMessage(data.message || 'Enter the code to continue.')
        setShowVerificationStep(true)
        setPendingEmail(normalizedEmail)
        setVerificationCode('')
      } else {
        setError(data.error || 'Registration failed. Please try again.')
      }
    } catch (err) {
      setError('Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleVerifyCode() {
    if (!pendingEmail) {
      setError('Submit your registration details first.')
      return
    }
    if (!verificationCode.trim()) {
      setError('Enter the verification code from your email.')
      return
    }

    setError('')
    setIsVerifying(true)
    try {
      const res = await fetch('/api/employer/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: pendingEmail, code: verificationCode.trim() }),
      })
      const data = await res.json()
      if (res.ok) {
        setSuccess(data.message || 'Email verified successfully. Redirecting...')
        setError('')
        setTimeout(() => {
          router.push('/employer/profile?complete=true')
        }, 800)
      } else {
        setError(data.error || 'Unable to verify the code. Please try again.')
      }
    } catch {
      setError('Unable to verify the code right now. Please try again.')
    } finally {
      setIsVerifying(false)
    }
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="card p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Building className="w-8 h-8 text-white" />
          </div>
          <h2 className="heading-lg text-foreground mb-2">Join as Employer</h2>
          <p className="text-muted-foreground">
            Create your employer account to start posting jobs
          </p>
        </div>

        <form onSubmit={submit} className="space-y-6">
          {/* Company Name Field */}
          <div className="space-y-2">
            <label htmlFor="companyName" className="block text-sm font-medium text-foreground">
              Company Name *
            </label>
            <div className="relative">
              <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <input
                id="companyName"
                type="text"
                value={companyName}
                onChange={e => setCompanyName(e.target.value)}
                required
                className="input pl-10"
                placeholder="Enter your company name"
                disabled={loading}
              />
            </div>
          </div>

          {/* Email Field */}
          <div className="space-y-2">
            <label htmlFor="email" className="block text-sm font-medium text-foreground">
              Email Address *
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="input pl-10"
                placeholder="your@company.com"
                disabled={loading}
              />
            </div>
          </div>

          {/* Employer Type Field */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-foreground">
              Account Type *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {accountTypeOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setEmployerType(option.value)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    employerType === option.value
                      ? 'border-primary bg-primary/10 text-foreground shadow-sm'
                      : 'border-border text-muted-foreground hover:border-primary/40'
                  }`}
                  disabled={loading}
                >
                  <p className="font-semibold text-foreground">{option.title}</p>
                  <p className="text-xs mt-1">{option.description}</p>
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Agencies can highlight the company they recruit for on each job post.
            </p>
          </div>

          {/* Password Field */}
          <div className="space-y-2">
            <label htmlFor="password" className="block text-sm font-medium text-foreground">
              Password *
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <input
                id="password"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="input pl-10"
                placeholder="Create a secure password"
                disabled={loading}
                minLength={6}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Password must be at least 6 characters long
            </p>
          </div>

          {/* Status Messages */}
          {error && (
            <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 p-4 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
              <p className="text-sm text-green-700">{success}</p>
            </div>
          )}

          {showVerificationStep && pendingEmail && (
            <div className="space-y-3 rounded-lg border border-primary/30 bg-primary/5 p-4">
              <p className="text-sm text-foreground">
                We sent a verification code to <strong>{pendingEmail}</strong>.
              </p>
              {verificationMessage && (
                <p className="text-xs text-muted-foreground">{verificationMessage}</p>
              )}
              <input
                type="text"
                value={verificationCode}
                onChange={e => setVerificationCode(e.target.value)}
                placeholder="Enter verification code"
                className="input"
              />
              <button
                type="button"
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

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary btn-lg w-full flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                Creating Account...
              </>
            ) : (
              <>
                Create Employer Account
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {/* Footer Note */}
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Your account will be reviewed and approved by an administrator before you can post jobs.
            </p>
          </div>
        </form>

        {/* Additional Info */}
        <div className="mt-8 pt-6 border-t border-border">
          <h3 className="text-sm font-semibold text-foreground mb-3">What's next?</h3>
          <div className="space-y-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full"></div>
              <span>Submit your registration</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full"></div>
              <span>Wait for admin approval (usually within 24 hours)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full"></div>
              <span>Start posting jobs and hiring talent</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
