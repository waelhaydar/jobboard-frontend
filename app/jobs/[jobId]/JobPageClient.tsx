'use client'

import React, { useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { formatDistanceToNow } from 'date-fns'
import ApplicationForm from './ApplicationForm'
import JobPostForm from '../../employer/JobPostForm'
import EmployerProfileCard from '../../../components/EmployerProfileCard'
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
  AlertCircle
} from 'lucide-react'

export default function JobPageClient({ job, isLoggedIn, entity, isEmployer, applications }: any) {
  const { openModal } = useAuthModal()
  const router = useRouter()
  const pathname = usePathname()
  const [isEditing, setIsEditing] = useState(false)
  const [views, setViews] = useState(0)

  const isThankYouPage = pathname.endsWith('/thank-you')

  if (isThankYouPage) {
    return <ThankYouPage />
  }

  const jobDetails = [
    { icon: MapPin, label: 'Location', value: job.location || 'Remote' },
    { icon: Briefcase, label: 'Job Type', value: job.jobType?.replace('_', ' ') || 'Not specified' },
    { icon: Clock, label: 'Experience', value: job.experience || 'Not specified' },
    { icon: DollarSign, label: 'Salary', value: job.basicMonthlySalaryUSD ? `$${job.basicMonthlySalaryUSD.toLocaleString()}/month` : 'Not specified' },
    { icon: Users, label: 'Vacancies', value: job.vacancies || 'Not specified' },
    { icon: Calendar, label: 'Posted', value: job.createdAt ? formatDistanceToNow(new Date(job.createdAt), { addSuffix: true }) : 'Recently' }
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Employer Profile */}
        <div className="mb-8">
          <EmployerProfileCard employer={job.employer} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Job Header */}
            <div className="bg-card border border-border rounded-xl p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h1 className="text-3xl font-bold text-foreground mb-2">{job.title}</h1>
                  {isEmployer && !isEditing && (
                    <div className="flex gap-2">
                      {job.jobStatus === 'CLOSED' || job.jobStatus === 'LIMIT_REACHED' ? (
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
                          className="bg-secondary text-secondary-foreground px-4 py-2 rounded-lg font-medium hover:bg-secondary/90 transition-colors duration-200"
                        >
                          Reopen Job
                        </button>
                      ) : null}
                      <button
                        onClick={() => setIsEditing(true)}
                        className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors duration-200 flex items-center gap-2"
                      >
                        <Edit3 className="w-4 h-4" />
                        Edit Job
                      </button>
                    </div>
                  )}
                </div>

                {job.category && (
                  <div className="mb-4">
                    <span className="text-xs font-medium px-3 py-1 bg-accent/20 text-accent rounded-full border border-accent/30">
                      {job.category.replace('_', ' ')}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-2 text-muted-foreground">
                  <span className="font-medium">{job.employer.companyName}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    Verified Employer
                  </span>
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

            {/* Edit Mode */}
            {isEmployer && isEditing && (
              <div className="bg-card border border-border rounded-xl p-6">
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
                  job={job}
                  onSuccess={() => {
                    router.refresh()
                    setIsEditing(false)
                  }}
                />
              </div>
            )}

            {/* Job Description */}
            <div className="bg-card border border-border rounded-xl p-6">
              <h2 className="text-xl font-semibold text-foreground mb-4">Job Description</h2>
              <div className="prose max-w-none">
                <div className="text-muted-foreground whitespace-pre-wrap leading-relaxed">{job.description}</div>
              </div>
            </div>

            {/* Benefits */}
            {(job.transportation || job.accommodation || job.freeMeals || job.bonuses || job.companyCar) && (
              <div className="bg-card border border-border rounded-xl p-6">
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
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Application Card */}
            <div>
              <div className="bg-card border border-border rounded-xl p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">Apply for this job</h3>

                {isLoggedIn && entity.type === 'employer' ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-muted rounded-lg">
                      <h4 className="font-semibold text-foreground mb-2">Job Applications</h4>
                      <p className="text-sm text-muted-foreground mb-3">
                        {applications.length} application{applications.length !== 1 ? 's' : ''} received
                      </p>
                      {applications.length > 0 && (
                        <div className="space-y-2">
                          {applications.slice(0, 3).map((app: any) => (
                            <div key={app.id} className="text-xs p-2 bg-background rounded">
                              <p className="font-medium text-foreground">{app.candidate.name || app.candidate.email}</p>
                              <p className="text-muted-foreground">Status: {app.status}</p>
                            </div>
                          ))}
                          {applications.length > 3 && (
                            <p className="text-xs text-muted-foreground">+{applications.length - 3} more</p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ) : isLoggedIn && entity.type === 'admin' ? (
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
                  <div className="space-y-4">
                    <div className="p-6 bg-muted rounded-lg">
                      <p className="text-sm text-foreground mb-4">
                        Sign in to apply for this job
                      </p>
                      <button
                        onClick={() => openModal(job.id)}
                        className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors duration-200 text-center"
                      >
                        Sign In / Sign Up
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Job Stats */}
            <div className="bg-card border border-border rounded-xl p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Job Statistics</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Applications</span>
                  <span className="font-medium text-foreground">{applications.length} / {job.applicantLimit || 'No Limit'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Views</span>
                  <span suppressHydrationWarning className="font-medium text-foreground">{views}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    job.jobStatus === 'ACTIVE' 
                      ? 'bg-green-500/20 text-green-700' 
                      : job.jobStatus === 'CLOSED' 
                      ? 'bg-red-500/20 text-red-700' 
                      : 'bg-yellow-500/20 text-yellow-700'
                  }`}>
                    {job.jobStatus}
                  </span>
                </div>
                {job.endDate && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">End Date</span>
                    <span className="font-medium text-foreground">{new Date(job.endDate).toLocaleDateString()}</span>
                  </div>
                )}
                {job.jobStatus === 'CLOSED' && (
                  <p className="text-red-600 text-sm font-medium">This job is currently closed.</p>
                )}
                {job.jobStatus === 'LIMIT_REACHED' && (
                  <p className="text-red-600 text-sm font-medium">Applications limit reached for this job.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}