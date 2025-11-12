'use client'
import Link from 'next/link'
import Image from 'next/image'
import { formatDistanceToNow } from 'date-fns'
import { MapPin, Clock, DollarSign, Building2, Briefcase, Users } from 'lucide-react'
import React, { useState } from 'react'

interface Job {
  id: string
  slug: string
  title: string
  description?: string | null
  location?: string
  jobType?: string
  experience?: string
  category?: string
  basicMonthlySalaryUSD?: number
  employer?: {
    companyName: string
    imageUrl?: string
  }
  createdAt?: Date | string
}

interface JobCardProps {
  job: Job
  isLoading?: boolean
  onError?: (error: string) => void
}

const JobCard: React.FC<JobCardProps> = ({ job, isLoading = false, onError }) => {
  const [imageError, setImageError] = useState(false)

  const getDescriptionIntro = (description?: string | null) => {
    if (!description) return ''
    const plain = description.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
    const sanitized = plain.replace(/^job intro[:\s-]*/i, '').trim()
    if (!sanitized) return ''
    return sanitized.length > 160 ? `${sanitized.slice(0, 157)}…` : sanitized
  }
  const descriptionIntro = getDescriptionIntro(job.description)

  const formatDate = (date: Date | string) => {
    if (!date) return 'N/A'
    const d = typeof date === 'string' ? new Date(date) : date
    return formatDistanceToNow(d, { addSuffix: true })
  }

  return (
    <Link href={`/jobs/${job.slug}`} className="block">
      <article data-job-card className="relative p-6 rounded-xl bg-card/80 border border-border shadow-sm hover:shadow-md transition-all duration-300 group">
        {job.category && (
          <span className="absolute top-0 right-4 px-3 py-1 rounded-lg text-xs font-semibold border border-accent-400 bg-gradient-to-r from-accent-500/80 to-accent-400/80 text-shadow-accent-500 uppercase tracking-wide transform -translate-y-1/2 z-20">
            {job.category.replace('_', ' ')}
          </span>
        )}

        <div className="p-0 flex flex-col flex-1">
          <div className="mb-3">
            <h3 className="text-xl font-bold text-foreground line-clamp-2 group-hover:text-primary transition-colors duration-300">
              {job.title}
            </h3>
          </div>

          {descriptionIntro && (
            <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
              {descriptionIntro}
            </p>
          )}
          
          <div className="flex items-start justify-between flex-1">
            <div className="flex-1 space-y-3 mb-4">
              <div className="flex items-center text-sm text-muted-foreground">
                <MapPin className="w-4 h-4 mr-2 text-primary flex-shrink-0" />
                <span className="font-medium">{job.location || 'Remote'}</span>
              </div>

              <div className="flex items-center text-sm text-muted-foreground">
                <Briefcase className="w-4 h-4 mr-2 text-secondary flex-shrink-0" />
                <span className="font-medium">Job Type: {job.jobType?.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()) || 'Not specified'}</span>
              </div>

              <div className="flex items-center text-sm text-muted-foreground">
                <Clock className="w-4 h-4 mr-2 text-accent flex-shrink-0" />
                <span className="font-medium">Experience: {job.experience?.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()) || 'Not specified'}</span>
              </div>

              <div className="flex items-center text-sm text-muted-foreground">
                <Building2 className="w-4 h-4 mr-2 text-emerald-700 flex-shrink-0" />
                <span className="font-semibold">{job.employer?.companyName}</span>
              </div>
            </div>

            <div className="flex flex-col items-end ml-4">
              {job.employer?.imageUrl && !imageError && (
                <div className="relative mb-3 flex h-16 w-16 items-center justify-center rounded-xl border border-border bg-background p-2 shadow-sm">
                  <Image
                    src={job.employer.imageUrl.includes('loremflickr.com') ? '/default-company-logo.png' : job.employer.imageUrl}
                    alt={job.employer?.companyName || 'Company logo'}
                    width={64}
                    height={64}
                    className="h-full w-full rounded-lg object-contain"
                    onError={(e) => {
                      e.currentTarget.src = "/default-company-logo.png";
                    }}
                  />
                </div>
              )}

              {job.basicMonthlySalaryUSD !== undefined && job.basicMonthlySalaryUSD !== null && (
                <div className="flex items-center text-sm font-bold text-primary mb-2 px-3 py-1 bg-primary/10 rounded-full">
                  <DollarSign className="w-4 h-4 mr-1" />
                  <span>${job.basicMonthlySalaryUSD.toLocaleString()}</span>
                </div>
              )}

              {job.createdAt && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded-full">
                  <Users className="w-3 h-3" />
                  <span>{formatDate(job.createdAt)}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Hover overlay effect */}
        <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-xl" />

        {/* Error State */}
        {onError && (
          <div className="absolute inset-0 bg-destructive/10 backdrop-blur-sm border border-destructive/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl">
            <div className="text-center p-4">
              <div className="text-destructive mb-2 text-2xl">⚠️</div>
              <p className="text-sm text-destructive font-medium">Failed to load job details</p>
              <button
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  onError('Job loading failed')
                }}
                className="bg-destructive text-white px-3 py-1 rounded-lg text-sm font-medium hover:bg-destructive/90 transition-colors mt-2"
              >
                Retry
              </button>
            </div>
          </div>
        )}
      </article>
    </Link>
  )
}

export default JobCard
