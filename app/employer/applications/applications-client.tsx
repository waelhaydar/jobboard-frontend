"use client"

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Briefcase, MapPin } from 'lucide-react'
import type { InterviewRecord } from '@/types/interview'
// import type { ApplicationStatus } from '@prisma/client'
type ApplicationStatus = 'pending' | 'reviewed' | 'accepted' | 'rejected'

interface Job {
  id: string
  title: string
  description: string
  location: string
  slug: string
}

interface Candidate {
  id: number
  name: string | null
  email: string | null
  mobileNumber: string | null
}

interface Application {
  id: number
  status: ApplicationStatus
  extractedName: string | null
  extractedEmail: string | null
  extractedPhone: string | null
  extractedSkills: string | null
  score: number | null
  jobId: string
  job: {
    title: string
  }
  candidate: Candidate | null
  interview?: InterviewRecord | null
  createdAt: Date | string
}

interface Employer {
  id: number
  companyName: string
}

interface EmployerApplicationsPageProps {
  employer: Employer
  jobs: Job[]
  applications: Application[]
}

export default function EmployerApplicationsPage({ employer, jobs, applications }: EmployerApplicationsPageProps) {
  const router = useRouter()
  const [jobActionLoading, setJobActionLoading] = useState<string | null>(null)
  const [activeJobs, setActiveJobs] = useState(jobs)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    setActiveJobs(jobs)
  }, [jobs])

  const handleJobStateChange = async (jobId: string, action: 'hide' | 'archive') => {
    setJobActionLoading(`${jobId}-${action}`)
    setErrorMessage(null)

    try {
      const response = await fetch(`/api/employer/jobs/${jobId}/state`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })

      if (!response.ok) {
        const payload = await response.json().catch(() => null)
        throw new Error(payload?.error || 'Unable to update job.')
      }

      setActiveJobs((previous) => previous.filter((job) => job.id !== jobId))
      router.refresh()
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to update job.')
    } finally {
      setJobActionLoading(null)
    }
  }

  const applicationCountByJob = useMemo(() => {
    return applications.reduce<Record<string, number>>((acc, application) => {
      acc[application.jobId] = (acc[application.jobId] ?? 0) + 1
      return acc
    }, {})
  }, [applications])

  return (
    <div className="space-y-10">
      <div className="card">
        <div className="card-header">
          <h2 className="card-title flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" />
            Active Jobs
          </h2>
          <p className="card-description">Your currently posted job positions</p>
          {errorMessage && <p className="text-sm text-destructive">{errorMessage}</p>}
        </div>

        <div className="card-content">
          <div className="grid gap-4 md:grid-cols-2">
            {activeJobs.length === 0 && (
              <div className="col-span-full rounded-xl border border-dashed border-border/70 p-8 text-center text-muted-foreground">
                All caught up! Hidden or archived postings move to their respective tabs.
              </div>
            )}

            {activeJobs.map((job) => (
              <div
                key={job.id}
                className="rounded-xl border border-border/70 bg-card/80 p-4 backdrop-blur-sm transition-colors duration-200 hover:border-primary/40"
              >
                <h3 className="font-semibold text-foreground mb-2">{job.title}</h3>

                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                  <MapPin className="w-4 h-4" />
                  {job.location}
                </div>

                <div className="mt-4 flex flex-wrap gap-2 items-center">
                  <span className="text-sm text-muted-foreground mr-auto">
                    {applicationCountByJob[job.id] ?? 0} application{(applicationCountByJob[job.id] ?? 0) === 1 ? '' : 's'}
                  </span>
                  <button type="button" onClick={() => router.push(`/jobs/${job.slug}`)} className="btn btn-secondary btn-sm">
                    View Job
                  </button>
                  <button
                    type="button"
                    onClick={() => handleJobStateChange(job.id, 'hide')}
                    disabled={jobActionLoading === `${job.id}-hide`}
                    className="btn btn-outline btn-sm"
                  >
                    {jobActionLoading === `${job.id}-hide` ? 'Hiding...' : 'Hide Job'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleJobStateChange(job.id, 'archive')}
                    disabled={jobActionLoading === `${job.id}-archive`}
                    className="btn btn-outline btn-sm"
                  >
                    {jobActionLoading === `${job.id}-archive` ? 'Archiving...' : 'Archive Job'}
                  </button>
                  <button
                    type="button"
                    onClick={() => router.push(`/employer/applications/${encodeURIComponent(job.title)}`)}
                    className="btn btn-primary btn-sm"
                  >
                    Review Candidates
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
