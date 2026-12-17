'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useApplicationForm } from '../../../components/ApplicationFormContext'
import { useRecaptchaSiteKey } from '../../../lib/useRecaptchaSiteKey'

const RECAPTCHA_SCRIPT_ID = 'google-recaptcha-script'

declare global {
  interface Window {
    grecaptcha?: {
      ready: (cb: () => void) => void
      execute: (siteKey: string, options: { action: string }) => Promise<string>
    }
  }
}

// Types
interface Resume {
  path: string
  uploadedAt: string
  name: string
}

interface ParsedCVData {
  email?: string
  name?: string
  phone?: string
  skills?: string
  text?: string
}

interface ApplicationError {
  message: string
  code?: string
  details?: unknown
}

interface ApplicationFormProps {
  jobId: string
  employerId: number
  jobSlug: string
}

interface CandidateProfile {
  email?: string
  isPending?: boolean
  candidate?: {
    email?: string
  }
}

// Custom Hooks
const useNavigationProtection = (isDirty: boolean) => {
  const { confirmLeaveApplication } = useApplicationForm()

  useEffect(() => {
    if (!isDirty) return

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = 'You are currently filling out an application form. Are you sure you want to leave? Your progress will be lost.'
      return e.returnValue
    }

    const handlePopState = async (e: PopStateEvent) => {
      if (window.location.pathname === document.referrer) {
        return
      }

      e.preventDefault()
      const confirmed = await confirmLeaveApplication()
      if (confirmed) {
        window.history.back()
      } else {
        window.history.pushState(null, '', window.location.pathname)
      }
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    window.addEventListener('popstate', handlePopState)

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      window.removeEventListener('popstate', handlePopState)
    }
  }, [isDirty, confirmLeaveApplication])
}

const useFormValidation = () => {
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const validateFile = (file: File): string | null => {
    if (file.size > 5 * 1024 * 1024) return 'File size must be less than 5MB'
    
    const allowedTypes = [
      'application/pdf', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]
    if (!allowedTypes.includes(file.type)) return 'Only PDF and DOCX files are allowed'
    
    return null
  }

  const clearError = (field: string) => {
    setErrors(prev => {
      const newErrors = { ...prev }
      delete newErrors[field]
      return newErrors
    })
  }

  const setError = (field: string, message: string) => {
    setErrors(prev => ({ ...prev, [field]: message }))
  }

  return { errors, validateEmail, validateFile, clearError, setError }
}

const useResumeManagement = () => {
  const [resumes, setResumes] = useState<Resume[]>([])
  const [loading, setLoading] = useState(false)

  const fetchResumes = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/candidate/resumes')
      if (res.ok) {
        const data = await res.json()
        setResumes(data.resumes || [])
      } else {
        console.error('Failed to fetch existing resumes')
        setResumes([])
      }
    } catch (err) {
      console.error('Error fetching resumes:', err)
      setResumes([])
    } finally {
      setLoading(false)
    }
  }, [])

  return { resumes, loading, fetchResumes, setResumes }
}

const useCandidateProfile = () => {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const fetchCandidateProfile = useCallback(async (jobId: string) => {
    setLoading(true)
    try {
      const res = await fetch('/api/candidate/profile')
      if (!res.ok) {
        router.push(`/candidate/profile?jobId=${jobId}`)
        return null
      }

      const data: CandidateProfile = await res.json()
      if (data.isPending || !data.candidate) {
        router.push(`/candidate/profile?jobId=${jobId}`)
        return null
      }

      const candidateEmail = data.candidate?.email || data.email
      if (candidateEmail) {
        setEmail(candidateEmail)
      }

      return data
    } catch (err) {
      console.error('Error fetching candidate profile:', err)
      return null
    } finally {
      setLoading(false)
    }
  }, [router])

  return { email, setEmail, loading, fetchCandidateProfile }
}

