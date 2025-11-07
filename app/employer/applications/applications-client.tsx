'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  Download,
  Eye,
  Mail,
  Phone,
  Building,
  Users,
  CheckCircle,
  Clock,
  XCircle,
  CalendarDays,
  Link2,
  Copy,
} from 'lucide-react'
import Link from 'next/link'
import EmployerPageHero from '../../../components/EmployerPageHero'
import { InterviewSchedulerModal } from '@/components/employer/InterviewSchedulerModal'
import { toast } from 'sonner'
import type { InterviewRecord } from '../../../types/interview'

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

type Interview = InterviewRecord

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
  interview?: Interview | null
}

interface Employer {
  id: number
  companyName: string
  email: string
  approved: boolean
}

const normaliseStatus = (status: string) => status?.toLowerCase() ?? ''

const formatStatusLabel = (status: string) => {
  const normalised = normaliseStatus(status)
  if (normalised === 'accepted' || normalised === 'approved') {
    return 'Shortlisted'
  }
  return status.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())
}

const getStatusIcon = (status: string) => {
  switch (normaliseStatus(status)) {
    case 'accepted':
    case 'approved':
      return <CheckCircle className="w-4 h-4 text-green-600" />
    case 'rejected':
      return <XCircle className="w-4 h-4 text-red-600" />
    default:
      return <Clock className="w-4 h-4 text-yellow-600" />
  }
}

const getStatusColor = (status: string) => {
  switch (normaliseStatus(status)) {
    case 'accepted':
    case 'approved':
      return 'bg-green-100 text-green-800 border-green-200'
    case 'rejected':
      return 'bg-red-100 text-red-800 border-red-200'
    default:
      return 'bg-yellow-100 text-yellow-800 border-yellow-200'
  }
}

const isShortlistedStatus = (status: string) => {
  const normalized = normaliseStatus(status)
  return normalized === 'accepted' || normalized === 'approved'
}

const formatInterviewDate = (value: string) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

const meetingTypeBadge: Record<'TEAMS' | 'PHOENIX_CALL', string> = {
  TEAMS: 'Teams link',
  PHOENIX_CALL: 'Phoenix call',
}

const buildInterviewState = (applications: Application[]) => {
  return applications.reduce<Record<number, Interview>>((acc, application) => {
    if (application.interview) {
      acc[application.id] = application.interview
    }
    return acc
  }, {})
}

interface EmployerApplicationsPageProps {
  employer: Employer
  jobs: Job[]
  applications: Application[]
}

// Sub-components
interface ApplicationCardProps {
  application: Application
  interview?: Interview | null
  canSchedule: boolean
  onView: (app: Application) => void
  onSchedule: (app: Application) => void
  onCopyLink: (link: string) => void
}

