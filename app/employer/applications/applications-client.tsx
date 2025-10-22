'use client'

import { useState, useMemo } from 'react'
import { Search, Filter, Download, Eye, Mail, Phone, Calendar, Building, MapPin, Users, BarChart3, CheckCircle, Clock, XCircle, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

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

interface EmployerApplicationsPageProps {
  employer: Employer
  jobs: Job[]
  applications: Application[]
}

// Sub-components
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
    <div className="card p-6 hover:shadow-md transition-shadow duration-200">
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
export default function EmployerApplicationsPage({ employer, jobs, applications }: EmployerApplicationsPageProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedJob, setSelectedJob] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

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

  const handleViewApplication = (application: Application) => {
    // Navigate to application details page using job title and candidate name
    const jobTitle = encodeURIComponent(application.job.title)
      const candidateName = encodeURIComponent(application.candidate?.name || application.extractedName || 'Unknown')
      window.location.href = `/employer/applications/${jobTitle}/${candidateName}`
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container-responsive py-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/employer" className="btn btn-outline mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Link>

          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
            <div>
              <h1 className="heading-lg text-foreground mb-2">
                Applications for <span className="gradient-text">{employer?.companyName || 'Company'}</span>
              </h1>
              <p className="text-muted-foreground">Review and manage job applications</p>
            </div>
            <div className="flex gap-3">
              <button className="btn btn-outline">
                <Download className="w-4 h-4" />
                Export
              </button>
              <Link href="/employer" className="btn btn-primary">
                <Building className="w-4 h-4" />
                Back to Dashboard
              </Link>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="card p-6 mb-6">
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

            {/* Status Filter */}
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
              <Link href="/employer" className="btn btn-primary">
                Post Your First Job
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
