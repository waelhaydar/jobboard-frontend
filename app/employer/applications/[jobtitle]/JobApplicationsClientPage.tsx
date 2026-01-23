"use client"

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Mail,
  Phone,
  Users,
  BarChart3,
  CheckSquare,
  Square,
  Briefcase,
  Calendar,
  CalendarDays,
  GraduationCap,
  Target,
  Star,
  Heart,
  Code,
  Link2,
  Copy,
} from 'lucide-react'
// import { ApplicationStatus } from '@prisma/client'
type ApplicationStatus = 'pending' | 'reviewed' | 'accepted' | 'rejected' | 'ACCEPTED' | 'HIRED' | 'REJECTED' | 'PENDING' | 'VIEWED'
import EmployerPageHero from '../../../../components/EmployerPageHero'
import { toast } from 'sonner'
import type { InterviewRecord } from '@/types/interview'

interface Application {
  id: number
  status: ApplicationStatus
  extractedName: string | null
  extractedEmail: string | null
  extractedPhone: string | null
  extractedSkills: string | null
  score: number | null
  careerLevel: string | null
  yearsExperience: number | null
  experienceRelatedToJob: number | null
  educationLevel: string | null
  hardSkills: string | null
  softSkills: string | null
  topKeywords: string | null
  textPreview: string | null
  createdAt: string
  candidate: {
    id: number
    name: string | null
    email: string | null
    mobileNumber: string | null
  } | null
  job: {
    title: string
    location: string
  }
  interview?: InterviewRecord | null
}

interface Job {
  id: string
  title: string
  location: string
  description: string
}

interface Employer {
  id: number
  companyName: string
}

interface JobApplicationsClientPageProps {
  applications: Application[]
  job: Job
  employer: Employer
}

const parseSkills = (value: string | null) => {
  if (!value) return [] as string[]
  try {
    return JSON.parse(value) as string[]
  } catch {
    return value.split(',').map((item) => item.trim()).filter(Boolean)
  }
}

const formatStatusBadge = (status: ApplicationStatus) => {
  switch (status) {
    case 'ACCEPTED':
      return 'bg-green-50 text-green-700 border-green-200'
    case 'HIRED':
      return 'bg-primary/10 text-primary border-primary/30'
    case 'REJECTED':
      return 'bg-red-50 text-red-700 border-red-200'
    case 'VIEWED':
      return 'bg-blue-50 text-blue-700 border-blue-200'
    default:
      return 'bg-yellow-50 text-yellow-700 border-yellow-200'
  }
}

const statusIcon = (status: ApplicationStatus) => {
  switch (status) {
    case 'ACCEPTED':
      return <CheckCircle className="w-4 h-4" />
    case 'HIRED':
      return <CheckSquare className="w-4 h-4" />
    case 'REJECTED':
      return <XCircle className="w-4 h-4" />
    case 'VIEWED':
      return <Eye className="w-4 h-4" />
    default:
      return <Clock className="w-4 h-4" />
  }
}

const formatStatusLabel = (status: ApplicationStatus) => {
  if (status === 'ACCEPTED') {
    return 'Shortlisted'
  }
  if (status === 'HIRED') {
    return 'Hired'
  }
  return status.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())
}

const meetingTypeBadge: Record<'TEAMS' | 'PHOENIX_CALL', string> = {
  TEAMS: 'Teams link',
  PHOENIX_CALL: 'Phoenix call',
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

const EDUCATION_LABELS: Record<string, string> = {
  high_school: 'High School',
  diploma: 'Diploma',
  associate: 'Associate',
  bachelor: 'Bachelor',
  masters: 'Masters',
  phd: 'PhD',
}

const formatEducationLevel = (value: string | null | undefined) => {
  if (!value) return null
  return EDUCATION_LABELS[value] ?? value.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())
}

const scoreColor = (score: number | null) => {
  if (score === null) return 'text-muted-foreground'
  if (score >= 80) return 'text-green-600'
  if (score >= 60) return 'text-blue-600'
  if (score >= 40) return 'text-yellow-600'
  return 'text-red-600'
}

