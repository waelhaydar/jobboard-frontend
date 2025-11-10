'use client'

import React, { useMemo, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { formatDistanceToNow } from 'date-fns'
import ApplicationForm from './ApplicationForm'
import JobPostForm from '../../employer/JobPostForm'
import EmployerProfileCard from '../../../components/EmployerProfileCard'
import JobCard from '../../../components/JobCard'
import ThankYouPage from './ThankYouPage'
import { useAuthModal } from '../../../components/AuthModalContext'
import { ApplicationFormProvider } from '../../../components/ApplicationFormContext'
import {
  MapPin,
  Clock,
  DollarSign,
  Users,
  Briefcase,
  Calendar,
  Edit3,
  X,
  CheckCircle,
  AlertCircle,
  Share,
  TrendingUp,
  GraduationCap,
  UserCheck,
  ShieldCheck,
  EyeOff,
  Archive,
} from 'lucide-react'

export default function JobPageClient({ job, isLoggedIn, entity, isEmployer, applications, relatedJobs }: any) {
  const { openModal } = useAuthModal()
  const router = useRouter()
  const pathname = usePathname()
  const [isEditing, setIsEditing] = useState(false)
  const [jobActionLoading, setJobActionLoading] = useState<string | null>(null)
  const jobIsHidden = Boolean(job?.isHidden)
  const jobIsArchived = Boolean(job?.isArchived)
  const hasActiveContract = Array.isArray(job?.contracts) && job.contracts.length > 0
  const canEditJob = Boolean(isEmployer && !hasActiveContract && !jobIsArchived)
  const showEditForm = canEditJob && isEditing
  const showOwnerBanner = isEmployer && (jobIsHidden || jobIsArchived)
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://phoenixhired.com'

  const allowedEmploymentTypes = new Set([
    'FULL_TIME',
    'PART_TIME',
    'CONTRACT',
    'TEMPORARY',
    'INTERN',
    'VOLUNTEER',
    'PER_DIEM',
  ])

  const jobPostingJsonLd = useMemo(() => {
    if (!job) return null

    const employmentType = job.jobType && allowedEmploymentTypes.has(job.jobType)
      ? job.jobType
      : 'FULL_TIME'

    const salaryValue =
      job.basicMonthlySalaryUSD ??
      (typeof job.salary === 'number' ? job.salary : undefined)

    const salaryAmount = salaryValue ? Number(salaryValue) : undefined

    const baseSalary = salaryAmount
      ? {
          '@type': 'MonetaryAmount',
          currency: 'USD',
          value: {
            '@type': 'QuantitativeValue',
            value: salaryAmount,
            unitText: 'MONTH',
          },
        }
      : undefined

    const locationParts = job.location?.split(',').map((part: string) => part.trim()).filter(Boolean) ?? []
    const addressLocality = locationParts[0]
    const addressCountry = locationParts.length > 1 ? locationParts[locationParts.length - 1] : undefined
    const addressRegion = locationParts.length > 2 ? locationParts[1] : undefined

    const jobLocation = addressLocality || addressRegion || addressCountry
      ? {
          '@type': 'Place',
          address: {
            '@type': 'PostalAddress',
            ...(addressLocality && { addressLocality }),
            ...(addressRegion && { addressRegion }),
            ...(addressCountry && { addressCountry }),
          },
        }
      : undefined

    const employerWebsite = job?.employer?.website?.trim()
    const employerLogo = job?.employer?.imageUrl
      ? job.employer.imageUrl.startsWith('http')
        ? job.employer.imageUrl
        : `${siteUrl}${job.employer.imageUrl.startsWith('/') ? job.employer.imageUrl : `/${job.employer.imageUrl}`}`
      : `${siteUrl}/PhoenixHired.svg`

    const benefitLabels: string[] = []
    if (job.transportation) benefitLabels.push('Transportation allowance')
    if (job.accommodation) benefitLabels.push('Housing or accommodation provided')
    if (job.freeMeals) benefitLabels.push('Free meals')
    if (job.companyCar) benefitLabels.push('Company car')
    if (job.visaProvided) benefitLabels.push('Visa sponsorship')
    if (job.annualTicket) benefitLabels.push('Annual flight ticket')

    const incentiveCompensation = job.bonuses ? 'Performance bonuses available' : undefined
    const jobBenefits = benefitLabels.length ? benefitLabels.join(', ') : undefined

    const cleanedDescriptionSections = [job.jobIntro, job.keyResponsibilities, job.requirements, job.description]
      .filter(Boolean)
      .map((section) =>
        section!
          .replace(/(Key Responsibilities:|Requirements:|Job Intro:)/gi, '')
          .replace(/\r?\n+/g, '\n')
          .trim(),
      )
      .filter(Boolean)

    const description = cleanedDescriptionSections.join('\n\n') || job.description || ''

    return {
      '@context': 'https://schema.org',
      '@type': 'JobPosting',
      title: job.title,
      description,
      datePosted: job.createdAt ? new Date(job.createdAt).toISOString() : undefined,
      validThrough: job.endDate ? new Date(job.endDate).toISOString() : undefined,
      employmentType,
      hiringOrganization: {
        '@type': 'Organization',
        name: job?.employer?.companyName || 'PhoenixHired Employer',
        sameAs: employerWebsite || siteUrl,
        ...(employerLogo && { logo: employerLogo }),
      },
      jobLocation,
      baseSalary,
      applicantLocationRequirements: job.location || undefined,
      directApply: true,
      incentiveCompensation,
      jobBenefits,
      identifier: {
        '@type': 'PropertyValue',
        name: 'PhoenixHired',
        value: job.id,
      },
      url: `${siteUrl}/jobs/${job.slug}`,
    }
  }, [job, siteUrl])

  const isThankYouPage = pathname.endsWith('/thank-you')

  if (isThankYouPage) {
    return <ThankYouPage />
  }

  const handleJobStateChange = async (action: 'hide' | 'unhide' | 'archive' | 'unarchive') => {
    try {
      setJobActionLoading(action)
      const response = await fetch(`/api/employer/jobs/${job.id}/state`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}))
        alert(payload?.error || 'Unable to update job.')
        return
      }
      router.refresh()
    } catch (error) {
      console.error(error)
      alert('Unable to update job.')
    } finally {
      setJobActionLoading(null)
    }
  }

  const educationLabelMap: Record<string, string> = {
    HIGH_SCHOOL: 'High school or equivalent',
    DIPLOMA: 'Diploma / Certificate',
    ASSOCIATE: 'Associate degree',
    BACHELOR: "Bachelor's degree",
    MASTERS: "Master's degree",
    PHD: 'Doctorate / PhD',
  }

  const careerLevelLabelMap: Record<string, string> = {
    JUNIOR: 'Junior / Entry',
    MID: 'Mid-level',
    SENIOR: 'Senior / Leadership',
  }

  const formatRequiredYearsExperience = (value?: number | null) => {
    if (value === null || value === undefined) {
      return 'Not specified'
    }
    if (value === 0) {
      return 'No experience required'
    }
    return `${value} year${value === 1 ? '' : 's'}`
  }

  const jobDetails = [
    { icon: MapPin, label: 'Location', value: job.location || 'Remote' },
    { icon: Briefcase, label: 'Job Type', value: job.jobType?.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()) || 'Not specified' },
    { icon: Clock, label: 'Experience', value: job.experience?.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()) || 'Not specified' },
    { icon: DollarSign, label: 'Salary', value: job.basicMonthlySalaryUSD ? `${job.basicMonthlySalaryUSD.toLocaleString()}/month` : 'Not specified' },
    { icon: Users, label: 'Vacancies', value: job.vacancies || 'Not specified' },
    { icon: Calendar, label: 'Posted', value: job.createdAt ? formatDistanceToNow(new Date(job.createdAt), { addSuffix: true }) : 'Recently' }
  ]

  const requirementDetails = [
    {
      icon: TrendingUp,
      label: 'Required Experience',
      value: formatRequiredYearsExperience(job.requiredYearsExperience),
    },
    {
      icon: GraduationCap,
      label: 'Required Education',
      value: job.requiredEducationLevel
        ? educationLabelMap[job.requiredEducationLevel] ?? job.requiredEducationLevel.replace(/_/g, ' ')
        : 'Not specified',
    },
    {
      icon: UserCheck,
      label: 'Required Career Level',
      value: job.requiredCareerLevel
        ? careerLevelLabelMap[job.requiredCareerLevel] ?? job.requiredCareerLevel.replace(/_/g, ' ')
        : 'Not specified',
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      {jobPostingJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jobPostingJsonLd) }}
        />
      )}
      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Employer Profile */}
        <div className="mb-8">
          <EmployerProfileCard
            employer={job.employer}
            isVerified={Boolean(job.employer?.approved)}
            hiringForCompany={job.hiringForCompany}
          />
        </div>

        {showOwnerBanner && (
          <div className="mb-8 space-y-2 rounded-xl border border-amber-300 bg-amber-50/60 p-4 text-sm text-amber-700">
            {jobIsHidden && (
              <div className="flex items-center gap-2">
                <EyeOff className="h-4 w-4" />
                This job is currently hidden from candidates.
              </div>
            )}
            {jobIsArchived && (
              <div className="flex items-center gap-2">
                <Archive className="h-4 w-4" />
                Archived jobs stay off the board until you unarchive them.
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main Content */}
          <div className="lg:flex-1 space-y-6">
            {/* Job Header - Hide when editing */}
            {!showEditForm && (
              <div className="bg-card/80 border border-border rounded-xl p-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold text-foreground mb-2">{job.title}</h1>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => {
                          if (navigator.share) {
                            navigator.share({
                              title: job.title,
                              text: `Check out this job opportunity: ${job.title}`,
                              url: window.location.href,
                            })
                          } else {
                            navigator.clipboard.writeText(window.location.href)
                            alert('Link copied to clipboard!')
                          }
                        }}
                        className="btn btn-md btn-outline"
                      >
                        <Share className="w-4 h-4" />
                        Share
                      </button>
                      {isEmployer && !showEditForm && (
                        <>
                          {(job.status === 'CLOSED' || job.status === 'LIMIT_REACHED') && !jobIsArchived ? (
                            <button
                              onClick={async () => {
                                const formData = new FormData()
                                formData.append('reopen', 'true')
                                const response = await fetch(`/api/employer/jobs/${job.id}`, {
                                  method: 'PUT',
                                  body: formData,
                                })
                                if (response.ok) {
                                  router.refresh()
                                } else {
                                  alert('Failed to reopen job.')
                                }
                              }}
                              className="btn btn-md btn-secondary"
                            >
                              Reopen Job
                            </button>
                          ) : null}
                          {!jobIsArchived && (
                            <button
                              onClick={() => handleJobStateChange(jobIsHidden ? 'unhide' : 'hide')}
                              disabled={jobActionLoading === `${job.id}-${jobIsHidden ? 'unhide' : 'hide'}`}
                              className="btn btn-md btn-outline"
                            >
                              {jobActionLoading === `${job.id}-${jobIsHidden ? 'unhide' : 'hide'}`
                                ? jobIsHidden ? 'Displaying…' : 'Hiding…'
                                : jobIsHidden ? 'Display Job' : 'Hide Job'}
                            </button>
                          )}
                          <button
                            onClick={() => handleJobStateChange(jobIsArchived ? 'unarchive' : 'archive')}
                            disabled={jobActionLoading === `${job.id}-${jobIsArchived ? 'unarchive' : 'archive'}`}
                            className="btn btn-md btn-outline"
                          >
                            {jobActionLoading === `${job.id}-${jobIsArchived ? 'unarchive' : 'archive'}`
                              ? jobIsArchived ? 'Restoring…' : 'Archiving…'
                              : jobIsArchived ? 'Unarchive' : 'Archive Job'}
                          </button>
                          {canEditJob ? (
                            <button
                              onClick={() => setIsEditing(true)}
                              className="btn btn-md btn-primary"
                            >
                              <Edit3 className="w-4 h-4" />
                              Edit Job
                            </button>
                          ) : (
                            <div className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground">
                              <ShieldCheck className="h-4 w-4 text-primary" />
                              {hasActiveContract
                                ? 'Editing locked while an agreement is active'
                                : 'Unarchive this job to edit the posting'}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  {job.category && (
                    <div className="mb-4">
                      <span className="px-3 py-1 rounded-lg text-xs font-semibold border border-accent-400 bg-gradient-to-r from-accent-500/80 to-accent-400/80 text-shadow-accent-500 uppercase tracking-wide ">
                        {job.category.replace('_', ' ')}
                      </span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
                    <span className="text-base font-semibold text-foreground">{job.employer.companyName}</span>
                  </div>

                  {/* Job Details Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {jobDetails.map((detail, index) => (
                      <div key={index} className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                        <detail.icon className="w-4 h-4 text-primary flex-shrink-0" />
                        <div>
                          <div className="text-xs text-muted-foreground">{detail.label}</div>
                          <div className="text-sm font-medium text-foreground">{detail.value}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Edit Mode */}
            {isEmployer && showEditForm && (
              <div className="bg-card/80 border border-border rounded-xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold text-foreground">Edit Job</h3>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors duration-200"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <JobPostForm
                  employerId={job.employerId}
                  employerType={job.employer.type}
                  job={job}
                  onSuccess={() => {
                    router.refresh()
                    setIsEditing(false)
                  }}
                  phoenixFlames={entity?.employer?.phoenixFlames ?? 0}
                />
              </div>
            )}

            {/* Candidate Requirements - Hide when editing */}
            {!showEditForm && (
              <div className="bg-card/80 border border-border rounded-xl p-6">
                <h2 className="text-xl font-semibold text-foreground mb-4">Candidate Requirements</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {requirementDetails.map((detail, index) => (
                    <div key={index} className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                      <detail.icon className="w-4 h-4 text-secondary flex-shrink-0" />
                      <div>
                        <div className="text-xs text-muted-foreground">{detail.label}</div>
                        <div className="text-sm font-medium text-foreground">{detail.value}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Job Description - Hide when editing */}
            {!showEditForm && (
              <div className="bg-card/80 border border-border rounded-xl p-6">
                <h2 className="text-xl font-semibold text-foreground mb-4">Job Description</h2>
                <div className="prose max-w-none">
                  {job.jobIntro && (
                    <div className="mb-6">
                      <h3 className="text-lg font-medium text-foreground mb-2">Job Intro</h3>
                      <div className="text-muted-foreground whitespace-pre-wrap leading-relaxed">{job.jobIntro}</div>
                    </div>
                  )}
                  {job.keyResponsibilities && (
                    <div className="mb-6">
                      <h3 className="text-lg font-medium text-foreground mb-2">Key Responsibilities</h3>
                      <div className="text-muted-foreground whitespace-pre-wrap leading-relaxed">{job.keyResponsibilities}</div>
                    </div>
                  )}
                  {job.requirements && (
                    <div className="mb-6">
                      <h3 className="text-lg font-medium text-foreground mb-2">Requirements</h3>
                      <div className="text-muted-foreground whitespace-pre-wrap leading-relaxed">{job.requirements}</div>
                    </div>
                  )}
                  {!job.jobIntro && !job.keyResponsibilities && !job.requirements && (
                    <div className="text-muted-foreground whitespace-pre-wrap leading-relaxed">{job.description}</div>
                  )}
                </div>
              </div>
            )}

            {/* Benefits - Hide when editing */}
            {!showEditForm &&
              (job.transportation ||
                job.accommodation ||
                job.freeMeals ||
                job.bonuses ||
                job.companyCar ||
                job.visaProvided ||
                job.annualTicket) && (
              <div className="bg-card/80 border border-border rounded-xl p-6">
                <h2 className="text-xl font-semibold text-foreground mb-4">Benefits & Perks</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {job.transportation && (
                    <div className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm text-foreground">Transportation</span>
                    </div>
                  )}
                  {job.accommodation && (
                    <div className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm text-foreground">Accommodation</span>
                    </div>
                  )}
                  {job.freeMeals && (
                    <div className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm text-foreground">Free Meals</span>
                    </div>
                  )}
                  {job.bonuses && (
                    <div className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm text-foreground">Performance Bonuses</span>
                    </div>
                  )}
                  {job.companyCar && (
                    <div className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm text-foreground">Company Car</span>
                    </div>
                  )}
                  {job.visaProvided && (
                    <div className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm text-foreground">Visa Provided</span>
                    </div>
                  )}
                  {job.annualTicket && (
                    <div className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm text-foreground">Annual Flight Ticket</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="w-full lg:w-80 space-y-6">
            {/* Application Card - Hide for employers and when job is not active */}
            {!(isLoggedIn && entity.type === 'employer') && job.status === 'ACTIVE' && (
              <div>
                {isLoggedIn && entity.type === 'admin' ? (
                  <div className="p-4 bg-muted rounded-lg">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <AlertCircle className="w-4 h-4" />
                      <span className="text-sm">Admins cannot apply for jobs</span>
                    </div>
                  </div>
                ) : isLoggedIn && entity.type === 'candidate' ? (
                  <ApplicationFormProvider>
                    <ApplicationForm jobId={job.id} employerId={job.employerId} jobSlug={job.slug} />
                  </ApplicationFormProvider>
                ) : (
                  <div className="card">
                    <div className="card-header">
                      <h2 className="card-title heading-lg gradient-text">Apply for this Position</h2>
                      <p className="card-description">Sign in to apply for this job</p>
                    </div>
                    <div className="card-content">
                      <button
                        onClick={() => openModal(job.id)}
                        className="btn btn-lg btn-primary w-full"
                      >
                        Sign In / Sign Up
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Job Stats */}
            <div className="bg-card/80 border border-border rounded-xl p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Job Statistics</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Applications</span>
                  <span className="font-medium text-foreground">
                    {isEmployer ? applications.length : (job.applicationsCount || 0)} / {job.applicantLimit ?? 100}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Views</span>
                  <span suppressHydrationWarning className="font-medium text-foreground">{job.views || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    job.status === 'ACTIVE'
                      ? 'bg-green-100 text-green-800 border border-green-200'
                      : job.status === 'CLOSED'
                      ? 'bg-red-100 text-red-800 border border-red-200'
                      : job.status === 'FILLED'
                      ? 'bg-blue-100 text-blue-800 border border-blue-200'
                      : job.status === 'LIMIT_REACHED'
                      ? 'bg-orange-100 text-orange-800 border border-orange-200'
                      : 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                  }`}>
                    {job.status ? job.status.replace('_', ' ') : 'Unknown'}
                  </span>
                </div>
                {job.endDate && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">End Date</span>
                    <span className="font-medium text-foreground">{new Date(job.endDate).toLocaleDateString()}</span>
                  </div>
                )}
                {job.status === 'CLOSED' && (
                  <p className="text-red-600 text-sm font-medium">This job is currently closed.</p>
                )}
                {job.status === 'LIMIT_REACHED' && (
                  <p className="text-red-600 text-sm font-medium">Applications limit reached for this job.</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Related Jobs */}
        {relatedJobs && relatedJobs.length > 0 && (
          <div className="max-w-3xl lg:max-w-7xl mx-auto py-8">
            <h2 className="text-2xl font-bold text-foreground mb-6">Related Jobs</h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {relatedJobs.map((relatedJob: any) => (
                <JobCard key={relatedJob.id} job={relatedJob} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
