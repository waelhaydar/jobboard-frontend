'use client'

import { useState, useMemo, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Download, Building, MapPin, Users, BarChart3, Clock, CheckCircle, EyeOff, Archive } from 'lucide-react'
import EmployerPageHero from '../../components/EmployerPageHero'
import { StatCard } from '../../components/employer/dashboard/StatCard'
import EmployerApplicationsPage from './applications/applications-client'
import type {
  DashboardEmployer as Employer,
  DashboardJob as Job,
  DashboardApplication as Application,
} from '../../components/employer/dashboard/types'

interface EmployerDashboardProps {
  employer: Employer
  jobs: Job[]
  applications: Application[]
}

export default function EmployerDashboard({ employer, jobs, applications }: EmployerDashboardProps) {
  const [view, setView] = useState<'overview' | 'applications' | 'hidden' | 'archived'>('overview')
  const [jobActionLoading, setJobActionLoading] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    if (employer) {
      document.title = `About ${employer.companyName}`
    }
  }, [employer])

  // Filter applications based on search, job, and status
  // Calculate statistics
  const stats = useMemo(() => {
    if (!applications || !Array.isArray(applications)) {
      return {
        total: '0',
        pending: '0',
        approved: '0',
        averageScore: '0'
      }
    }
    const totalApplications = applications.length
    const pendingApplications = applications.filter(app => app.status.toLowerCase() === 'pending').length
    const approvedApplications = applications.filter(app => app.status.toLowerCase() === 'approved').length
    const averageScore = applications.length > 0
      ? (applications.reduce((sum, app) => sum + (app.score || 0), 0) / applications.length).toFixed(1)
      : '0'

    return {
      total: totalApplications.toString(),
      pending: pendingApplications.toString(),
      approved: approvedApplications.toString(),
      averageScore
    }
  }, [applications])

  const activeJobs = useMemo(() => (jobs || []).filter((job) => !job.isHidden && !job.isArchived), [jobs])
  const hiddenJobs = useMemo(() => (jobs || []).filter((job) => job.isHidden && !job.isArchived), [jobs])
  const archivedJobs = useMemo(() => (jobs || []).filter((job) => job.isArchived), [jobs])

  const handleJobStateChange = async (jobId: string, action: 'hide' | 'unhide' | 'archive' | 'unarchive') => {
    try {
      setJobActionLoading(`${jobId}-${action}`)
      const response = await fetch(`/api/employer/jobs/${jobId}/state`, {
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

  const navItems = [
    { key: 'overview', label: 'Overview', icon: BarChart3 },
    { key: 'applications', label: `Applications (${applications?.length || 0})`, icon: Users },
    { key: 'hidden', label: `Hidden Jobs (${hiddenJobs.length})`, icon: EyeOff },
    { key: 'archived', label: `Archived Jobs (${archivedJobs.length})`, icon: Archive },
  ] as const

  return (
    <div className="space-y-8">
      <EmployerPageHero
        title={
          <span>
            Welcome back,{' '}
            <span className="gradient-text">{employer?.companyName || 'Company'}</span>
          </span>
        }
        subtitle="Manage your job postings and review applications"
        actions={
          <>
            <button className="btn btn-outline btn-md">
              <Download className="w-4 h-4" />
              Export
            </button>
            <Link href="/employer/create-job" className="btn btn-primary btn-md">
              <Building className="w-4 h-4" />
              Post New Job
            </Link>
          </>
        }
        bottomSlot={
          <div className="flex flex-wrap border-b border-border">
            {navItems.map((item) => (
              <button
                key={item.key}
                onClick={() => setView(item.key)}
                className={`px-4 py-2 font-medium border-b-2 transition-colors ${
                  view === item.key
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                <item.icon className="w-4 h-4 inline mr-2" />
                {item.label}
              </button>
            ))}
          </div>
        }
      />

      {view === 'overview' && (
        <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                title="Total Applications"
                value={stats.total}
                icon={Users}
                color="primary"
              />
              <StatCard
                title="Pending Review"
                value={stats.pending}
                icon={Clock}
                color="accent"
              />
              <StatCard
                title="Approved"
                value={stats.approved}
                icon={CheckCircle}
                color="secondary"
              />
              <StatCard
                title="Avg. PhoenixMatch Score™"
                value={`${stats.averageScore}%`}
                icon={BarChart3}
                color="primary"
              />
            </div>

            {/* Recent Applications */}
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Recent Applications</h2>
                <p className="card-description">Latest job applications from candidates</p>
              </div>
              <div className="card-content">
                <div className="space-y-4">
                  {(applications || []).slice(0, 5).map((application) => {
                    const normalizedStatus = application.status.toLowerCase()
                    return (
                      <div
                        key={application.id}
                        className="flex items-center justify-between rounded-xl border border-border/70 bg-card/80 p-4 backdrop-blur-sm transition-colors duration-200 hover:border-primary/40"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                            <Users className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-foreground">
                              {application.candidate?.name || application.extractedName || 'Unknown Candidate'}
                            </h3>
                            <p className="text-sm text-muted-foreground">{application.job.title}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-primary">{application.score}%</div>
                          <div
                            className={`badge ${
                              normalizedStatus === 'pending'
                                ? 'badge-outline'
                                : normalizedStatus === 'approved'
                                  ? 'badge-secondary'
                                  : 'badge-destructive'
                            }`}
                          >
                            {application.status}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

        </div>
      )}

      {view === 'applications' && (
        <div className="space-y-8">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Active Jobs</h2>
              <p className="card-description">Your currently posted job positions</p>
            </div>
            <div className="card-content">
              <div className="grid gap-4 md:grid-cols-2">
                {activeJobs.map((job) => {
                  const jobApplications = (applications || []).filter((app) => app.jobId === job.id)
                  return (
                    <div
                      key={job.id}
                      className="rounded-xl border border-border/70 bg-card/80 p-4 backdrop-blur-sm transition-colors duration-200 hover:border-primary/40"
                    >
                      <h3 className="font-semibold text-foreground mb-2">{job.title}</h3>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                        <MapPin className="w-4 h-4" />
                        {job.location}
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">
                          {jobApplications.length} applications
                        </span>
                        <button
                          type="button"
                          onClick={() => router.push(`/employer/${encodeURIComponent(job.title)}`)}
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
                          onClick={() => handleJobStateChange(job.id, 'hide')}
                          disabled={jobActionLoading === `${job.id}-hide`}
                          className="btn btn-outline btn-sm"
                        >
                          {jobActionLoading === `${job.id}-hide` ? 'Hiding…' : 'Hide Job'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleJobStateChange(job.id, 'archive')}
                          disabled={jobActionLoading === `${job.id}-archive`}
                          className="btn btn-outline btn-sm"
                        >
                          {jobActionLoading === `${job.id}-archive` ? 'Archiving…' : 'Archive Job'}
                        </button>
                      </div>
                    </div>
                  )
                })}
                {activeJobs.length === 0 && (
                  <div className="rounded-xl border border-dashed border-border/70 p-8 text-center text-muted-foreground md:col-span-2">
                    You have no active jobs right now. Post a new role to start receiving applications.
                  </div>
                )}
              </div>
            </div>
          </div>

          <EmployerApplicationsPage employer={employer} jobs={jobs} applications={applications} />
        </div>
      )}

      {view === 'hidden' && (
        <div className="space-y-6">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Hidden Jobs</h2>
              <p className="card-description">Temporarily removed postings kept off the public board.</p>
            </div>
            <div className="card-content space-y-4">
              {hiddenJobs.length === 0 && (
                <div className="rounded-xl border border-dashed border-border/70 p-8 text-center text-muted-foreground">
                  You have no hidden jobs right now.
                </div>
              )}
              {hiddenJobs.map((job) => (
                <div key={job.id} className="rounded-xl border border-border/70 bg-card/80 p-4">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <h3 className="font-semibold text-foreground">{job.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        Hidden {job.hiddenAt ? new Date(job.hiddenAt).toLocaleDateString() : 'recently'}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handleJobStateChange(job.id, 'unhide')}
                        disabled={jobActionLoading === `${job.id}-unhide`}
                        className="btn btn-sm btn-primary"
                      >
                        {jobActionLoading === `${job.id}-unhide` ? 'Displaying…' : 'Display Job'}
                      </button>
                      <button
                        onClick={() => handleJobStateChange(job.id, 'archive')}
                        disabled={jobActionLoading === `${job.id}-archive`}
                        className="btn btn-sm btn-outline"
                      >
                        {jobActionLoading === `${job.id}-archive` ? 'Archiving…' : 'Archive Job'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {view === 'archived' && (
        <div className="space-y-6">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Archived Jobs</h2>
              <p className="card-description">Closed postings after a successful hire.</p>
            </div>
            <div className="card-content space-y-4">
              {archivedJobs.length === 0 && (
                <div className="rounded-xl border border-dashed border-border/70 p-8 text-center text-muted-foreground">
                  No archived jobs yet.
                </div>
              )}
              {archivedJobs.map((job) => (
                <div key={job.id} className="rounded-xl border border-border/70 bg-card/80 p-4">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <h3 className="font-semibold text-foreground">{job.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        Archived {job.archivedAt ? new Date(job.archivedAt).toLocaleDateString() : 'recently'}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handleJobStateChange(job.id, 'unarchive')}
                        disabled={jobActionLoading === `${job.id}-unarchive`}
                        className="btn btn-sm btn-primary"
                      >
                        {jobActionLoading === `${job.id}-unarchive` ? 'Restoring…' : 'Unarchive'}
                      </button>
                      {job.isHidden && (
                        <button
                          onClick={() => handleJobStateChange(job.id, 'unhide')}
                          disabled={jobActionLoading === `${job.id}-unhide`}
                          className="btn btn-sm btn-outline"
                        >
                          {jobActionLoading === `${job.id}-unhide` ? 'Displaying…' : 'Display Job'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