export default function JobApplicationsClientPage({ applications, job, employer }: JobApplicationsClientPageProps) {
  const router = useRouter()
  const [selected, setSelected] = useState<number[]>([])
  const [showComparison, setShowComparison] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [compareExpanded, setCompareExpanded] = useState<Record<number, boolean>>({})
  const maxSelections = 5

  const toggleSelection = (id: number) => {
    setSelected((prev) =>
      prev.includes(id)
        ? prev.filter((value) => value !== id)
        : prev.length >= maxSelections
        ? prev
        : [...prev, id],
    )
  }

  const toggleAll = () => {
    if (selected.length === applications.length) {
      setSelected([])
    } else {
      setSelected(applications.slice(0, maxSelections).map((app) => app.id))
    }
  }

  const handleShortlistSelected = async () => {
    if (selected.length === 0) return
    setUpdatingStatus(true)
    try {
      await Promise.all(
        selected.map(async (id) => {
          const response = await fetch('/api/application/status', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ applicationId: id, newStatus: 'ACCEPTED' }),
          })
          if (!response.ok) {
            throw new Error(`Failed to update application ${id} status`)
          }
        }),
      )
      router.refresh()
      setSelected([])
    } catch (error) {
      console.error('Failed to update application statuses:', error)
    } finally {
      setUpdatingStatus(false)
    }
  }

  const selectedApps = useMemo(
    () => applications.filter((app) => selected.includes(app.id)),
    [applications, selected],
  )

  const handleCopyLink = async (link: string) => {
    try {
      if (!navigator.clipboard) throw new Error('Clipboard not available')
      await navigator.clipboard.writeText(link)
      toast.success('Interview link copied')
    } catch (error: any) {
      toast.error(error.message || 'Unable to copy link')
    }
  }

  return (
    <div className="space-y-6">
      <EmployerPageHero
        breadcrumbs={[
          { label: 'Dashboard', href: '/employer' },
          { label: job.title, href: `/employer/${encodeURIComponent(job.title)}` },
        ]}
        title={`Applications for ${job.title}`}
        subtitle={`${employer.companyName} - ${job.location}`}
        meta={
          <span className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            {applications.length} applications
          </span>
        }
        actions={
          <button
            type="button"
            onClick={() => router.back()}
            className="btn btn-outline btn-md flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        }
      />

      <div className="card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between p-4">
        <div className="flex items-center gap-4 flex-wrap">
          <button type="button" onClick={toggleAll} className="btn btn-outline btn-sm flex items-center gap-2">
            {selected.length === applications.length ? (
              <CheckSquare className="w-4 h-4" />
            ) : (
              <Square className="w-4 h-4" />
            )}
            {selected.length === applications.length ? 'Deselect All' : 'Select All'}
          </button>
          <span className="text-sm text-muted-foreground">
            {selected.length}/{maxSelections} selected
          </span>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowComparison(true)}
            disabled={selected.length === 0}
            className="btn btn-outline btn-sm flex items-center gap-2 disabled:opacity-50"
          >
            <BarChart3 className="w-4 h-4" />
            Compare Selected
          </button>
          <button
            type="button"
            onClick={handleShortlistSelected}
            disabled={selected.length === 0 || updatingStatus}
            className="btn btn-primary btn-sm flex items-center gap-2 disabled:opacity-50"
          >
            <CheckCircle className="w-4 h-4" />
            {updatingStatus ? 'Updating...' : 'Shortlist Selected'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {applications.map((application) => {
          const candidateName = application.candidate?.name || application.extractedName || 'Unknown Candidate'
          const candidateEmail = application.candidate?.email || application.extractedEmail || 'No email'
          const candidatePhone = application.candidate?.mobileNumber || application.extractedPhone || 'No phone'
          const hardSkills = parseSkills(application.hardSkills)
          const softSkills = parseSkills(application.softSkills)
          const topKeywords = parseSkills(application.topKeywords)
          const isSelected = selected.includes(application.id)
          const selectionDisabled = !isSelected && selected.length >= maxSelections
          const interview = application.interview ?? null

          return (
            <div
              key={application.id}
              className={`card transition-all duration-200 ${
                isSelected ? 'border-primary ring-2 ring-primary/20 bg-primary/5' : 'hover:border-primary/40 hover:bg-primary/5'
              }`}
            >
              <div className="border-b border-border p-4">
                <button
                  type="button"
                  onClick={() => toggleSelection(application.id)}
                  disabled={selectionDisabled}
                  className={`w-full flex items-center gap-3 rounded-lg p-2 transition-colors ${
                    isSelected ? 'bg-primary/10 text-primary' : 'hover:bg-primary/10'
                  }`}
                >
                  <div className={`flex h-5 w-5 items-center justify-center rounded-full border ${isSelected ? 'bg-primary text-white' : 'bg-background'}`}>
                    {isSelected ? <CheckSquare className="h-3 w-3" /> : <Square className="h-3 w-3 text-muted-foreground" />}
                  </div>
                  <span className="text-sm font-medium text-left text-foreground">{candidateName}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{new Date(application.createdAt).toLocaleDateString()}</span>
                </button>
              </div>

              <div className="p-4 space-y-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="w-4 h-4" />
                    <span className="truncate">{candidateEmail}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Phone className="w-4 h-4" />
                    <span>{candidatePhone}</span>
                  </div>
                  <div className={`badge ${formatStatusBadge(application.status)} border mt-2`}>
                    <span className="flex items-center gap-1">
                      {statusIcon(application.status)}
                      {formatStatusLabel(application.status)}
                    </span>
                  </div>
                </div>

                {interview && (
                  <div className="space-y-3 rounded-xl border border-dashed border-primary/40 bg-primary/5 p-4 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 font-semibold text-foreground">
                        <CalendarDays className="h-4 w-4 text-primary" />
                        {formatInterviewDate(interview.scheduledFor)}
                      </div>
                      <span className="badge border-primary/30 bg-card/80/50 text-xs uppercase tracking-wide text-primary">
                        {meetingTypeBadge[interview.meetingType]}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground sm:text-sm">
                      <Link2 className="h-4 w-4" />
                      <a
                        href={interview.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="truncate font-medium text-primary hover:underline"
                      >
                        Join link
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopyLink(interview.meetingLink)}
                        className="btn btn-ghost btn-xs gap-1"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </button>
                    </div>
                    {interview.agenda && (
                      <p className="text-xs leading-relaxed text-muted-foreground">{interview.agenda}</p>
                    )}
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Briefcase className="w-4 h-4" />
                    {application.careerLevel || 'Career level n/a'}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    {application.yearsExperience ? `${application.yearsExperience} years` : 'Experience n/a'}
                  </div>
                  {application.experienceRelatedToJob && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Target className="w-4 h-4" />
                      {application.experienceRelatedToJob}% relevant
                    </div>
                  )}
                  {formatEducationLevel(application.educationLevel) && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <GraduationCap className="w-4 h-4" />
                      {formatEducationLevel(application.educationLevel)}
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <div>
                    <h4 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                      <Code className="w-4 h-4" /> Technical Skills
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {hardSkills.length > 0 ? (
                        hardSkills.map((skill, index) => (
                          <span key={index} className="badge badge-outline text-xs">
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-muted-foreground text-xs">Not specified</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                      <Heart className="w-4 h-4" /> Soft Skills
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {softSkills.length > 0 ? (
                        softSkills.map((skill, index) => (
                          <span key={index} className="badge badge-outline text-xs">
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-muted-foreground text-xs">Not specified</span>
                      )}
                    </div>
                  </div>
                  {topKeywords.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                        <Star className="w-4 h-4" /> Keywords
                      </h4>
                      <div className="flex flex-wrap gap-1">
                        {topKeywords.slice(0, 10).map((keyword, index) => (
                          <span key={index} className="badge badge-outline text-xs">
                            {keyword}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-border pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      router.push(
                        `/employer/applications/${encodeURIComponent(job.title)}/${encodeURIComponent(candidateName)}`,
                      )
                    }
                    className="btn btn-primary btn-sm flex items-center gap-2"
                  >
                    <Eye className="w-4 h-4" />
                    View details
                  </button>
                  <div className={`text-lg font-bold ${scoreColor(application.score)}`}>
                    {application.score ?? 0}%
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {applications.length === 0 && (
        <div className="card p-12 text-center">
          <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No applications yet</h3>
          <p className="text-muted-foreground mb-6">No candidates have applied to this job yet.</p>
          <Link href="/employer" className="btn btn-primary btn-md">
            Back to Dashboard
          </Link>
        </div>
      )}

      {showComparison && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="card w-full max-w-6xl max-h-[90vh] overflow-hidden">
            <div className="card-header flex items-center justify-between">
              <div>
                <h2 className="card-title">Compare Candidates</h2>
                <p className="card-description">Side-by-side comparison of selected applicants</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowComparison(false)} className="btn btn-outline btn-sm">
                  Close
                </button>
                <button type="button" className="btn btn-primary btn-sm">
                  Export
                </button>
              </div>
            </div>
            <div className="card-content overflow-y-auto max-h-[calc(90vh-120px)]">
              <div className={`grid grid-cols-1 md:grid-cols-${Math.max(1, Math.min(selectedApps.length, 3))} gap-6`}>
                {selectedApps.map((application) => {
                  const candidateName = application.candidate?.name || application.extractedName || 'Unknown'
                  const hardSkills = parseSkills(application.hardSkills)
                  const softSkills = parseSkills(application.softSkills)
                  const keywords = parseSkills(application.topKeywords)
                  const expanded = Boolean(compareExpanded[application.id])
                  return (
                    <div key={application.id} className="bg-muted/40 rounded-lg p-4 space-y-4">
                      <div className="text-center space-y-2">
                        <h3 className="font-semibold text-lg text-foreground">{candidateName}</h3>
                        <div className={`badge ${formatStatusBadge(application.status)} border`}>
                          {formatStatusLabel(application.status)}
                        </div>
                        <div className={`text-2xl font-bold ${scoreColor(application.score)}`}>
                          {application.score ?? 0}%
                        </div>
                        <p className="text-xs text-muted-foreground">PhoenixMatch ScoreG��</p>
                      </div>
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Briefcase className="w-4 h-4" />
                          {application.careerLevel || 'Career level n/a'}
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          {application.yearsExperience ? `${application.yearsExperience} years` : 'Experience n/a'}
                        </div>
                        {application.experienceRelatedToJob && (
                          <div className="flex items-center gap-2">
                            <Target className="w-4 h-4" />
                            {application.experienceRelatedToJob}% relevant
                          </div>
                        )}
                        {formatEducationLevel(application.educationLevel) && (
                          <div className="flex items-center gap-2">
                            <GraduationCap className="w-4 h-4" />
                            {formatEducationLevel(application.educationLevel)}
                          </div>
                        )}
                      </div>
                      <div className="border-t border-dashed border-border pt-4">
                        <button
                          type="button"
                          className="btn btn-outline btn-xs w-full"
                          onClick={() =>
                            setCompareExpanded((prev) => ({
                              ...prev,
                              [application.id]: !expanded,
                            }))
                          }
                        >
                          {expanded ? 'Hide details' : 'Show more'}
                        </button>

                        {expanded && (
                          <div className="mt-4 space-y-3">
                            <div>
                              <h4 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                                <Code className="w-4 h-4" /> Technical Skills
                              </h4>
                              <div className="flex flex-wrap gap-1">
                                {hardSkills.length > 0 ? (
                                  hardSkills.map((skill, index) => (
                                    <span key={index} className="badge badge-outline text-xs">
                                      {skill}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-muted-foreground text-xs">Not specified</span>
                                )}
                              </div>
                            </div>
                            <div>
                              <h4 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                                <Heart className="w-4 h-4" /> Soft Skills
                              </h4>
                              <div className="flex flex-wrap gap-1">
                                {softSkills.length > 0 ? (
                                  softSkills.map((skill, index) => (
                                    <span key={index} className="badge badge-outline text-xs">
                                      {skill}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-muted-foreground text-xs">Not specified</span>
                                )}
                              </div>
                            </div>
                            {keywords.length > 0 && (
                              <div>
                                <h4 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                                  <Star className="w-4 h-4" /> Keywords
                                </h4>
                                <div className="flex flex-wrap gap-1">
                                  {keywords.slice(0, 10).map((keyword, index) => (
                                    <span key={index} className="badge badge-outline text-xs">
                                      {keyword}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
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
  )
}
