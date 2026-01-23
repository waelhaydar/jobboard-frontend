"use client"

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Archive, MapPin } from 'lucide-react'
// import type { JobStatus } from '@prisma/client'
type JobStatus = 'active' | 'inactive' | 'archived'

interface ArchivedJob {
  id: string
  title: string
  description: string | null
  location: string | null
  slug: string
  status: JobStatus | string
  vacancies: number | null
  isHidden: boolean
  isArchived: boolean
  archivedAt: string | null
  hiddenAt: string | null
  applicationsCount: number
  hires: {
    applicationId: number
    candidateName: string
    candidateLookup: string
    contractId: number | null
  }[]
}

interface ArchivedJobsClientProps {
  jobs: ArchivedJob[]
}

const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })

export default function ArchivedJobsClient({ jobs }: ArchivedJobsClientProps) {
  const router = useRouter()
  const [archivedJobs, setArchivedJobs] = useState(jobs)
  const [jobActionLoading, setJobActionLoading] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | 'manual' | 'successful'>('all')

  useEffect(() => {
    setArchivedJobs(jobs)
  }, [jobs])

  const handleJobStateChange = async (jobId: string) => {
    setJobActionLoading(`${jobId}-unarchive`)
    setError(null)
    try {
      const response = await fetch(`/api/employer/jobs/${jobId}/state`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'unarchive' }),
      })

      if (!response.ok) {
        const payload = await response.json().catch(() => null)
        throw new Error(payload?.error || 'Unable to update job.')
      }

      setArchivedJobs((previous) => previous.filter((job) => job.id !== jobId))
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update job.')
    } finally {
      setJobActionLoading(null)
    }
  }

  const isJobFilled = (job: ArchivedJob) => {
    const vacancyTarget = job.vacancies && job.vacancies > 0 ? job.vacancies : 1
    return job.hires.length >= vacancyTarget
  }

  const filteredJobs = useMemo(() => {
    if (filter === 'all') return archivedJobs
    if (filter === 'successful') {
      return archivedJobs.filter((job) => isJobFilled(job) && job.hires.length > 0)
    }
    return archivedJobs.filter((job) => !isJobFilled(job))
  }, [archivedJobs, filter])

  return (
    <div className="space-y-8">
      <div className="card">
        <div className="card-header space-y-2">
          <h2 className="card-title flex items-center gap-2">
            <Archive className="h-5 w-5 text-primary" />
            Archived Jobs
          </h2>
          <p className="card-description">Closed postings that were moved out of circulation.</p>
          <p className="text-sm text-muted-foreground">
            {archivedJobs.length === 1 ? '1 archived job.' : `${archivedJobs.length} archived jobs.`}
          </p>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <div className="flex flex-wrap gap-2 pt-2">
            {[
              { key: 'all', label: 'All' },
              { key: 'manual', label: 'Manually Archived' },
              { key: 'successful', label: 'Successful Hires' },
            ].map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key as typeof filter)}
                className={`btn btn-sm ${
                  filter === key ? 'btn-primary' : 'btn-outline'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="card-content space-y-4">
          {filteredJobs.length === 0 && (
            <div className="rounded-xl border border-dashed border-border/70 p-8 text-center text-muted-foreground">
              {archivedJobs.length === 0
                ? 'No archived jobs yet. When you archive a posting, it will land here for safekeeping.'
                : 'No jobs match this filter.'}
            </div>
          )}

          {filteredJobs.map((job) => {
            const jobStatusRaw = job.status?.toString() ?? ''
            const jobIsFilled = isJobFilled(job)
            const baseStatusLabel = jobStatusRaw.replace(/_/g, ' ') || 'Archived'
            const jobStatusLabel = jobIsFilled ? 'Filled' : job.isArchived ? 'Archived' : baseStatusLabel
            return (
            <div
              key={job.id}
              className="rounded-xl border border-border/70 bg-card/80 p-4 backdrop-blur-sm transition-colors duration-200 hover:border-primary/40"
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <h3 className="font-semibold text-foreground">{job.title}</h3>
                <span className="inline-flex rounded-full bg-muted px-3 py-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {jobStatusLabel}
                </span>
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                <MapPin className="w-4 h-4" />
                {job.location || 'Location not specified'}
              </div>
              <p className="text-xs text-muted-foreground mb-3">
                Archived {job.archivedAt ? dateFormatter.format(new Date(job.archivedAt)) : 'recently'}
              </p>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {job.applicationsCount} application{job.applicationsCount === 1 ? '' : 's'}
                </span>
                {!jobIsFilled && (
                  <button
                    type="button"
                    onClick={() => router.push(`/employer/applications/${encodeURIComponent(job.title)}`)}
                    className="btn btn-outline btn-sm"
                  >
                    Review Candidates
                  </button>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => router.push(`/jobs/${job.slug}`)}
                  className="btn btn-secondary btn-sm"
                >
                  View Job
                </button>
                {!jobIsFilled && (
                  <button
                    type="button"
                    onClick={() => handleJobStateChange(job.id)}
                    disabled={jobActionLoading === `${job.id}-unarchive`}
                    className="btn btn-sm btn-primary"
                  >
                    {jobActionLoading === `${job.id}-unarchive` ? 'Restoring...' : 'Unarchive Job'}
                  </button>
                )}
              </div>

              {jobIsFilled && job.hires.length > 0 && (
                <div className="mt-4 rounded-lg border border-border/60 bg-muted/40 p-3">
                  <p className="text-xs font-semibold uppercase text-muted-foreground tracking-wide mb-2">
                    Hired talent
                  </p>
                  <ul className="space-y-2 text-sm">
                      {job.hires.map((hire) => (
                        <li key={hire.applicationId} className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-foreground">{hire.candidateName}</span>
                          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                            {hire.candidateLookup && (
                              <button
                                type="button"
                                onClick={() =>
                                  router.push(
                                    `/employer/applications/${encodeURIComponent(job.title)}/${encodeURIComponent(
                                      hire.candidateLookup
                                    )}`
                                  )
                                }
                                className="text-primary hover:underline"
                              >
                                View application
                              </button>
                            )}
                            {hire.contractId ? (
                              <button
                                type="button"
                                onClick={() => router.push(`/contracts/${hire.contractId}`)}
                                className="text-primary hover:underline"
                              >
                                View agreement
                              </button>
                            ) : (
                              <span className="text-muted-foreground font-normal">Agreement pending</span>
                            )}
                          </div>
                        </li>
                      ))}
                  </ul>
                </div>
              )}
            </div>
          )})}
        </div>
      </div>
    </div>
  )
}
