'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useApplicationForm } from '../../../components/ApplicationFormContext'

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
      const res = await fetch(`/api/candidate/application-status?jobId=${jobId}`)
      if (res.ok) {
        const data = await res.json()
        if (data.hasApplied) {
          setHasApplied(true)
          setApplicationDate(data.applicationDate)
        }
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
        <div className="text-sm text-muted-foreground">Loading resumes...</div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">Select Resume</label>
        {(selectedResumePath && resumes.find(r => r.path === selectedResumePath)) && (
          <div className="badge badge-primary">
            Current CV: {resumes.find(r => r.path === selectedResumePath)?.name}
          </div>
        )}
        {resumeFile && (
          <div className="badge badge-secondary">
            Current CV: {resumeFile.name}
          </div>
        )}
      </div>

      {resumes.length > 0 ? (
        <div className="space-y-3">
          {resumes.map((resume) => (
            <div key={resume.path} className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-muted transition-colors">
              <input
                id={resume.path}
                name="resumeOption"
                type="radio"
                className="mt-1 h-4 w-4 text-primary focus:ring-primary border-border"
                checked={selectedResumePath === resume.path}
                onChange={() => onResumeSelect(resume.path)}
                disabled={loading}
              />
              <label htmlFor={resume.path} className="flex-1 cursor-pointer">
                <div className="font-medium text-foreground">{resume.name}</div>
                <div className="text-sm text-muted-foreground">
                  Uploaded: {new Date(resume.uploadedAt).toLocaleDateString()}
                </div>
              </label>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-4 border-2 border-dashed border-border rounded-lg">
          <p className="text-sm text-muted-foreground">No existing resumes found. Please upload a new one.</p>
        </div>
      )}

      <div className="space-y-3 pt-4 border-t border-border">
        <label className="text-sm font-medium text-foreground">Upload New Resume</label>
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
    <div className="card-content">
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
              Applied on {new Date(applicationDate).toLocaleDateString('en-US', {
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

  const [extractedName, setExtractedName] = useState<string>('')
  const [extractedPhone, setExtractedPhone] = useState<string>('')
  const [extractedSkills, setExtractedSkills] = useState<string>('')

  // Hooks
  const router = useRouter()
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

  // Memoized values
  const processedResumes = useMemo(() => {
    return resumes.map(resume => ({
      ...resume,
      uploadedAt: new Date(resume.uploadedAt).toLocaleDateString()
    }))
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

  const parseCv = async (file: File): Promise<ParsedCVData | null> => {
    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('https://jobboard-backend-ht5v.onrender.com/parse-cv', {
        method: 'POST',
        body: formData,
      })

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
    if (!email) {
      setError('Email is required')
      return false
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address')
      return false
    }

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
      
      // Safe navigation with multiple fallbacks
      const redirectUrl = `/jobs/${encodeURIComponent(finalJobSlug)}/thank-you?score=${data.score || 0}`
      console.log('Redirecting to:', redirectUrl)
      router.push(redirectUrl)
      
    } catch (err) {
      console.error('Application submission error:', err)
      setError(err instanceof Error ? err.message : 'Network error: Please check your connection and try again.')
    } finally {
      setLoading(false)
      setIsSubmitting(false)
    }
  }

  // Loading state
  if (profileLoading || resumesLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-lg text-muted-foreground">Loading application form...</div>
      </div>
    )
  }

  return (
    <div className="application-form space-y-6">
      <div className="card">
        <div className="card-header">
          <h2 className="card-title heading-lg gradient-text">Apply for this Position</h2>
          <p className="card-description">
            Complete your application by selecting a resume and providing your email address.
          </p>
        </div>
        
        <div className="card-content">
          {hasApplied ? (
            <AlreadyAppliedMessage applicationDate={applicationDate} />
          ) : (
            <form onSubmit={handleSubmit} encType="multipart/form-data" className="space-y-6">
              {/* Resume Selection Section */}
              <div className="space-y-4">
                <h3 className="font-semibold text-foreground">Resume Selection</h3>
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
              </div>

              {/* Email Section */}
              <div className="space-y-3">
                <label htmlFor="email" className="text-sm font-medium text-foreground">
                  Email Address *
                </label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => handleEmailChange(e.target.value)}
                  placeholder="your.email@example.com"
                  className={`input ${errors.email ? 'border-destructive focus:border-destructive' : ''}`}
                  required
                  disabled={isSubmitting}
                />
                {errors.email && (
                  <p className="text-sm text-destructive flex items-center space-x-2">
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    <span>{errors.email}</span>
                  </p>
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

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting || (!uploadedResumePath && !selectedResumePath) || !email || !!errors.email}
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
                By submitting this application, you agree to our privacy policy and terms of service.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}