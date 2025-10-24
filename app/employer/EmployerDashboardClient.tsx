'use client'

import { useState, useMemo, useEffect } from 'react'
import Link from 'next/link'
import { Search, Filter, Download, Eye, Mail, Phone, Calendar, Building, MapPin, Users, BarChart3, CheckCircle, Clock, XCircle } from 'lucide-react'
import EmployerPageHero from '../../components/EmployerPageHero'

// Types matching Prisma schema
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
  status: string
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
}

interface Employer {
  id: number
  companyName: string
  email: string
  approved: boolean
}

interface EmployerDashboardProps {
  employer: Employer
  jobs: Job[]
  applications: Application[]
}

// Sub-components
const iconStyles: Record<'primary' | 'secondary' | 'accent', string> = {
  primary: 'bg-primary/10 text-primary',
  secondary: 'bg-secondary/10 text-secondary',
  accent: 'bg-accent/10 text-accent',
}

const StatCard = ({ title, value, icon: Icon, color = 'primary' }: { title: string, value: string, icon: any, color?: 'primary' | 'secondary' | 'accent' }) => {
  const iconClassName = iconStyles[color] ?? iconStyles.primary

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
        </div>
        <div className={`p-3 rounded-full ${iconClassName}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  )
}

const ApplicationCard = ({ application, onView }: { application: Application, onView: (app: Application) => void }) => {
  const candidateName = application.candidate?.name || application.extractedName || 'Unknown Candidate'
  const candidateEmail = application.candidate?.email || application.extractedEmail || 'No email'
  const candidatePhone = application.candidate?.mobileNumber || application.extractedPhone || 'No phone'

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case 'rejected':
        return <XCircle className="w-4 h-4 text-red-600" />
      default:
        return <Clock className="w-4 h-4 text-yellow-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200'
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
    }
  }

  return (
    <div className="card p-6 transition-colors duration-200 hover:border-primary/40 hover:bg-primary/5">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="font-semibold text-foreground text-lg mb-1">{candidateName}</h3>
          <p className="text-sm text-muted-foreground mb-2">{application.job.title}</p>
          <div className={`badge ${getStatusColor(application.status)} border`}>
            <span className="flex items-center gap-1">
              {getStatusIcon(application.status)}
              {application.status}
            </span>
          </div>
        </div>
        {application.score !== null && (
          <div className="text-right">
            <div className="text-2xl font-bold text-primary">{application.score}%</div>
            <div className="text-xs text-muted-foreground">Match</div>
          </div>
        )}
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Mail className="w-4 h-4" />
          <span>{candidateEmail}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Phone className="w-4 h-4" />
          <span>{candidatePhone}</span>
        </div>
        {application.extractedSkills && (
          <div className="flex items-start gap-2 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">Skills:</span>
            <span className="line-clamp-2">{application.extractedSkills}</span>
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => onView(application)}
          className="btn btn-outline btn-sm flex-1"
        >
          <Eye className="w-4 h-4" />
          View Details
        </button>
        <button className="btn btn-outline btn-sm">
          <Mail className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

const JobFilter = ({ jobs, selectedJob, onJobChange }: { jobs: Job[], selectedJob: string, onJobChange: (jobId: string) => void }) => (
  <div className="flex flex-wrap gap-2">
    <button
      onClick={() => onJobChange('')}
      className={`badge ${selectedJob === '' ? 'badge-primary' : 'badge-outline'} cursor-pointer`}
    >
      All Jobs
    </button>
    {(jobs || []).map((job) => (
      <button
        key={job.id}
        onClick={() => onJobChange(job.id)}
        className={`badge ${selectedJob === job.id ? 'badge-primary' : 'badge-outline'} cursor-pointer`}
      >
        {job.title}
      </button>
    ))}
  </div>
)

// Main Component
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
            <button className="btn btn-outline">
              <Download className="w-4 h-4" />
              Export
            </button>
            <Link href="/employer/create-job" className="btn btn-primary">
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
                title="Avg. Match Score"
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
                  <button className="btn btn-primary">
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
