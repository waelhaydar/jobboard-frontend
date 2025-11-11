'use client'
import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import AccessDenied from 'components/AccessDenied'
import { User, Calendar, MapPin, Briefcase, Phone, Mail, CheckCircle, XCircle, Clock, Eye, UserCheck, UserX, FileText, ChevronDown, ChevronUp } from 'lucide-react'

interface Application {
  id: number
  status: string
  createdAt: string
  job: { title: string }
  contract?: { id: number } | null
}

interface Candidate {
  id: number
  email: string
  name: string | null
  dob: string | null
  address: string | null
  lastJobPosition: string | null
  lastJobLocation: string | null
  mobileNumber: string | null
  resumeUrl: string | null
  createdAt: string
  applications: Application[]
}

interface AuthResult {
  type: string
  user: Candidate | null
  email: string | null
}

const formatApplicationStatus = (status: string) => {
  if (!status) return 'Pending'
  if (status === 'ACCEPTED') return 'Shortlisted'
  if (status === 'HIRED') return 'Hired'
  return status.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())
}

const applicationStatusClass = (status: string) => {
  if (!status) return 'pending'
  if (status === 'ACCEPTED') return 'shortlisted'
  if (status === 'HIRED') return 'hired'
  return status.toLowerCase()
}

export default function CandidateProfile() {
  const [candidate, setCandidate] = useState<Candidate | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [isPending, setIsPending] = useState(false)
  const [showSuccessMessage, setShowSuccessMessage] = useState(false)
  const [showValidationError, setShowValidationError] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    dob: '',
    address: '',
    lastJobPosition: '',
    lastJobLocation: '',
    mobileNumber: '',
    password: '', // Added for registration completion
  })
  const router = useRouter()
  const searchParams = useSearchParams()
  const jobId = searchParams?.get('jobId')

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const day = String(date.getDate()).padStart(2, '0')
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const year = date.getFullYear()
    return `${day}-${month}-${year}`
  }

  const formatDateInput = (value: string) => {
    // Auto format date input like 1/4/25 to 01-04-2025
    const parts = value.replace(/\D/g, '/').split('/').filter(p => p)
    if (parts.length >= 3) {
      const day = parts[0].padStart(2, '0')
      const month = parts[1].padStart(2, '0')
      let year = parts[2]
      if (year.length === 2) {
        year = '20' + year
      }
      return `${day}-${month}-${year}`
    }
    return value
  }

  useEffect(() => {
    if (searchParams?.get('edit') === 'true') {
      setIsEditing(true)
    }
  }, [searchParams])

  // Validate jobId parameter to prevent object serialization issues
  const validJobId = typeof jobId === 'string' && jobId.trim() ? jobId.trim() : null

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch('/api/candidate/profile')
        const data = await res.json()

        // Handle authentication errors
        if (res.status === 401) {
          setError('unauthorized')
          setLoading(false)
          return
        }

        if (data.error) {
          setError(data.error)
        } else {
          // Handle both existing candidates and pending candidates
          if (data.isPending) {
            setIsPending(true)
            setIsEditing(true)
            setFormData(prev => ({
              ...prev,
              password: '',
              email: data.email || ''
            }))
          } else if (data.candidate) {
            setCandidate(data.candidate)
            setFormData({
              name: data.candidate.name || '',
              dob: data.candidate.dob ? new Date(data.candidate.dob).toISOString().substring(0, 10) : '',
              address: data.candidate.address || '',
              lastJobPosition: data.candidate.lastJobPosition || '',
              lastJobLocation: data.candidate.lastJobLocation || '',
              mobileNumber: data.candidate.mobileNumber || '',
              password: '', // Password not needed for existing candidates
            })
          }
        }
      } catch (err) {
        setError('Failed to load profile')
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value
    if (e.target.name === 'mobileNumber') {
      // Format Lebanese mobile number as user types
      value = formatLebaneseMobileNumber(value)
    }
    setFormData({ ...formData, [e.target.name]: value })
  }

  const formatLebaneseMobileNumber = (value: string) => {
    // Remove all non-digit characters except +
    let cleaned = value.replace(/[^\d+]/g, '')

    // If it starts with +961 and has enough digits, format
    if (cleaned.startsWith('+961')) {
      const digits = cleaned.replace(/^\+961/, '')
      if (digits.length >= 7) { // Minimum 7 digits for Lebanese mobile
        let prefix, rest
        if (digits.startsWith('3')) {
          // Prefix 3 takes 1 digit, then 6 digits
          prefix = digits.slice(0, 1)
          rest = digits.slice(1, 7) // Limit to 6 digits
        } else {
          // Other prefixes take 2 digits, then 6 digits
          prefix = digits.slice(0, 2)
          rest = digits.slice(2, 8) // Limit to 6 digits
        }

        if (rest.length <= 3) {
          return '+961 ' + prefix + ' ' + rest
        } else {
          return '+961 ' + prefix + ' ' + rest.slice(0, 3) + ' ' + rest.slice(3, 6)
        }
      } else {
        return '+961 ' + digits
      }
    } else {
      // If not starting with +961, add it if enough digits
      if (cleaned.length >= 7) {
        cleaned = '+961' + cleaned
        const digits = cleaned.replace(/^\+961/, '')
        let prefix, rest
        if (digits.startsWith('3')) {
          // Prefix 3 takes 1 digit, then 6 digits
          prefix = digits.slice(0, 1)
          rest = digits.slice(1, 7) // Limit to 6 digits
        } else {
          // Other prefixes take 2 digits, then 6 digits
          prefix = digits.slice(0, 2)
          rest = digits.slice(2, 8) // Limit to 6 digits
        }

        if (rest.length <= 3) {
          return '+961 ' + prefix + ' ' + rest
        } else {
          return '+961 ' + prefix + ' ' + rest.slice(0, 3) + ' ' + rest.slice(3, 6)
        }
      } else {
        return cleaned
      }
    }
  }

  const validateMobileNumber = (number: string) => {
    // Lebanese mobile number patterns
    const patterns = [
      /^\+961\s?3\s?\d{3}\s?\d{3}$/,   // +961 3 xxx xxx
      /^\+961\s?70\s?\d{3}\s?\d{3}$/,  // +961 70 xxx xxx
      /^\+961\s?71\s?\d{3}\s?\d{3}$/,  // +961 71 xxx xxx
      /^\+961\s?76\s?\d{3}\s?\d{3}$/,  // +961 76 xxx xxx
      /^\+961\s?78\s?\d{3}\s?\d{3}$/,  // +961 78 xxx xxx
      /^\+961\s?79\s?\d{3}\s?\d{3}$/,  // +961 79 xxx xxx
      /^\+961\s?81\s?\d{3}\s?\d{3}$/,  // +961 81 xxx xxx
    ]
    return patterns.some(pattern => pattern.test(number))
  }

  const handleEditClick = () => {
    setIsEditing(true)
  }

  const handleCancelClick = () => {
    if (candidate) {
      setFormData({
        name: candidate.name || '',
        dob: candidate.dob ? new Date(candidate.dob).toISOString().substring(0, 10) : '',
        address: candidate.address || '',
        lastJobPosition: candidate.lastJobPosition || '',
        lastJobLocation: candidate.lastJobLocation || '',
        mobileNumber: candidate.mobileNumber || '',
        password: '',
      })
    }
    setIsEditing(false)
  }

  const validateForm = () => {
    const requiredFields = ['name', 'dob', 'address', 'lastJobPosition', 'lastJobLocation', 'mobileNumber']
    if (isPending) {
      requiredFields.push('password')
    }

    const fieldLabels: { [key: string]: string } = {
      dob: 'Date of Birth',
      lastJobPosition: 'Last Job Position',
      lastJobLocation: 'Last Job Location',
      mobileNumber: 'Mobile Number',
    }

    for (const field of requiredFields) {
      if (!formData[field as keyof typeof formData]?.trim()) {
        const label = fieldLabels[field] || field.charAt(0).toUpperCase() + field.slice(1).replace(/([A-Z])/g, ' $1')
        return `${label} is required`
      }
    }

    // Validate mobile number format
    if (!validateMobileNumber(formData.mobileNumber)) {
      return 'Invalid Lebanese mobile number format. Must be +961 followed by a valid mobile prefix (3, 70, 71, 76, 78, 79, or 81) and 6 digits.'
    }

    return null
  }

  const handleSaveClick = async () => {
    try {
      // Validate all required fields
      const validationError = validateForm()
      if (validationError) {
        setError(validationError)
        setShowValidationError(true)
        return
      }

      // Prepare the data with proper date formatting
      const submitData = {
        ...formData,
        // Convert date string to ISO format for Prisma
        dob: formData.dob ? new Date(formData.dob).toISOString() : null,
      }

      const response = await fetch('/api/candidate/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submitData),
      })
      const data = await response.json()
      if (response.ok) {
        setCandidate(data.candidate)
        setIsEditing(false)
        setIsPending(false)
        setError('')
        setShowValidationError(false)
        setShowSuccessMessage(true)

        // Show success message and redirect
        setTimeout(async () => {
          if (validJobId) {
            const jobRes = await fetch(`/api/jobs/${validJobId}/slug`)
            const jobData = await jobRes.json()
            if (jobRes.ok && jobData.slug) {
              router.push(`/jobs/${jobData.slug}`)
            } else {
              router.push('/jobs')
            }
          } else {
            router.push('/jobs')
          }
        }, 2000) // Redirect after 2 seconds to show the success message
      } else {
        setError(data.error || 'Failed to update profile')
        setShowValidationError(true)
      }
    } catch (error) {
      setError('Failed to update profile')
      setShowValidationError(true)
    }
  }

  const handleCloseValidationError = () => {
    setShowValidationError(false)
  }

  // Show AccessDenied component for unauthorized users
  if (error === 'unauthorized') {
    return <AccessDenied message="Please sign in to access PhoenixTalent Hub™." />
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>
  )
  if (error && !isPending && !showValidationError) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-destructive text-lg">{error}</div>
    </div>
  )
  if (!candidate && !isPending) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-muted-foreground text-lg">No profile found</div>
    </div>
  )

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-card/80 rounded-lg shadow-sm p-6 border border-border">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-gradient-to-br from-primary to-secondary mr-4">
              <User className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold gradient-text">
                {isPending ? 'Complete Your Profile' : 'PhoenixTalent Hub™'}
              </h1>
              <p className="text-muted-foreground mt-1">
                {isPending ? 'Finish setting up your account' : 'Manage your PhoenixTalent Hub™ experience'}
              </p>
            </div>
          </div>
          {!isEditing && !isPending && (
            <button
              onClick={handleEditClick}
              className="btn btn-md btn-primary"
            >
              <User className="h-4 w-4 mr-2" />
              Edit Profile
            </button>
          )}
        </div>

        {isPending && (
          <div className="mb-8 p-4 bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 rounded-lg animate-fade-in">
            <div className="flex items-center">
              <div className="p-2 rounded-full bg-gradient-to-br from-primary to-secondary mr-3">
                <User className="h-4 w-4 text-white" />
              </div>
              <p className="text-foreground font-medium">
                Welcome! Please complete your profile to finish registration.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="form-group">
              <label className="form-label flex items-center">
                <div className="p-1.5 rounded-full bg-primary/10 mr-2">
                  <User className="h-4 w-4 text-primary" />
                </div>
                Name <span className="text-destructive ml-1">*</span>
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="form-input"
                  required
                />
              ) : (
                <div className="form-display">{candidate?.name || 'Not provided'}</div>
              )}
            </div>

            {!candidate && (
              <div className="form-group">
                <label className="form-label flex items-center">
                  <div className="p-1.5 rounded-full bg-primary/10 mr-2">
                    <Mail className="h-4 w-4 text-primary" />
                  </div>
                  Email
                </label>
                <div className="form-display">Will be set after registration completion</div>
              </div>
            )}

            {candidate && (
              <div className="form-group">
                <label className="form-label flex items-center">
                  <div className="p-1.5 rounded-full bg-primary/10 mr-2">
                    <Mail className="h-4 w-4 text-primary" />
                  </div>
                  Email
                </label>
                <div className="form-display">{candidate.email}</div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label flex items-center">
                <div className="p-1.5 rounded-full bg-primary/10 mr-2">
                  <Calendar className="h-4 w-4 text-primary" />
                </div>
                Date of Birth <span className="text-destructive ml-1">*</span>
              </label>
              {isEditing ? (
                <input
                  type="date"
                  name="dob"
                  value={formData.dob}
                  onChange={handleChange}
                  className="form-input"
                />
              ) : (
                <div className="form-display">{candidate?.dob ? new Date(candidate.dob).toLocaleDateString() : 'Not provided'}</div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label flex items-center">
                <div className="p-1.5 rounded-full bg-primary/10 mr-2">
                  <MapPin className="h-4 w-4 text-primary" />
                </div>
                Address <span className="text-destructive ml-1">*</span>
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="form-input"
                />
              ) : (
                <div className="form-display">{candidate?.address || 'Not provided'}</div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="form-group">
              <label className="form-label flex items-center">
                <div className="p-1.5 rounded-full bg-primary/10 mr-2">
                  <Briefcase className="h-4 w-4 text-primary" />
                </div>
                Last Job Position <span className="text-destructive ml-1">*</span>
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="lastJobPosition"
                  value={formData.lastJobPosition}
                  onChange={handleChange}
                  className="form-input"
                />
              ) : (
                <div className="form-display">{candidate?.lastJobPosition || 'Not provided'}</div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label flex items-center">
                <div className="p-1.5 rounded-full bg-primary/10 mr-2">
                  <MapPin className="h-4 w-4 text-primary" />
                </div>
                Last Job Location <span className="text-destructive ml-1">*</span>
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="lastJobLocation"
                  value={formData.lastJobLocation}
                  onChange={handleChange}
                  className="form-input"
                />
              ) : (
                <div className="form-display">{candidate?.lastJobLocation || 'Not provided'}</div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label flex items-center">
                <div className="p-1.5 rounded-full bg-primary/10 mr-2">
                  <Phone className="h-4 w-4 text-primary" />
                </div>
                Mobile Number <span className="text-destructive ml-1">*</span>
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="mobileNumber"
                  value={formData.mobileNumber}
                  onChange={handleChange}
                  className="form-input"
                />
              ) : (
                <div className="form-display">{candidate?.mobileNumber || 'Not provided'}</div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label flex items-center">
                <div className="p-1.5 rounded-full bg-primary/10 mr-2">
                  <FileText className="h-4 w-4 text-primary" />
                </div>
                Resume
              </label>
              {candidate?.resumeUrl ? (
                <a href={candidate.resumeUrl} target="_blank" rel="noopener noreferrer" className="form-link">
                  View Resume
                </a>
              ) : (
                <div className="form-display">Not uploaded</div>
              )}
            </div>

            {/* Password field for new candidates */}
            {isPending && (
              <div className="form-group">
                <label className="form-label flex items-center">
                  <div className="p-1.5 rounded-full bg-primary/10 mr-2">
                    <User className="h-4 w-4 text-primary" />
                  </div>
                  Password <span className="text-destructive ml-1">*</span>
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Enter your password to complete registration"
                  required
                />
              </div>
            )}
          </div>
        </div>

        {isEditing && (
          <div className="mt-8 flex flex-col sm:flex-row sm:space-x-4 space-y-4 sm:space-y-0">
            <button
              onClick={handleSaveClick}
              className="btn btn-md btn-primary"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              {isPending ? 'Complete Registration' : 'Save'}
            </button>
            {!isPending && (
              <button
                onClick={handleCancelClick}
                className="btn btn-md btn-secondary"
              >
                <XCircle className="h-4 w-4 mr-2" />
                Cancel
              </button>
            )}
          </div>
        )}

        {/* Validation error message */}
        {showValidationError && error && (
          <div className="mt-8 p-4 bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-red-500/20 rounded-lg animate-fade-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="p-2 rounded-full bg-gradient-to-br from-red-500 to-orange-500 mr-3">
                  <XCircle className="h-4 w-4 text-white" />
                </div>
                <p className="text-foreground font-medium">
                  {error}
                </p>
              </div>
              <button
                onClick={handleCloseValidationError}
                className="p-1 rounded-full hover:bg-red-500/20 transition-colors"
                aria-label="Close error message"
              >
                <XCircle className="h-4 w-4 text-red-500" />
              </button>
            </div>
          </div>
        )}

        {/* Success message after registration */}
        {showSuccessMessage && (
          <div className="mt-8 p-4 bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-lg animate-fade-in">
            <div className="flex items-center">
              <div className="p-2 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 mr-3">
                <CheckCircle className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="text-foreground font-medium">
                  Your profile is ready now you can continue your job application
                </p>
                <p className="text-muted-foreground text-sm mt-1">
                  Redirecting to jobs page in 2 seconds...
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Only show applications section for registered candidates */}
        {candidate && (
          <div className="mt-12">
            <div className="flex items-center mb-8">
              <div className="p-3 rounded-full bg-gradient-to-br from-primary to-secondary mr-4">
                <Briefcase className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-bold gradient-text">
                  My Applications
                </h2>
                <p className="text-muted-foreground mt-1">
                  Track your job application status
                </p>
              </div>
            </div>
            {(candidate.applications && candidate.applications.length > 0) ? (
              <div className="grid gap-4">
                {candidate.applications.map(app => (
                  <div key={app.id} className="card hover:shadow-lg transition-all duration-300 animate-fade-in p-6">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center">
                      <div className="mb-4 sm:mb-0">
                        <h3 className="font-semibold text-lg text-foreground mb-2">{app.job.title}</h3>
                        <div className="flex items-center text-muted-foreground">
                          <div className="p-1.5 rounded-full bg-primary/10 mr-2">
                            <Clock className="h-3 w-3 text-primary" />
                          </div>
                          <span className="text-sm">Applied: {new Date(app.createdAt).toLocaleString()}</span>
                        </div>
                      </div>
                      <div className={`status-badge ${applicationStatusClass(app.status)}`}>
                        {app.status === 'PENDING' && <Clock className="h-4 w-4 mr-2" />}
                        {app.status === 'VIEWED' && <Eye className="h-4 w-4 mr-2" />}
                        {app.status === 'ACCEPTED' && <UserCheck className="h-4 w-4 mr-2" />}
                        {app.status === 'REJECTED' && <UserX className="h-4 w-4 mr-2" />}
                        {formatApplicationStatus(app.status)}
                      </div>
                      {app.status === 'HIRED' && app.contract && (
                        <a
                          href={`/contracts/${app.contract.id}`}
                          className="mt-3 inline-flex items-center text-sm font-medium text-primary hover:text-primary/80"
                        >
                          <FileText className="h-4 w-4 mr-2" />
                          View Agreement
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="p-4 rounded-full bg-muted/50 w-fit mx-auto mb-4">
                  <Briefcase className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground text-lg">No applications yet.</p>
                <p className="text-muted-foreground text-sm mt-2">Start applying to jobs to see your applications here.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
