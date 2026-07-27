'use client'

import { useState, useRef, useEffect } from 'react'
import { Building, Mail, User, Edit, Save, X, Upload, Camera, CheckCircle, AlertCircle } from 'lucide-react'
import type { EmployerType } from '../../../lib/types'

type EmployerTypeOption = EmployerType

interface Employer {
  id: number
  companyName: string
  email: string
  imageUrl?: string | null
  companyDescription?: string | null
  website?: string | null
  phone?: string | null
  address?: string | null
  industry?: string | null
  companySize?: string | null
  approved: boolean
  type: EmployerTypeOption
  approvalStatus?: string
  rejectionReason?: string | null
  rejectedAt?: string | null
  jobs?: Job[]
  // HR Contact Information
  hrName?: string | null
  hrEmail?: string | null
  hrTitle?: string | null
  hrWhatsPhone?: string | null
  phoenixFlames?: number
}

interface Job {
  id: string
  title: string
  description: string
  location: string
  createdAt: string
  _count?: {
    applications: number
  }
}

export default function EmployerProfileClient({
  employer,
  className = '',
  showEdit = true,
  title = 'Employer Profile',
  needsCompletion = false,
  awaitingApproval = false,
  approvalStatus,
  rejectionReason,
  rejectedAt,
}: {
  employer?: Employer
  className?: string
  showEdit?: boolean
  title?: string
  needsCompletion?: boolean
  awaitingApproval?: boolean
  approvalStatus?: string
  rejectionReason?: string | null
  rejectedAt?: string | null
  phoenixFlames?: number
}) {
  const [requiresCompletion, setRequiresCompletion] = useState(needsCompletion)
  const [isEditing, setIsEditing] = useState(needsCompletion)
  const [companyName, setCompanyName] = useState(employer?.companyName || '')
  const [email, setEmail] = useState(employer?.email || '')
  const [companyDescription, setCompanyDescription] = useState(employer?.companyDescription || '')
  const [website, setWebsite] = useState(employer?.website || '')
  const [phone, setPhone] = useState(employer?.phone || '')
  const [address, setAddress] = useState(employer?.address || '')
  const [industry, setIndustry] = useState(employer?.industry || '')
  const [companySize, setCompanySize] = useState(employer?.companySize || '')
  const [employerType, setEmployerType] = useState<EmployerTypeOption>(employer?.type ?? 'COMPANY')
  // HR Contact Information
  const [hrName, setHrName] = useState(employer?.hrName || '')
  const [hrEmail, setHrEmail] = useState(employer?.hrEmail || '')
  const [hrTitle, setHrTitle] = useState(employer?.hrTitle || '')
  const [hrWhatsPhone, setHrWhatsPhone] = useState(employer?.hrWhatsPhone || '')
  const [image, setImage] = useState<File | null>(null)
  const [message, setMessage] = useState('')
  const [currentImageUrl, setCurrentImageUrl] = useState(employer?.imageUrl || null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const typeOptions: Array<{ value: EmployerTypeOption; title: string; description: string }> = [
    {
      value: 'COMPANY',
      title: 'Direct Employer',
      description: 'You hire talent for your own organization.',
    },
    {
      value: 'AGENCY',
      title: 'Recruitment Agency',
      description: 'You post roles on behalf of client companies.',
    },
  ]
  const fileInputRef = useRef<HTMLInputElement>(null)

  const normalizedStatus = employer?.approved
    ? 'approved'
    : (approvalStatus ?? employer?.approvalStatus ?? (awaitingApproval ? 'pending' : 'approved'))?.toLowerCase()
  const rejectionCopy = rejectionReason ?? employer?.rejectionReason ?? null
  const rejectedTimestamp = rejectedAt ?? employer?.rejectedAt ?? null
  const showPendingBanner = normalizedStatus === 'pending' && !rejectionCopy

  useEffect(() => {
    setRequiresCompletion(needsCompletion)
    if (needsCompletion) {
      setIsEditing(true)
    }
  }, [needsCompletion])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setMessage('')
    setIsSubmitting(true)
    try {
      const values = {
        companyName,
        email,
        companyDescription,
        website,
        phone,
        address,
        industry,
        companySize,
        hrName,
        hrEmail,
        hrTitle,
        hrWhatsPhone,
      }

      const missingEntry = Object.entries(values).find(([, value]) => !value.trim())
      if (missingEntry) {
        setMessage('Please fill out all profile fields before saving.')
        setIsSubmitting(false)
        return
      }

      const formData = new FormData()
      formData.append('companyName', values.companyName.trim())
      formData.append('email', values.email.trim())
      formData.append('companyDescription', values.companyDescription.trim())
      formData.append('website', values.website.trim())
      formData.append('phone', values.phone.trim())
      formData.append('address', values.address.trim())
      formData.append('industry', values.industry.trim())
      formData.append('companySize', values.companySize.trim())
      // HR Contact Information
      formData.append('hrName', values.hrName.trim())
      formData.append('hrEmail', values.hrEmail.trim())
      formData.append('hrTitle', values.hrTitle.trim())
      formData.append('hrWhatsPhone', values.hrWhatsPhone.trim())
      formData.append('type', employerType)
      if (image) {
        formData.append('image', image)
      }
      const res = await fetch('/api/employer/profile', {
        method: 'PUT',
        body: formData
      })
      if (res.ok) {
        const data = await res.json()
        setCurrentImageUrl(data.employer?.imageUrl || null)
        const wasCompletingProfile = requiresCompletion
        if (wasCompletingProfile) {
          setRequiresCompletion(false)
        } else {
          setMessage('Profile updated successfully!')
        }
        setIsEditing(false)
      } else {
        const data = await res.json()
        setMessage(data.error || 'Failed to update profile.')
      }
    } catch (error) {
      console.error('Error updating profile:', error)
      setMessage('Network error. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    setCompanyName(employer?.companyName || '')
    setEmail(employer?.email || '')
    setCompanyDescription(employer?.companyDescription || '')
    setWebsite(employer?.website || '')
    setPhone(employer?.phone || '')
    setAddress(employer?.address || '')
    setIndustry(employer?.industry || '')
    setCompanySize(employer?.companySize || '')
    setEmployerType(employer?.type ?? 'COMPANY')
    // HR Contact Information
    setHrName(employer?.hrName || '')
    setHrEmail(employer?.hrEmail || '')
    setHrTitle(employer?.hrTitle || '')
    setHrWhatsPhone(employer?.hrWhatsPhone || '')
    setImage(null)
    setMessage('')
    setIsEditing(false)
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImage(file)
      // Create a preview URL for the new image
      const previewUrl = URL.createObjectURL(file)
      setCurrentImageUrl(previewUrl)
    }
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="heading-lg text-foreground">{title}</h2>
        {showEdit && !isEditing && !requiresCompletion && (
          <button
            onClick={() => setIsEditing(true)}
            className="btn btn-outline btn-md flex items-center gap-2"
          >
            <Edit className="w-4 h-4" />
            Edit Profile
          </button>
        )}
      </div>

      {normalizedStatus === 'rejected' && (
        <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4">
          <AlertCircle className="w-5 h-5 text-destructive mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-destructive">Your employer application was rejected.</p>
            {rejectionCopy && (
              <p className="text-sm text-destructive mt-2 whitespace-pre-wrap break-words">{rejectionCopy}</p>
            )}
            {rejectedTimestamp && (
              <p className="text-xs text-destructive/80 mt-2">Updated {new Date(rejectedTimestamp).toLocaleString()}</p>
            )}
            <p className="text-xs text-destructive/80 mt-2">
              Please update your profile details and contact support if you believe this was in error.
            </p>
          </div>
        </div>
      )}

      {message && (
        <div className={`p-4 rounded-lg ${
          message.includes('success')
            ? 'bg-green-50 text-green-700 border border-green-200'
            : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          <div className="flex items-center gap-2">
            {message.includes('success') ? (
              <Save className="w-4 h-4" />
            ) : (
              <X className="w-4 h-4" />
            )}
            <span className="text-sm">{message}</span>
          </div>
        </div>
      )}

      {requiresCompletion && (
        <div className="p-4 rounded-lg border border-primary/20 bg-primary/10 text-primary flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          <span className="text-sm text-foreground">
            Please complete your company profile. Once all details are submitted, an administrator will review and approve your account.
          </span>
        </div>
      )}
      {!requiresCompletion && showPendingBanner && (
        <div className="p-4 rounded-lg border border-secondary/20 bg-secondary/10 text-secondary flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          <span className="text-sm text-foreground">
            Your profile has been submitted and is awaiting admin approval. We will notify you once your account is activated.
          </span>
        </div>
      )}

      {!isEditing ? (
        /* View Mode */
        <div className="card p-6">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Company Logo */}
            <div className="flex-shrink-0">
              <div className="relative">
                <div className="flex h-24 w-24 items-center justify-center rounded-xl border border-border bg-background shadow-sm p-2">
                  {currentImageUrl ? (
                    <img
                      src={currentImageUrl.includes('loremflickr.com') ? '/default-company-logo.png' : currentImageUrl}
                      alt="Company Logo"
                      className="h-full w-full rounded-lg object-contain"
                      onError={(e) => {
                        e.currentTarget.src = '/default-company-logo.png'
                      }}
                    />
                  ) : (
                    <Building className="w-12 h-12 text-primary" />
                  )}
                </div>
              </div>
            </div>

            {/* Company Info */}
            <div className="flex-1 space-y-4">
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">{companyName}</h3>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="w-4 h-4" />
                  <span>{email}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${employerType === 'AGENCY' ? 'border-accent/40 bg-accent/10 text-accent' : 'border-primary/40 bg-primary/10 text-primary'}`}
                  >
                    {employerType === 'AGENCY' ? 'Recruitment agency' : 'Direct employer'}
                  </span>
                  {employer?.approved && (
                    <span className="flex items-center gap-1 text-xs text-green-600">
                      <CheckCircle className="w-4 h-4" />
                      Verified
                    </span>
                  )}
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  About Company
                </h4>
                <p className="text-muted-foreground leading-relaxed">
                  {companyDescription || 'No description provided. Add information about your company to attract more candidates.'}
                </p>
              </div>

              {/* Additional Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-border">
                <div>
                  <span className="text-sm font-medium text-foreground">Industry:</span>
                  <p className="text-muted-foreground">{industry || 'Not specified'}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-foreground">Company Size:</span>
                  <p className="text-muted-foreground">{companySize || 'Not specified'}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-foreground">Website:</span>
                  <p className="text-muted-foreground">
                    {website ? (
                      <a href={website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                        {website}
                      </a>
                    ) : 'Not provided'}
                  </p>
                </div>
                <div>
                  <span className="text-sm font-medium text-foreground">Phone:</span>
                  <p className="text-muted-foreground">{phone || 'Not provided'}</p>
                </div>
                <div className="md:col-span-2">
                  <span className="text-sm font-medium text-foreground">Address:</span>
                  <p className="text-muted-foreground">{address || 'Not provided'}</p>
                </div>
              </div>

              {(hrName || hrEmail || hrTitle || hrWhatsPhone) && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4 border-t border-border">
                  <div>
                    <span className="text-sm font-medium text-foreground">HR Contact</span>
                    <p className="text-muted-foreground">{hrName || 'Not provided'}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-foreground">HR Email</span>
                    <p className="text-muted-foreground">
                      {hrEmail ? (
                        <a href={`mailto:${hrEmail}`} className="text-primary hover:underline">
                          {hrEmail}
                        </a>
                      ) : 'Not provided'}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-foreground">HR Title</span>
                    <p className="text-muted-foreground">{hrTitle || 'Not provided'}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-foreground">HR WhatsApp Phone</span>
                    <p className="text-muted-foreground">{hrWhatsPhone || 'Not provided'}</p>
                  </div>
                </div>
              )}

              {/* Stats */}
              <div className="pt-4 border-t border-border">
                <h4 className="font-semibold text-foreground mb-3">Company Stats</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold text-foreground">{employer.jobs?.length || 0}</div>
                    <div className="text-sm text-muted-foreground">Active Jobs</div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold text-foreground">
                      {(employer.jobs || []).reduce((acc, job) => acc + (job._count?.applications || 0), 0)}
                    </div>
                    <div className="text-sm text-muted-foreground">Total Applications</div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold text-foreground">{employer.phoenixFlames}</div>
                    <div className="text-sm text-muted-foreground">Phoenix Flames</div>
                  </div>
                  {employer.phoenixFlames === 0 && (
                    <div className="text-center p-3 bg-red-100 text-red-700 rounded-lg col-span-2">
                      <p className="font-semibold">Out of Flames!</p>
                      <p className="text-sm">Purchase more to post new jobs.</p>
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>
      ) : (
        /* Edit Mode */
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Logo Upload Card */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Company Logo</h3>
            <div className="flex items-center gap-6">
              <div className="relative">
                <div className="flex h-24 w-24 items-center justify-center rounded-xl border border-border bg-background shadow-sm p-2">
                  {currentImageUrl ? (
                    <img
                      src={currentImageUrl.includes('loremflickr.com') ? '/default-company-logo.png' : currentImageUrl}
                      alt="Company Logo"
                      className="h-full w-full rounded-lg object-contain"
                      onError={(e) => {
                        e.currentTarget.src = '/default-company-logo.png'
                      }}
                    />
                  ) : (
                    <Building className="w-12 h-12 text-primary" />
                  )}
                </div>
                <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <Camera className="w-4 h-4 text-white" />
                </div>
              </div>

              <div className="flex-1">
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleImageChange}
                  className="hidden"
                  id="imageInput"
                />
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn btn-outline btn-md flex items-center gap-2"
                  >
                    <Upload className="w-4 h-4" />
                    {currentImageUrl ? 'Change Logo' : 'Upload Logo'}
                  </button>
                  {image && (
                    <p className="text-sm text-muted-foreground">
                      Selected: <span className="font-medium text-foreground">{image.name}</span>
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Recommended: Square image, 500x500px, PNG or JPG
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Company Details Card */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Company Information</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2" htmlFor="companyName">
                  Company Name *
                </label>
                <input
                  id="companyName"
                  type="text"
                  value={companyName}
                  onChange={e => setCompanyName(e.target.value)}
                  required
                  className="input"
                  placeholder="Enter your company name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2" htmlFor="email">
                  Email Address *
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  className="input"
                  placeholder="company@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Employer type *
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {typeOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setEmployerType(option.value)}
                      className={`rounded-2xl border p-4 text-left transition ${
                        employerType === option.value
                          ? 'border-primary bg-primary/10 text-foreground shadow-sm'
                          : 'border-border text-muted-foreground hover:border-primary/40'
                      }`}
                    >
                      <p className="font-semibold text-foreground">{option.title}</p>
                      <p className="text-xs mt-1">{option.description}</p>
                    </button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Agencies can showcase their client company on job posts via the “Hiring for” field.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2" htmlFor="companyDescription">
                  Company Description
                </label>
                <textarea
                  id="companyDescription"
                  value={companyDescription}
                  onChange={e => setCompanyDescription(e.target.value)}
                  className="input resize-none"
                  required
                  rows={4}
                  placeholder="Describe your company, culture, mission, and what makes you a great place to work..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2" htmlFor="industry">
                    Industry
                  </label>
                  <input
                    id="industry"
                    type="text"
                    value={industry}
                    onChange={e => setIndustry(e.target.value)}
                    className="input"
                    required
                    placeholder="e.g., Technology, Healthcare"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2" htmlFor="companySize">
                    Company Size
                  </label>
                  <input
                    id="companySize"
                    type="text"
                    value={companySize}
                    onChange={e => setCompanySize(e.target.value)}
                    className="input"
                    required
                    placeholder="e.g., 50-100 employees"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2" htmlFor="website">
                    Website
                  </label>
                  <input
                  id="website"
                  type="url"
                  value={website}
                  onChange={e => setWebsite(e.target.value)}
                  className="input"
                  required
                  placeholder="https://www.company.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2" htmlFor="phone">
                  Phone Number
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="input"
                  required
                  placeholder="+1 (555) 123-4567"
                />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2" htmlFor="hrName">
                    HR Contact Name
                  </label>
                <input
                  id="hrName"
                  type="text"
                  value={hrName}
                  onChange={e => setHrName(e.target.value)}
                  className="input"
                  required
                  placeholder="Full name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2" htmlFor="hrEmail">
                  HR Email
                </label>
                <input
                  id="hrEmail"
                  type="email"
                  value={hrEmail}
                  onChange={e => setHrEmail(e.target.value)}
                  className="input"
                  required
                  placeholder="hr@company.com"
                />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2" htmlFor="hrTitle">
                    HR Title
                  </label>
                <input
                  id="hrTitle"
                  type="text"
                  value={hrTitle}
                  onChange={e => setHrTitle(e.target.value)}
                  className="input"
                  required
                  placeholder="HR Manager"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2" htmlFor="hrWhatsPhone">
                    HR WhatsApp Phone
                  </label>
                  <input
                    id="hrWhatsPhone"
                    type="tel"
                    value={hrWhatsPhone}
                    onChange={(e) => setHrWhatsPhone(e.target.value)}
                    className="input"
                    required
                    placeholder="+961 70 000 000"
                  />
                </div>
              </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2" htmlFor="address">
                Company Address
              </label>
                <textarea
                  id="address"
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  className="input resize-none"
                  required
                  rows={3}
                  placeholder="Enter your company address"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 justify-end">
            {!requiresCompletion && (
              <button
                type="button"
                onClick={handleCancel}
                className="btn btn-outline btn-md flex items-center gap-2"
                disabled={isSubmitting}
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary btn-md flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {requiresCompletion ? (isSubmitting ? 'Submitting...' : 'Submit Profile for Review') : (isSubmitting ? 'Saving...' : 'Save Changes')}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
