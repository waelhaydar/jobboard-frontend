'use client'

import { useState, useEffect, type ChangeEvent, type FocusEvent } from 'react'
import { useRouter } from 'next/navigation'
import {
  Briefcase,
  MapPin,
  DollarSign,
  Gift,
  ChevronRight,
  ChevronLeft,
  Check,
  AlertCircle,
  Info
} from 'lucide-react'
import type { EmployerType } from '@prisma/client'

interface Job {
  id: string;
  title: string;
  description: string;
  jobIntro?: string;
  keyResponsibilities?: string;
  requirements?: string;
  location: string;
  jobType?: string;
  experience?: string;
  requiredYearsExperience?: number | null;
  requiredEducationLevel?: string | null;
  requiredCareerLevel?: string | null;
  category?: string;
  hiringFrom?: string;
  hiringForCompany?: string | null;
  basicMonthlySalaryUSD?: number;
  transportation?: boolean;
  accommodation?: boolean;
  freeMeals?: boolean;
  bonuses?: boolean;
  companyCar?: boolean;
  status?: string;
}

interface JobPostFormProps {
  employerId: number;
  employerType: EmployerType;
  job?: Job;
  onSuccess?: () => void;
  onCancel?: () => void;
  phoenixFlames: number;
}

const EDUCATION_LABELS: Record<string, string> = {
  HIGH_SCHOOL: 'High school or equivalent',
  DIPLOMA: 'Diploma / Certificate',
  ASSOCIATE: 'Associate degree',
  BACHELOR: "Bachelor's degree",
  MASTERS: "Master's degree",
  PHD: 'Doctorate / PhD',
}

const CAREER_LEVEL_LABELS: Record<string, string> = {
  JUNIOR: 'Junior / Entry',
  MID: 'Mid-level',
  SENIOR: 'Senior / Leadership',
}

const formatEducationRequirement = (value: string) => EDUCATION_LABELS[value] ?? value
const formatCareerRequirement = (value: string) => CAREER_LEVEL_LABELS[value] ?? value
const formatRequiredYears = (value: string) => {
  if (!value) return 'Not specified'
  const years = Number(value)
  if (!Number.isFinite(years)) return value
  return `${years} year${years === 1 ? '' : 's'}`
}