const useApplicationStatus = (jobId: string) => {
  const [hasApplied, setHasApplied] = useState(false)
  const [applicationDate, setApplicationDate] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const fetchApplicationStatus = useCallback(async () => {
    if (!jobId) return

    setLoading(true)
    try {
      console.log('Fetching application status for jobId:', jobId)
      const res = await fetch(`/api/candidate/application-status?jobId=${jobId}`)
      console.log('Application status response:', res.status)
      if (res.ok) {
        const data = await res.json()
        console.log('Application status data:', data)
        if (data.hasApplied) {
          setHasApplied(true)
          setApplicationDate(data.applicationDate)
        }
      } else {
        console.error('Application status request failed:', res.status)
      }
    } catch (err) {
      console.error('Error fetching application status:', err)
    } finally {
      setLoading(false)
    }
  }, [jobId])

  return { hasApplied, applicationDate, loading, fetchApplicationStatus }
}

// Sub-Components
const ResumeSelector = ({
  resumes,
  selectedResumePath,
  resumeFile,
  onResumeSelect,
  onFileUpload,
  loading = false,
  uploadingResume = false,
  uploadSuccess = false
}: {
  resumes: Resume[]
  selectedResumePath: string | null
  resumeFile: File | null
  onResumeSelect: (path: string) => void
  onFileUpload: (file: File) => void
  loading?: boolean
  uploadingResume?: boolean
  uploadSuccess?: boolean
}) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-4">
        <div className="h-6" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="space-y-2">
          {resumes.map((resume) => (
            <div
              key={resume.path}
              onClick={() => onResumeSelect(resume.path)}
              className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                selectedResumePath === resume.path
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{resume.name}</span>
                <span className="text-xs text-muted-foreground">
                  {resume.uploadedAt}
                </span>
              </div>
            </div>
          ))}
        </div>
        {resumeFile && (
          <div className="badge badge-secondary">
            New upload: {resumeFile.name}
          </div>
        )}
      </div>

      <div className="space-y-3">
        {/* Upload New Resume */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">
            Or upload a new resume:
          </label>
          <input
            name="resume"
            type="file"
            accept=".pdf,.docx"
            className="input cursor-pointer file:btn file:btn-outline file:btn-sm"
            onChange={(e) => {
              const file = e.target.files?.[0] || null
              if (file) {
                onFileUpload(file)
              }
            }}
            disabled={loading || uploadingResume}
          />
        </div>

        {uploadingResume && (
          <div className="flex items-center space-x-2 text-sm text-primary">
            <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full" />
            <span>Uploading resume...</span>
          </div>
        )}

        {uploadSuccess && (
          <div className="flex items-center space-x-2 text-sm text-green-600">
            <div className="h-4 w-4 bg-green-600 rounded-full flex items-center justify-center">
              <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <span>Resume uploaded successfully!</span>
          </div>
        )}
      </div>
    </div>
  )
}