const ApplicationCard = ({ application, interview, canSchedule, onView, onSchedule, onCopyLink }: ApplicationCardProps) => {
  const candidateName = application.candidate?.name || application.extractedName || 'Unknown Candidate'
  const candidateEmail = application.candidate?.email || application.extractedEmail || 'No email'
  const candidatePhone = application.candidate?.mobileNumber || application.extractedPhone || 'No phone'
  const activeInterview = interview ?? null

  return (
    <div className="card p-6 transition-colors duration-200 hover:border-primary/40 hover:bg-primary/5">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="font-semibold text-foreground text-lg mb-1">{candidateName}</h3>
          <p className="text-sm text-muted-foreground mb-2">{application.job.title}</p>
          <div className={`badge ${getStatusColor(application.status)} border`}>
            <span className="flex items-center gap-1">
              {getStatusIcon(application.status)}
              {formatStatusLabel(application.status)}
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

      {activeInterview && (
        <div className="mt-4 space-y-3 rounded-xl border border-dashed border-primary/40 bg-primary/5 p-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-semibold text-foreground">
              <CalendarDays className="h-4 w-4 text-primary" />
              {formatInterviewDate(activeInterview.scheduledFor)}
            </div>
            <span className="badge border-primary/30 bg-white/50 text-xs uppercase tracking-wide text-primary">
              {meetingTypeBadge[activeInterview.meetingType]}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground sm:text-sm">
            <Link2 className="h-4 w-4" />
            <a
              href={activeInterview.meetingLink}
              target="_blank"
              rel="noreferrer"
              className="truncate font-medium text-primary hover:underline"
            >
              Join link
            </a>
            <button
              type="button"
              onClick={() => onCopyLink(activeInterview.meetingLink)}
              className="btn btn-ghost btn-xs gap-1"
            >
              <Copy className="h-3.5 w-3.5" />
              Copy
            </button>
          </div>
          {activeInterview.agenda && (
            <p className="text-xs leading-relaxed text-muted-foreground">{activeInterview.agenda}</p>
          )}
        </div>
      )}

      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <button
          onClick={() => onView(application)}
          className="btn btn-outline btn-sm flex-1"
        >
          <Eye className="w-4 h-4" />
          View Details
        </button>
        <button className="btn btn-outline btn-sm flex-1">
          <Mail className="w-4 h-4" />
          Contact
        </button>
        {canSchedule && (
          <button
            type="button"
            onClick={() => onSchedule(application)}
            className="btn btn-primary btn-sm flex-1"
          >
            <CalendarDays className="w-4 h-4" />
            {activeInterview ? 'Reschedule' : 'Schedule Interview'}
          </button>
        )}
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
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null)
  const [scheduledInterviews, setScheduledInterviews] = useState<Record<number, Interview>>(() =>
    buildInterviewState(applications)
  )

  const openScheduler = (application: Application) => {
    if (!isShortlistedStatus(application.status)) {
      toast.error('Only shortlisted candidates can be scheduled for interviews')
      return
    }
    setSelectedApplication(application)
  }

  const closeScheduler = () => setSelectedApplication(null)

  const handleInterviewSaved = (interview: Interview) => {
    setScheduledInterviews((prev) => ({
      ...prev,
      [interview.applicationId]: interview,
    }))
  }

  const handleCopyLink = async (link: string) => {
    try {
      if (!(navigator && navigator.clipboard)) {
        throw new Error('Clipboard is not available')
      }
      await navigator.clipboard.writeText(link)
      toast.success('Interview link copied')
    } catch (error: any) {
      toast.error(error.message || 'Unable to copy link')
    }
  }

  useEffect(() => {
    setScheduledInterviews((prev) => {
      const next = { ...prev }
      applications.forEach((application) => {
        if (application.interview) {
          next[application.id] = application.interview
        }
      })
      return next
    })
  }, [applications])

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
      const normalisedStatus = normaliseStatus(app.status)
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'shortlisted' && (normalisedStatus === 'accepted' || normalisedStatus === 'approved')) ||
        normalisedStatus === statusFilter.toLowerCase()

      return matchesSearch && matchesJob && matchesStatus
    })
  }, [applications, searchTerm, selectedJob, statusFilter])

  const handleViewApplication = (application: Application) => {
    // Navigate to application details page using job title and candidate name
    const jobTitle = encodeURIComponent(application.job.title)
      const candidateName = encodeURIComponent(application.candidate?.name || application.extractedName || 'Unknown')
      window.location.href = `/employer/applications/${jobTitle}/${candidateName}`
  }

  const modalInterview =
    selectedApplication
      ? scheduledInterviews[selectedApplication.id] ?? selectedApplication.interview ?? null
      : null
  const schedulerCandidateName =
    selectedApplication?.candidate?.name || selectedApplication?.extractedName || 'Candidate'
  const schedulerJobTitle = selectedApplication?.job.title || 'Role'

  return (
    <div className="space-y-8">
      <EmployerPageHero
        breadcrumbs={[
          { label: 'Dashboard', href: '/employer' },
          { label: 'Applications' },
        ]}
        title={
          <span>
            Applications for{' '}
            <span className="gradient-text">{employer?.companyName || 'Company'}</span>
          </span>
        }
        subtitle="Review and manage job applications"
        actions={
          <>
            <button className="btn btn-outline btn-md">
              <Download className="w-4 h-4" />
              Export
            </button>
            <Link href="/employer" className="btn btn-primary btn-md">
              <Building className="w-4 h-4" />
              Back to Dashboard
            </Link>
          </>
        }
      />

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

          {/* Status Filter */}
          <div className="flex gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="viewed">Viewed</option>
              <option value="shortlisted">Shortlisted</option>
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
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filteredApplications.map((application) => {
          const interview = scheduledInterviews[application.id] ?? application.interview ?? null
          return (
            <ApplicationCard
              key={application.id}
              application={application}
              interview={interview}
              canSchedule={isShortlistedStatus(application.status)}
              onView={handleViewApplication}
              onSchedule={openScheduler}
              onCopyLink={handleCopyLink}
            />
          )
        })}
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
            <Link href="/employer" className="btn btn-primary btn-md">
              Post Your First Job
            </Link>
          )}
        </div>
      )}

      <InterviewSchedulerModal
        open={Boolean(selectedApplication)}
        applicationId={selectedApplication?.id ?? null}
        candidateName={schedulerCandidateName}
        jobTitle={schedulerJobTitle}
        interview={modalInterview}
        onClose={closeScheduler}
        onSaved={handleInterviewSaved}
      />
    </div>
  )
}