export default function JobPostForm({ employerId, employerType, job, onSuccess, phoenixFlames }: JobPostFormProps) {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    title: job?.title || '',
    jobIntro: job?.description ? job.description.split('\n\n')[0] || '' : '',
    keyResponsibilities: job?.description ? job.description.split('\n\n')[1] || '' : '',
    requirements: job?.description ? job.description.split('\n\n')[2] || '' : '',
    location: job?.location || '',
    jobType: job?.jobType || 'FULL_TIME',
    experience: job?.experience || 'ENTRY_LEVEL',
    requiredYearsExperience: job?.requiredYearsExperience?.toString() || '',
    requiredEducationLevel: job?.requiredEducationLevel || '',
    requiredCareerLevel: job?.requiredCareerLevel || '',
    category: job?.category || 'FOOD_RETAIL',
    hiringFrom: job?.hiringFrom || '',
    hiringForCompany: job?.hiringForCompany || '',
    basicMonthlySalaryUSD: job?.basicMonthlySalaryUSD || '',
    status: job?.status || 'ACTIVE',
    transportation: job?.transportation || false,
    accommodation: job?.accommodation || false,
    freeMeals: job?.freeMeals || false,
    bonuses: job?.bonuses || false,
    companyCar: job?.companyCar || false
  })
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isAgency = employerType === 'AGENCY'

  const steps = [
    { id: 1, title: 'Job Details', icon: Briefcase, description: 'Basic job information' },
    { id: 2, title: 'Location & Salary', icon: MapPin, description: 'Location and compensation' },
    { id: 3, title: 'Benefits', icon: Gift, description: 'Perks and benefits' },
    { id: 4, title: 'Review', icon: Check, description: 'Review and submit' }
  ]

  const totalSteps = steps.length

  const autoResizeTextarea = (element: HTMLTextAreaElement, minHeight = 160) => {
    if (!element) return
    element.style.height = 'auto'
    element.style.height = `${Math.max(element.scrollHeight, minHeight)}px`
  }

  const handleTextareaFocus = (event: FocusEvent<HTMLTextAreaElement>) => {
    autoResizeTextarea(event.currentTarget)
  }

  const handleTextareaBlur = (event: FocusEvent<HTMLTextAreaElement>) => {
    if (!event.currentTarget.value.trim()) {
      event.currentTarget.style.height = ''
    }
  }

  useEffect(() => {
    if (job) {
      // Use database fields directly if available, otherwise parse from description
      let jobIntro = job.jobIntro || ''
      let keyResponsibilities = job.keyResponsibilities || ''
      let requirements = job.requirements || ''

      // Fallback to parsing description if database fields are empty
      if (!jobIntro && !keyResponsibilities && !requirements) {
        const desc = job.description || ''
        const sections = desc.split(/\n\n(?=Key Responsibilities:|Requirements:)/)

        if (sections.length >= 1) {
          const firstSection = sections[0]
          if (firstSection.includes('Job Intro:')) {
            jobIntro = firstSection.replace('Job Intro:', '').trim()
          } else {
            jobIntro = firstSection.trim()
          }
        }

        if (sections.length >= 2) {
          const secondSection = sections[1]
          if (secondSection.includes('Key Responsibilities:')) {
            keyResponsibilities = secondSection.replace('Key Responsibilities:', '').trim()
          }
        }

        if (sections.length >= 3) {
          const thirdSection = sections[2]
          if (thirdSection.includes('Requirements:')) {
            requirements = thirdSection.replace('Requirements:', '').trim()
          }
        }

        // If no headers found, try old format
        if (!keyResponsibilities && !requirements) {
          const parts = desc.split('\n\n')
          jobIntro = parts[0] || ''
          keyResponsibilities = parts[1] || ''
          requirements = parts[2] || ''
        }
      }

      setFormData({
        title: job.title,
        jobIntro,
        keyResponsibilities,
        requirements,
        location: job.location || '',
        jobType: job.jobType || 'FULL_TIME',
        experience: job.experience || 'ENTRY_LEVEL',
        requiredYearsExperience: job.requiredYearsExperience?.toString() || '',
        requiredEducationLevel: job.requiredEducationLevel || '',
        requiredCareerLevel: job.requiredCareerLevel || '',
        category: job.category || 'FOOD_RETAIL',
        hiringFrom: job.hiringFrom || '',
        hiringForCompany: job.hiringForCompany || '',
        basicMonthlySalaryUSD: job.basicMonthlySalaryUSD || '',
        status: job.status || 'ACTIVE',
        transportation: job.transportation || false,
        accommodation: job.accommodation || false,
        freeMeals: job.freeMeals || false,
        bonuses: job.bonuses || false,
        companyCar: job.companyCar || false
      })
    }
  }, [job])

  const updateFormData = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleTextareaChange = (field: 'jobIntro' | 'keyResponsibilities' | 'requirements') => (
    event: ChangeEvent<HTMLTextAreaElement>
  ) => {
    const { value } = event.currentTarget
    updateFormData(field, value)
    autoResizeTextarea(event.currentTarget)
  }

  useEffect(() => {
    const fields = ['jobIntro', 'keyResponsibilities', 'requirements'] as const
    fields.forEach((field) => {
      const element = document.getElementById(`${field}-textarea`) as HTMLTextAreaElement | null
      if (element && formData[field]) {
        autoResizeTextarea(element)
      }
    })
  }, [formData.jobIntro, formData.keyResponsibilities, formData.requirements])

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const validateStep = (step: number) => {
    switch (step) {
      case 1:
        return (
          formData.title.trim() &&
          (formData.jobIntro.trim() || formData.keyResponsibilities.trim() || formData.requirements.trim()) &&
          formData.requiredEducationLevel.trim() &&
          formData.requiredCareerLevel.trim() &&
          formData.requiredYearsExperience.trim()
        )
      case 2:
        return (
          Boolean(formData.location.trim()) &&
          Boolean(formData.jobType) &&
          (!isAgency || Boolean(formData.hiringForCompany.trim()))
        )
      case 3:
        return true // Benefits are optional
      case 4:
        return true
      default:
        return false
    }
  }

  const handleSubmit = async () => {
    if (job === undefined && phoenixFlames <= 0) {
      setMessage('You have no Phoenix Flames left to post a new job. Please purchase more to continue.');
      return;
    }
    setIsSubmitting(true)
    try {
      const descriptionParts = []
      if (formData.jobIntro.trim()) {
        descriptionParts.push(`Job Intro:\n${formData.jobIntro}`)
      }
      if (formData.keyResponsibilities.trim()) {
        descriptionParts.push(`Key Responsibilities:\n${formData.keyResponsibilities}`)
      }
      if (formData.requirements.trim()) {
        descriptionParts.push(`Requirements:\n${formData.requirements}`)
      }
      const description = descriptionParts.join('\n\n')

      const submitData = new FormData()
      submitData.append('title', formData.title)
      submitData.append('description', description)
      submitData.append('jobIntro', formData.jobIntro)
      submitData.append('keyResponsibilities', formData.keyResponsibilities)
      submitData.append('requirements', formData.requirements)
      submitData.append('location', formData.location)
      submitData.append('jobType', formData.jobType)
      submitData.append('experience', formData.experience)
      submitData.append('category', formData.category)
      submitData.append('hiringFrom', formData.hiringFrom)
      submitData.append('hiringForCompany', isAgency ? formData.hiringForCompany : '')
      submitData.append('basicMonthlySalaryUSD', formData.basicMonthlySalaryUSD.toString())
      submitData.append('status', formData.status)
      submitData.append('transportation', formData.transportation.toString())
      submitData.append('accommodation', formData.accommodation.toString())
      submitData.append('freeMeals', formData.freeMeals.toString())
      submitData.append('bonuses', formData.bonuses.toString())
      submitData.append('companyCar', formData.companyCar.toString())
      submitData.append('requiredYearsExperience', formData.requiredYearsExperience)
      submitData.append('requiredEducationLevel', formData.requiredEducationLevel)
      submitData.append('requiredCareerLevel', formData.requiredCareerLevel)

      const url = job ? `/api/employer/jobs/${job.id}` : '/api/employer/jobs'
      const method = job ? 'PUT' : 'POST'
      const res = await fetch(url, { method, body: submitData })

      if (res.ok) {
        const data = await res.json()
        setMessage(job ? 'Job updated successfully!' : 'Job post created successfully!')

        if (!job && data.job) {
          router.push(`/jobs/${data.job.slug}`)
          return
        }

        if (!job) {
          setFormData({
            title: '',
            jobIntro: '',
            keyResponsibilities: '',
            requirements: '',
            location: '',
            jobType: 'FULL_TIME',
            experience: 'ENTRY_LEVEL',
            requiredYearsExperience: '',
            requiredEducationLevel: '',
            requiredCareerLevel: '',
            category: 'FOOD_RETAIL',
            hiringFrom: '',
            hiringForCompany: '',
            basicMonthlySalaryUSD: '',
            status: 'ACTIVE',
            transportation: false,
            accommodation: false,
            freeMeals: false,
            bonuses: false,
            companyCar: false
          })
        } else {
          onSuccess?.()
        }
      } else {
        const data = await res.json()
        setMessage(data.error || `Failed to ${job ? 'update' : 'create'} job post.`)
      }
    } catch (error) {
      console.error(`Error ${job ? 'updating' : 'creating'} job post:`, error)
      setMessage('Network error. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Job Title *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => updateFormData('title', e.target.value)}
                className="input text-lg"
                placeholder="e.g. Senior Software Engineer"
                required
              />
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Job Intro
                </label>
                <textarea
                  id="jobIntro-textarea"
                  value={formData.jobIntro}
                  onChange={handleTextareaChange('jobIntro')}
                  onFocus={handleTextareaFocus}
                  onBlur={handleTextareaBlur}
                  rows={6}
                  className="input resize-none overflow-hidden"
                  placeholder="Brief introduction to the role and company..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Key Responsibilities
                </label>
                <textarea
                  id="keyResponsibilities-textarea"
                  value={formData.keyResponsibilities}
                  onChange={handleTextareaChange('keyResponsibilities')}
                  onFocus={handleTextareaFocus}
                  onBlur={handleTextareaBlur}
                  rows={6}
                  className="input resize-none overflow-hidden"
                  placeholder="Main duties and responsibilities..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Requirements
                </label>
                <textarea
                  id="requirements-textarea"
                  value={formData.requirements}
                  onChange={handleTextareaChange('requirements')}
                  onFocus={handleTextareaFocus}
                  onBlur={handleTextareaBlur}
                  rows={6}
                  className="input resize-none overflow-hidden"
                  placeholder="Skills, experience, and qualifications needed..."
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Required experience (years) *
                </label>
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={formData.requiredYearsExperience}
                  onChange={(e) => updateFormData('requiredYearsExperience', e.target.value)}
                  className="input"
                  placeholder="e.g. 3"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Required education *
                </label>
                <select
                  value={formData.requiredEducationLevel}
                  onChange={(e) => updateFormData('requiredEducationLevel', e.target.value)}
                  className="input"
                  required
                >
                  <option value="">Select education level</option>
                  <option value="HIGH_SCHOOL">High school or equivalent</option>
                  <option value="DIPLOMA">Diploma / Certificate</option>
                  <option value="ASSOCIATE">Associate degree</option>
                  <option value="BACHELOR">Bachelor's degree</option>
                  <option value="MASTERS">Master's degree</option>
                  <option value="PHD">Doctorate / PhD</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Required career level *
                </label>
                <select
                  value={formData.requiredCareerLevel}
                  onChange={(e) => updateFormData('requiredCareerLevel', e.target.value)}
                  className="input"
                  required
                >
                  <option value="">Select career level</option>
                  <option value="JUNIOR">Junior / Entry</option>
                  <option value="MID">Mid-level</option>
                  <option value="SENIOR">Senior / Leadership</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Job Category
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => updateFormData('category', e.target.value)}
                  className="input"
                >
                  <option value="FOOD_RETAIL">Food Retail</option>
                  <option value="FASHION_RETAIL">Fashion Retail</option>
                  <option value="AUTOMOTIVE_RETAIL">Automotive Retail</option>
                  <option value="RESTAURANTS">Restaurants</option>
                  <option value="HOTELS">Hotels</option>
                  <option value="ELECTRONICS">Electronics</option>
                  <option value="HOME_DIY">Home & DIY</option>
                  <option value="SCHOOLS">Schools</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Experience Level
                </label>
                <select
                  value={formData.experience}
                  onChange={(e) => updateFormData('experience', e.target.value)}
                  className="input"
                >
                  <option value="ENTRY_LEVEL">Entry Level</option>
                  <option value="ASSOCIATE">Associate</option>
                  <option value="MID_SENIOR_LEVEL">Mid Senior Level</option>
                  <option value="DIRECTOR">Director</option>
                  <option value="EXECUTIVE">Executive</option>
                </select>
              </div>
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Location *
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => updateFormData('location', e.target.value)}
                  className="input"
                  placeholder="City, Country"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Job Type *
                </label>
                <select
                  value={formData.jobType}
                  onChange={(e) => updateFormData('jobType', e.target.value)}
                  className="input"
                >
                  <option value="FULL_TIME">Full Time</option>
                  <option value="PART_TIME">Part Time</option>
                  <option value="CONTRACT">Contract</option>
                  <option value="REMOTE">Remote</option>
                  <option value="HYBRID">Hybrid</option>
                  <option value="ONLINE">Online</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Hiring From
                </label>
                <input
                  type="text"
                  value={formData.hiringFrom}
                  onChange={(e) => updateFormData('hiringFrom', e.target.value)}
                  className="input"
                  placeholder="Country or region"
                />
                {formData.hiringFrom && formData.hiringFrom.toLowerCase() !== 'lebanon' && (
                  <div className="flex items-center gap-2 mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <AlertCircle className="w-4 h-4 text-yellow-600" />
                    <span className="text-sm text-yellow-800">Visa sponsorship may be required</span>
                  </div>
                )}
              </div>

              {isAgency && (
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Hiring For (client company) *
                  </label>
                  <input
                    type="text"
                    value={formData.hiringForCompany}
                    onChange={(e) => updateFormData('hiringForCompany', e.target.value)}
                    className="input"
                    placeholder="Client company name"
                    required={isAgency}
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    Displayed to candidates as “Hiring for {formData.hiringForCompany || 'Client company'}”.
                  </p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Monthly Salary (USD)
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <input
                    type="number"
                    value={formData.basicMonthlySalaryUSD}
                    onChange={(e) => updateFormData('basicMonthlySalaryUSD', e.target.value)}
                    className="input pl-10"
                    placeholder="0"
                    min="0"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Job Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => updateFormData('status', e.target.value)}
                className="input"
              >
                <option value="ACTIVE">Active</option>
                <option value="CLOSED">Closed</option>
                <option value="FILLED">Filled</option>
                <option value="LIMIT_REACHED">Limit Reached</option>
              </select>
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Benefits & Perks</h3>
              <p className="text-muted-foreground mb-6">Select all that apply to make your job posting more attractive</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { key: 'transportation', label: 'Transportation Allowance', icon: '🚗' },
                  { key: 'accommodation', label: 'Housing/Accommodation', icon: '🏠' },
                  { key: 'freeMeals', label: 'Free Meals', icon: '🍽️' },
                  { key: 'bonuses', label: 'Performance Bonuses', icon: '💰' },
                  { key: 'companyCar', label: 'Company Car', icon: '🚙' }
                ].map((benefit) => (
                  <label
                    key={benefit.key}
                    className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
                      formData[benefit.key as keyof typeof formData]
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={formData[benefit.key as keyof typeof formData] as boolean}
                      onChange={(e) => updateFormData(benefit.key, e.target.checked)}
                      className="sr-only"
                    />
                    <span className="text-2xl mr-4">{benefit.icon}</span>
                    <span className="text-foreground font-medium">{benefit.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Check className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">Review Your Job Posting</h3>
              <p className="text-muted-foreground">Please review all information before submitting</p>
            </div>

            <div className="space-y-4">
              <div className="card p-6">
                <h4 className="font-semibold text-foreground mb-3">Job Details</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Title:</span>
                    <span className="font-medium text-foreground">{formData.title}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Type:</span>
                    <span className="font-medium text-foreground">{formData.jobType.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Experience:</span>
                    <span className="font-medium text-foreground">{formData.experience.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Required experience:</span>
                    <span className="font-medium text-foreground">{formatRequiredYears(formData.requiredYearsExperience)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Required education:</span>
                    <span className="font-medium text-foreground">
                      {formData.requiredEducationLevel ? formatEducationRequirement(formData.requiredEducationLevel) : 'Not specified'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Required career level:</span>
                    <span className="font-medium text-foreground">
                      {formData.requiredCareerLevel ? formatCareerRequirement(formData.requiredCareerLevel) : 'Not specified'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Location:</span>
                    <span className="font-medium text-foreground">{formData.location || 'Not specified'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Hiring from:</span>
                    <span className="font-medium text-foreground">{formData.hiringFrom || 'Not specified'}</span>
                  </div>
                  {isAgency && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Hiring for:</span>
                      <span className="font-medium text-foreground">
                        {formData.hiringForCompany || 'Client company not provided'}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Salary:</span>
                    <span className="font-medium text-foreground">
                      {formData.basicMonthlySalaryUSD ? `$${formData.basicMonthlySalaryUSD}/month` : 'Not specified'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="card p-6">
                <h4 className="font-semibold text-foreground mb-3">Description</h4>
                <div className="text-foreground text-sm leading-relaxed space-y-3">
                  {formData.jobIntro && (
                    <div>
                      <span className="text-foreground">Job Intro:</span>
                      <p>{formData.jobIntro}</p>
                    </div>
                  )}
                  {formData.keyResponsibilities && (
                    <div>
                      <span className="text-foreground">Key Responsibilities:</span>
                      <p>{formData.keyResponsibilities}</p>
                    </div>
                  )}
                  {formData.requirements && (
                    <div>
                      <span className="text-foreground">Requirements:</span>
                      <p>{formData.requirements}</p>
                    </div>
                  )}
                  {!formData.jobIntro && !formData.keyResponsibilities && !formData.requirements && (
                    <p className="text-muted-foreground">No description provided</p>
                  )}
                </div>
              </div>

              <div className="card p-6">
                <h4 className="font-semibold text-foreground mb-3">Benefits</h4>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(formData).map(([key, value]) => {
                    if (key.includes('transportation') || key.includes('accommodation') ||
                        key.includes('freeMeals') || key.includes('bonuses') || key.includes('companyCar')) {
                      if (value) {
                        const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())
                        return (
                          <span key={key} className="badge badge-primary">
                            {label}
                          </span>
                        )
                      }
                    }
                    return null
                  })}
                  {!(formData.transportation || formData.accommodation || formData.freeMeals || formData.bonuses || formData.companyCar) && (
                    <span className="text-muted-foreground text-sm">No benefits selected</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="w-full max-w-3xl mx-auto p-6">
      {/* Progress Header */}
      <div className="mb-8">
        <div className="flex flex-wrap items-center justify-center gap-6 mb-6">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center gap-4">
              <div className={`flex shrink-0 items-center justify-center w-12 h-12 rounded-full border-2 transition-colors ${
                step.id < currentStep
                  ? 'bg-primary border-primary text-white'
                  : step.id === currentStep
                  ? 'border-primary text-primary bg-primary/10'
                  : 'border-border text-muted-foreground'
              }`}>
                {step.id < currentStep ? (
                  <Check className="w-6 h-6" />
                ) : (
                  <step.icon className="w-6 h-6" />
                )}
              </div>
              {index < steps.length - 1 && (
                <div className={`hidden md:block md:h-0.5 md:min-w-[3rem] md:flex-1 ${
                  step.id < currentStep ? 'bg-primary' : 'bg-border'
                }`} />
              )}
            </div>
          ))}
        </div>

        <div className="text-center">
          <h2 className="heading-lg mb-2">
            {steps[currentStep - 1].title}
          </h2>
          <p className="text-muted-foreground">{steps[currentStep - 1].description}</p>
        </div>
      </div>

      {/* Step Content */}
      <div className="card p-8 mb-8">
        {renderStepContent()}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={prevStep}
          disabled={currentStep === 1}
          className={`btn btn-md btn-outline ${currentStep === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </button>

        <div className="flex items-center gap-4">
          {message && (
            <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
              message.includes('success')
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
              {message.includes('success') ? (
                <Check className="w-4 h-4" />
              ) : (
                <AlertCircle className="w-4 h-4" />
              )}
              <span className="text-sm">{message}</span>
            </div>
          )}

          {currentStep < totalSteps ? (
            <button
              onClick={nextStep}
              disabled={!validateStep(currentStep)}
              className={`btn btn-md btn-primary ${!validateStep(currentStep) ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || !validateStep(currentStep)}
              className={`btn btn-md btn-primary ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isSubmitting ? 'Updating...' : job ? 'Update Job' : 'Create Job'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