const AlreadyAppliedMessage = ({ applicationDate }: { applicationDate: string | null }) => (
  <div className="card bg-green-50 border-green-200">
    <div className="card-content py-4">
      <div className="flex items-center space-x-3">
        <div className="h-8 w-8 bg-green-600 rounded-full flex items-center justify-center">
          <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div>
          <p className="font-semibold text-green-800">Application Submitted</p>
          {applicationDate && (
            <p className="text-sm text-green-600">
              on {new Date(applicationDate).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
          )}
        </div>
      </div>
    </div>
  </div>
)

// Main Component
export default function ApplicationForm({ jobId, employerId, jobSlug }: ApplicationFormProps) {
  // State
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [selectedResumePath, setSelectedResumePath] = useState<string | null>(null)
  const [uploadedResumePath, setUploadedResumePath] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isFormDirty, setIsFormDirty] = useState(false)
  const [uploadingResume, setUploadingResume] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const [recaptchaReady, setRecaptchaReady] = useState(false)

  const [extractedName, setExtractedName] = useState<string>('')
  const [extractedPhone, setExtractedPhone] = useState<string>('')
  const [extractedSkills, setExtractedSkills] = useState<string>('')

  // Hooks
  const router = useRouter()
  const { recaptchaSiteKey, isRecaptchaConfigLoading } = useRecaptchaSiteKey()
  const { setIsInApplicationForm, confirmLeaveApplication, setJobSlug } = useApplicationForm()
  const { errors, validateEmail, validateFile, clearError, setError: setValidationError } = useFormValidation()
  const { resumes, loading: resumesLoading, fetchResumes } = useResumeManagement()
  const { email, setEmail, loading: profileLoading, fetchCandidateProfile } = useCandidateProfile()
  const { hasApplied, applicationDate, fetchApplicationStatus } = useApplicationStatus(jobId)

  // Navigation protection
  useNavigationProtection(isFormDirty)

  // Debug jobSlug on component mount
  useEffect(() => {
    console.log('ApplicationForm mounted with jobSlug:', jobSlug)
  }, [jobSlug])

  useEffect(() => {
    if (!recaptchaSiteKey || typeof window === 'undefined') {
      return
    }

    const existingScript = document.getElementById(RECAPTCHA_SCRIPT_ID) as HTMLScriptElement | null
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
    script.id = RECAPTCHA_SCRIPT_ID
    script.src = `https://www.google.com/recaptcha/api.js?render=${recaptchaSiteKey}`
    script.async = true
    script.defer = true
    script.onload = () => setRecaptchaReady(true)
    script.onerror = () => {
      console.error('Failed to load reCAPTCHA script')
      setRecaptchaReady(false)
    }
    document.body.appendChild(script)

    return () => {
      script.onload = null
      script.onerror = null
    }
  }, [recaptchaSiteKey])

  // Memoized values
  const processedResumes = useMemo(() => {
    return resumes.map(resume => {
      const date = new Date(resume.uploadedAt)
      const formattedDate = isNaN(date.getTime()) ? 'Unknown date' : date.toLocaleDateString()
      return {
        ...resume,
        uploadedAt: formattedDate
      }
    })
  }, [resumes])

  // Effects
  useEffect(() => {
    setIsInApplicationForm(true)
    setJobSlug(jobSlug)

    const initializeForm = async () => {
      await Promise.all([
        fetchCandidateProfile(jobId),
        fetchResumes(),
        fetchApplicationStatus()
      ])
    }

    initializeForm()

    return () => {
      setIsInApplicationForm(false)
    }
  }, [setIsInApplicationForm, setJobSlug, jobSlug, jobId, fetchCandidateProfile, fetchResumes, fetchApplicationStatus])

  // Pre-select first resume if available
  useEffect(() => {
    if (resumes.length > 0 && !selectedResumePath && !uploadedResumePath && !resumesLoading) {
      setSelectedResumePath(resumes[0].path)
    }
  }, [resumes, selectedResumePath, uploadedResumePath, resumesLoading])

  // Event Handlers
  const handleResumeSelect = useCallback((path: string) => {
    setSelectedResumePath(path)
    setResumeFile(null)
    setIsFormDirty(true)
    clearError('resume')
  }, [clearError])

  const handleFileUpload = useCallback(async (file: File) => {
    console.log('handleFileUpload called with file:', file.name, file.size, file.type)

    const fileError = validateFile(file)
    if (fileError) {
      console.log('File validation error:', fileError)
      setValidationError('resume', fileError)
      return
    }

    // Upload resume immediately upon selection
    setUploadingResume(true)
    try {
      console.log('Uploading resume to database...')
      const formData = new FormData()
      formData.append('resume', file)

      const uploadRes = await fetch('/api/candidate/upload-resume', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      })

      if (!uploadRes.ok) {
        const contentType = uploadRes.headers.get('content-type')
        if (contentType && contentType.includes('application/json')) {
          const data = await uploadRes.json()
          throw new Error(data.error || 'Failed to upload resume.')
        } else {
          const text = await uploadRes.text()
          throw new Error(`Server error: ${text.substring(0, 100)}`)
        }
      }

      const uploadData = await uploadRes.json()
      const uploadedPath = uploadData.resumePath
      console.log('Resume uploaded successfully:', uploadedPath)

      // Store the uploaded path and file for parsing during submission
      setUploadedResumePath(uploadedPath)
      setResumeFile(file) // Keep file for parsing
      setSelectedResumePath(null)
      setUploadSuccess(true)
      // Refresh the resumes list to include the new upload
      await fetchResumes()
      // Hide success message after 3 seconds
      setTimeout(() => setUploadSuccess(false), 3000)
      setIsFormDirty(true)
      clearError('resume')
    } catch (uploadError) {
      console.error('Resume upload error:', uploadError)
      setValidationError('resume', uploadError instanceof Error ? uploadError.message : 'Failed to upload resume.')
    } finally {
      setUploadingResume(false)
    }
  }, [validateFile, setValidationError, clearError, fetchResumes])

  const handleEmailChange = useCallback((newEmail: string) => {
    setEmail(newEmail)
    setIsFormDirty(true)
    
    if (newEmail && !validateEmail(newEmail)) {
      setValidationError('email', 'Please enter a valid email address')
    } else {
      clearError('email')
    }
  }, [setEmail, validateEmail, setValidationError, clearError])

  const executeRecaptcha = useCallback(async () => {
    if (!recaptchaSiteKey || typeof window === 'undefined' || !window.grecaptcha) {
      return null
    }

    return new Promise<string>((resolve, reject) => {
      window.grecaptcha.ready(() => {
        window.grecaptcha
          .execute(recaptchaSiteKey, { action: 'submit_application' })
          .then(resolve)
          .catch(reject)
      })
    })
  }, [recaptchaSiteKey])

  const parseCv = async (file: File): Promise<ParsedCVData | null> => {
    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('https://jobboard-backend-ht5v.onrender.com/parse-cv', {
        method: 'POST',
        body: formData,
      })
      // Previous Fly endpoint: https://jobboard-backend-silz4a.fly.dev/parse-cv

      if (!res.ok) {
        throw new Error(`CV parsing failed with status: ${res.status}`)
      }

      return await res.json()
    } catch (err) {
      console.error('Error parsing CV:', err)
      throw new Error('Failed to parse CV. Please try again.')
    }
  }

  const validateForm = (): boolean => {
    if (!uploadedResumePath && !selectedResumePath) {
      setError('Please select a resume or upload a new one.')
      return false
    }

    if (!jobId) {
      setError('Job ID is missing.')
      return false
    }

    if (!employerId) {
      setError('Employer ID is missing.')
      return false
    }

    setError(null)
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!validateForm()) {
      return
    }

    // Additional validation for required props
    if (!jobId || !employerId) {
      setError('Job information is missing. Please refresh the page and try again.')
      return
    }

    // Enhanced jobSlug validation with multiple fallbacks
    console.log('Before submission - jobSlug:', jobSlug, 'jobId:', jobId)

    let finalJobSlug = jobSlug

    // If jobSlug is undefined, try to get it from current URL or use jobId as fallback
    if (!finalJobSlug) {
      // Try to extract from current URL path
      const currentPath = window.location.pathname
      const pathSegments = currentPath.split('/')
      const slugFromUrl = pathSegments[2] // /jobs/[slug]/...
      
      if (slugFromUrl && slugFromUrl !== 'undefined') {
        finalJobSlug = slugFromUrl
        console.log('Using slug from URL:', finalJobSlug)
      } else {
        // Use jobId as last resort fallback
        finalJobSlug = jobId
        console.log('Using jobId as fallback slug:', finalJobSlug)
      }
    }

    // Final validation
    if (!finalJobSlug || finalJobSlug === 'undefined') {
      console.error('Cannot determine jobSlug for redirect. Using generic thank-you page.')
      // Redirect to generic thank-you page without slug
      router.push(`/thank-you?jobId=${jobId}`)
      return
    }

    setIsSubmitting(true)
    setLoading(true)

    try {
      if (isRecaptchaConfigLoading) {
        setError('reCAPTCHA configuration is still loading. Please try again.')
        return
      }

      let resumePath: string | null = null
      let isNewResume = false

      if (uploadedResumePath) {
        resumePath = uploadedResumePath
        isNewResume = true
      } else if (selectedResumePath) {
        resumePath = selectedResumePath
        isNewResume = false
      }

      if (!resumePath) {
        setError('Please select a resume or upload a new one.')
        return
      }

      // Parse CV if it's a new file
      let parsedData: ParsedCVData | null = null
      if (isNewResume && resumeFile) {
        try {
          parsedData = await parseCv(resumeFile)
          if (parsedData) {
            if (parsedData.email) {
              setEmail(parsedData.email)
            }
            if (parsedData.name) setExtractedName(parsedData.name)
            if (parsedData.phone) setExtractedPhone(parsedData.phone)
            if (parsedData.skills) setExtractedSkills(parsedData.skills)
          }
        } catch (parseError) {
          console.error('CV parsing error:', parseError)
          // Continue with application even if parsing fails
        }
      }

      let recaptchaToken: string | null = null
      if (recaptchaSiteKey) {
        if (!recaptchaReady) {
          setError('reCAPTCHA is still loading. Please wait a moment and try again.')
          setLoading(false)
          setIsSubmitting(false)
          return
        }

        try {
          recaptchaToken = await executeRecaptcha()
        } catch (recaptchaError) {
          console.error('reCAPTCHA execution error:', recaptchaError)
          setError('Unable to verify reCAPTCHA. Please try again.')
          setLoading(false)
          setIsSubmitting(false)
          return
        }

        if (!recaptchaToken) {
          setError('Unable to verify reCAPTCHA. Please try again.')
          setLoading(false)
          setIsSubmitting(false)
          return
        }
      }

      // Prepare form data
      const formData = new FormData()
      formData.append('jobId', jobId || '')
      formData.append('employerId', String(employerId || ''))
      formData.append('email', email || '')

      if (parsedData) {
        if (parsedData.email) formData.append('extractedEmail', parsedData.email)
        if (parsedData.name) formData.append('extractedName', parsedData.name)
        if (parsedData.phone) formData.append('extractedPhone', parsedData.phone)
        if (parsedData.skills) formData.append('extractedSkills', parsedData.skills)
        if (parsedData.text) formData.append('extractedText', parsedData.text)
      }

      formData.append('resumePath', resumePath)
      if (recaptchaToken) {
        formData.append('recaptchaToken', recaptchaToken)
      }

      // Submit application
      const res = await fetch('/api/application', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      })

      if (!res.ok) {
        const contentType = res.headers.get('content-type')
        if (contentType && contentType.includes('application/json')) {
          const data = await res.json()
          throw new Error(data.error || 'Failed to submit application.')
        } else {
          const text = await res.text()
          throw new Error(`Server error: ${text.substring(0, 100)}`)
        }
      }

      const data = await res.json()
      
      const scoreQuery =
        typeof data.score === 'number' && !Number.isNaN(data.score) ? `?score=${data.score}` : ''
      const redirectUrl = `/jobs/${encodeURIComponent(finalJobSlug)}/thank-you${scoreQuery}`
      console.log('Redirecting to:', redirectUrl)
      router.push(redirectUrl)
      
    } catch (err) {
      console.error('Application submission error:', err)
      const errorMessage = err instanceof Error ? err.message : 'Network error: Please check your connection and try again.'
      setError(errorMessage)
    } finally {
      setLoading(false)
      setIsSubmitting(false)
    }
  }

  // Loading state with skeleton
  if (profileLoading || resumesLoading) {
    return (
      <div className="application-form space-y-6">
        <div className="card">
          <div className="card-header">
            <div className="h-8 bg-primary-200 rounded animate-pulse mb-2"></div>
            <div className="h-4 bg-primary-200 rounded animate-pulse w-3/4"></div>
          </div>

          <div className="card-content space-y-6">
            {/* Resume Upload Section Skeleton */}
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="h-4 bg-primary-200 rounded animate-pulse w-1/4"></div>
                <div className="space-y-2">
                  <div className="h-16 bg-primary-200 rounded animate-pulse"></div>
                  <div className="h-16 bg-primary-200 rounded animate-pulse"></div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="h-4 bg-primary-200 rounded animate-pulse w-1/3"></div>
                <div className="h-10 bg-primary-200 rounded animate-pulse"></div>
              </div>
            </div>

            {/* Submit Button Skeleton */}
            <div className="h-12 bg-primary-200 rounded animate-pulse"></div>

            {/* Footer Note Skeleton */}
            <div className="h-3 bg-primary-200 rounded animate-pulse w-2/3 mx-auto"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="application-form space-y-6">
      <div className="card">
        <div className="card-header">
          <h2 className="card-title heading-lg txtgrdnt">Apply for this Position</h2>
          <p className="card-description">
            Complete your application by uploading your resume.
          </p>
        </div>
        
        <div className="card-content">
          {hasApplied || (error && error.includes('already applied')) ? (
            <AlreadyAppliedMessage applicationDate={applicationDate} />
          ) : (
            <form onSubmit={handleSubmit} encType="multipart/form-data" className="space-y-6">
              {/* Resume Upload Section */}
              <div className="space-y-4">
                <ResumeSelector
                  resumes={processedResumes}
                  selectedResumePath={selectedResumePath}
                  resumeFile={resumeFile}
                  onResumeSelect={handleResumeSelect}
                  onFileUpload={handleFileUpload}
                  loading={resumesLoading}
                  uploadingResume={uploadingResume}
                  uploadSuccess={uploadSuccess}
                />
                {errors.resume && (
                  <div className="text-red-500 text-sm">{errors.resume}</div>
                )}
              </div>

              {/* Error Display */}
              {error && (
                <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                  <p className="text-destructive text-sm font-medium flex items-center space-x-2">
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    <span>{error}</span>
                  </p>
                </div>
              )}

              {/* Hide form if already applied */}
              {!error?.includes('already applied') && (
                <>
                  {/* reCAPTCHA Note */}
                  <p className="text-xs text-muted-foreground text-center">
                    This site is protected by reCAPTCHA and the Google{' '}
                    <a
                      href="https://policies.google.com/privacy"
                      target="_blank"
                      rel="noreferrer"
                      className="underline"
                    >
                      Privacy Policy
                    </a>{' '}
                    and{' '}
                    <a
                      href="https://policies.google.com/terms"
                      target="_blank"
                      rel="noreferrer"
                      className="underline"
                    >
                      Terms of Service
                    </a>{' '}
                    apply.
                  </p>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting || (!uploadedResumePath && !selectedResumePath)}
                    className="btn btn-primary btn-lg w-full disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center space-x-2">
                        <div className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full" />
                        <span>Submitting Application...</span>
                      </span>
                    ) : (
                      'Submit Application'
                    )}
                  </button>

                  {/* Footer Note */}
                  <p className="text-xs text-muted-foreground text-center">
                    By submitting this application, you agree to our{' '}
                    <a href="/privacy-policy" className="underline" target="_blank" rel="noreferrer">
                      Privacy Policy
                    </a>{' '}
                    and{' '}
                    <a href="/terms" className="underline" target="_blank" rel="noreferrer">
                      Terms of Service
                    </a>
                    .
                  </p>
                </>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
