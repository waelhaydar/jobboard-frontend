'use client'

import { useState, FormEvent } from 'react'
import Portal from '../Portal'
import { Mail } from 'lucide-react'

interface ForgotPasswordModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function ForgotPasswordModal({ isOpen, onClose }: ForgotPasswordModalProps) {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStatus(null)
    setIsSubmitting(true)

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()

      if (res.ok) {
        setStatus({
          type: 'success',
          message: data.message || 'We sent you a password reset link. Check your inbox.',
        })
      } else {
        setStatus({
          type: 'error',
          message: data.error || 'Unable to send reset link. Please try again.',
        })
      }
    } catch (error) {
      setStatus({
        type: 'error',
        message: 'Network error. Please try again.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) return null

  return (
    <Portal>
      <div
        className="fixed inset-0 z-[10000]  backdrop-grayscale-100 flex items-center justify-center px-4"
        onMouseDown={onClose}
      >
        <div
          className="bg-card border border-border w-full max-w-md p-6 rounded-xl shadow-md max-h-[90vh] overflow-y-auto scroll-primary relative"
          onMouseDown={(event) => event.stopPropagation()}
          onWheel={(event) => event.stopPropagation()}
        >
          <button
            onClick={onClose}
            className="absolute right-4 top-4 text-muted-foreground hover:text-foreground transition"
            aria-label="Close password reset dialog"
          >
            ×
          </button>

          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-semibold text-foreground">Reset your password</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Enter the email address you use for PhoenixHired and we&apos;ll send you a reset link.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="form-group">
              <label className="form-label">Email address</label>
              <input
                type="email"
                className="form-input"
                placeholder="you@company.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            {status && (
              <div
                className={`rounded-xl border px-4 py-3 text-sm ${
                  status.type === 'success'
                    ? 'border-primary/30 bg-primary/5 text-primary'
                    : 'border-destructive/30 bg-destructive/5 text-destructive'
                }`}
              >
                {status.message}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-lg btn-primary w-full"
            >
              {isSubmitting ? 'Sending link...' : 'Send reset link'}
            </button>
          </form>

          <p className="text-xs text-muted-foreground text-center mt-4">
            Didn&apos;t get the email? Check your spam folder or{' '}
            <button onClick={handleSubmit as any} className="text-primary underline underline-offset-2">
              try again
            </button>
            .
          </p>
        </div>
      </div>
    </Portal>
  )
}
