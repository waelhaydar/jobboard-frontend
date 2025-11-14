'use client'

import { useState, useMemo, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Download, Building, MapPin, Users, BarChart3, Clock, CheckCircle } from 'lucide-react'
import { StatCard } from '../../components/employer/dashboard/StatCard'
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
  const [view, setView] = useState<'overview' | 'applications'>('overview')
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
    { key: 'applications', label: `Active Jobs (${applications?.length || 0})`, icon: Users },
  ] as const

  return (
    <div className="space-y-8">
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

    </div>
  );
}
