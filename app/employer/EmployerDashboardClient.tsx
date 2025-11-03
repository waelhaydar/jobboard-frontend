'use client'

import { useState, useMemo, useEffect } from 'react'
import Link from 'next/link'
import { Search, Download, Building, MapPin, Users, BarChart3, Clock, CheckCircle } from 'lucide-react'
import EmployerPageHero from '../../components/EmployerPageHero'
import { StatCard } from '../../components/employer/dashboard/StatCard'
import { ApplicationCard } from '../../components/employer/dashboard/ApplicationCard'
import { JobFilter } from '../../components/employer/dashboard/JobFilter'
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
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedJob, setSelectedJob] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [view, setView] = useState<'overview' | 'applications'>('overview')

  useEffect(() => {
    if (employer) {
      document.title = `About ${employer.companyName}`
    }
  }, [employer])

  // Filter applications based on search, job, and status
  const filteredApplications = useMemo(() => {
    if (!applications || !Array.isArray(applications)) return [];
    return applications.filter(app => {
      const matchesSearch = searchTerm === '' ||
        (app.candidate?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
         app.candidate?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
         app.extractedName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
         app.extractedEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
         app.job.title.toLowerCase().includes(searchTerm.toLowerCase()))

      const matchesJob = selectedJob === '' || app.jobId === selectedJob
      const matchesStatus = statusFilter === 'all' || app.status.toLowerCase() === statusFilter.toLowerCase()

      return matchesSearch && matchesJob && matchesStatus
    })
  }, [applications, searchTerm, selectedJob, statusFilter])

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

  const handleViewApplication = (application: Application) => {
    // Navigate to application details page using job title and candidate name
    const jobTitle = encodeURIComponent(application.job.title)
      const candidateName = encodeURIComponent(application.candidate?.name || application.extractedName || 'Unknown')
      window.location.href = `/employer/applications/${jobTitle}/${candidateName}`
  }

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
          <div className="flex border-b border-border">
            <button
              onClick={() => setView('overview')}
              className={`px-4 py-2 font-medium border-b-2 transition-colors ${
                view === 'overview'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <BarChart3 className="w-4 h-4 inline mr-2" />
              Overview
            </button>
            <Link
              href="/employer/applications"
              className={`px-4 py-2 font-medium border-b-2 transition-colors ${
                view === 'applications'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <Users className="w-4 h-4 inline mr-2" />
              Applications ({applications?.length || 0})
            </Link>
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
                  {(applications || []).slice(0, 5).map((application) => (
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
                        <div className={`badge ${application.status === 'pending' ? 'badge-outline' : application.status === 'approved' ? 'badge-secondary' : 'badge-destructive'}`}>
                          {application.status}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Active Jobs */}
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Active Jobs</h2>
                <p className="card-description">Your currently posted job positions</p>
              </div>
              <div className="card-content">
                <div className="grid gap-4 md:grid-cols-2">
                  {(jobs || []).map((job) => {
                    const jobApplications = (applications || []).filter(app => app.jobId === job.id)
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
                          <Link href={`/employer/applications/${encodeURIComponent(job.title)}`} className="btn btn-outline btn-sm">
                            Select Candidates
                          </Link>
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
        <div className="space-y-6">
            {/* Filters */}
            <div className="card p-6">
              <div className="flex flex-col lg:flex-row gap-4">
                {/* Search */}
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Search applications..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="input pl-10 w-full"
                    />
                  </div>
                </div>

                {/* Job Filter */}
                <div className="flex gap-3">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="input"
                  >
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>

              {/* Job Quick Filters */}
              <div className="mt-4">
                <JobFilter
                  jobs={jobs}
                  selectedJob={selectedJob}
                  onJobChange={setSelectedJob}
                />
              </div>
            </div>

            {/* Applications Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredApplications.map((application) => (
                <ApplicationCard
                  key={application.id}
                  application={application}
                  onView={handleViewApplication}
                />
              ))}
            </div>

            {/* Empty State */}
            {filteredApplications.length === 0 && (
              <div className="card p-12 text-center">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No applications found</h3>
                <p className="text-muted-foreground mb-6">
                  {(!applications || applications.length === 0)
                    ? "You haven't received any applications yet."
                    : "No applications match your current filters."}
                </p>
                {(!applications || applications.length === 0) && (
                  <button className="btn btn-primary btn-md">
                    Post Your First Job
                  </button>
                )}
              </div>
            )}
        </div>
      )}
    </div>
  )
}
