"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { EyeOff, Archive, MapPin } from 'lucide-react'
// import type { JobStatus } from '@prisma/client'
type JobStatus = 'active' | 'inactive' | 'archived'

interface HiddenJob {
  id: string
  title: string
  description: string | null
  location: string | null
  slug: string
  status: JobStatus | string
  isHidden: boolean
  isArchived: boolean
  hiddenAt: string | null
  archivedAt: string | null
  applicationsCount: number
}

interface HiddenJobsClientProps {
  jobs: HiddenJob[]
}

const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })

export default function HiddenJobsClient({ jobs }: HiddenJobsClientProps) {
  const router = useRouter()
  const [hiddenJobs, setHiddenJobs] = useState(jobs)
  const [jobActionLoading, setJobActionLoading] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setHiddenJobs(jobs)
  }, [jobs])

  const handleJobStateChange = async (jobId: string, action: 'unhide' | 'archive') => {
    setJobActionLoading(`${jobId}-${action}`)
    setError(null)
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

      setHiddenJobs((previous) => previous.filter((job) => job.id !== jobId))
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update job.')
    } finally {
      setJobActionLoading(null)
    }
  }

  return (
    <div className="space-y-8">
      <div className="card">
        <div className="card-header space-y-2">
          <h2 className="card-title flex items-center gap-2">
            <EyeOff className="h-5 w-5 text-primary" />
            Hidden Jobs
          </h2>
          <p className="card-description">
            Jobs that are hidden stay off the public board but keep their applicants and interview history intact.
          </p>
          <p className="text-sm text-muted-foreground">
            {hiddenJobs.length === 1 ? '1 job needs attention.' : `${hiddenJobs.length} jobs need attention.`}
          </p>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
        <div className="card-content space-y-4">
          {hiddenJobs.length === 0 && (
            <div className="rounded-xl border border-dashed border-border/70 p-8 text-center text-muted-foreground">
              You have no hidden jobs right now. Use the "Hide job" action on any posting to pause applications.
            </div>
          )}

          {hiddenJobs.map((job) => (
            <div
              key={job.id}
              className="rounded-xl border border-border/70 bg-card/80 p-4 backdrop-blur-sm transition-colors duration-200 hover:border-primary/40"
            >
              <h3 className="font-semibold text-foreground mb-2">{job.title}</h3>

              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                <MapPin className="w-4 h-4" />
                {job.location || 'Location not specified'}
              </div>
              <p className="text-xs text-muted-foreground mb-3">
                Hidden {job.hiddenAt ? dateFormatter.format(new Date(job.hiddenAt)) : 'recently'}
              </p>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {job.applicationsCount} application{job.applicationsCount === 1 ? '' : 's'}
                </span>
                <button
                  type="button"
                  onClick={() => router.push(`/employer/applications/${encodeURIComponent(job.title)}`)}
                  className="btn btn-outline btn-sm"
                >
                  Review Candidates
                </button>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => router.push(`/jobs/${job.slug}`)}
                  className="btn btn-secondary btn-sm"
                >
                  View Job
                </button>
                <button
                  type="button"
                  onClick={() => handleJobStateChange(job.id, 'unhide')}
                  disabled={jobActionLoading === `${job.id}-unhide`}
                  className="btn btn-sm btn-primary"
                >
                  {jobActionLoading === `${job.id}-unhide` ? 'Displaying...' : 'Display Job'}
                </button>
                <button
                  type="button"
                  onClick={() => handleJobStateChange(job.id, 'archive')}
                  disabled={jobActionLoading === `${job.id}-archive`}
                  className="btn btn-sm btn-outline"
                >
                  <Archive className="mr-1 h-4 w-4" />
                  {jobActionLoading === `${job.id}-archive` ? 'Archiving...' : 'Archive Job'}
                </button>
              </div>

            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
