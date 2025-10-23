'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Download,
  Mail,
  Phone,
  Star,
  User,
  Briefcase,
  GraduationCap,
  Target,
  TrendingUp,
  Code,
  Heart,
  Users,
  BarChart3,
  CheckSquare,
  Square,
  Zap,
  Award,
  BookOpen,
  MapPin,
  Building,
  Calendar,
} from 'lucide-react'
import Link from 'next/link'
import { ApplicationStatus } from '@prisma/client'

// Types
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

// Helper functions
const parseSkills = (skillsString: string | null) => {
  if (!skillsString) return []
  try {
    return JSON.parse(skillsString)
  } catch {
    return skillsString.split(',').map(s => s.trim())
  }
}

const parseKeywords = (keywordsString: string | null) => {
  if (!keywordsString) return []
  try {
    return JSON.parse(keywordsString)
  } catch {
    return []
  }
}

const getStatusColor = (status: ApplicationStatus) => {
  switch (status) {
    case 'ACCEPTED': return 'bg-green-50 text-green-700 border-green-200'
    case 'REJECTED': return 'bg-red-50 text-red-700 border-red-200'
    case 'PENDING': return 'bg-yellow-50 text-yellow-700 border-yellow-200'
    case 'VIEWED': return 'bg-blue-50 text-blue-700 border-blue-200'
    default: return 'bg-muted text-muted-foreground border-border'
  }
}

const getStatusIcon = (status: ApplicationStatus) => {
  switch (status) {
    case 'ACCEPTED': return <CheckCircle className="w-4 h-4" />
    case 'REJECTED': return <XCircle className="w-4 h-4" />
    case 'PENDING': return <Clock className="w-4 h-4" />
    case 'VIEWED': return <Eye className="w-4 h-4" />
    default: return <Clock className="w-4 h-4" />
  }
}

const getScoreColor = (score: number | null) => {
  if (score === null) return 'text-muted-foreground'
  if (score >= 80) return 'text-green-600'
  if (score >= 60) return 'text-blue-600'
  if (score >= 40) return 'text-yellow-600'
  return 'text-red-600'
}

// Main Component
export default function JobApplicationsClientPage({
  applications,
  job,
  employer,
}: JobApplicationsClientPageProps) {
  const router = useRouter()
  const [selectedApplications, setSelectedApplications] = useState<number[]>([])
  const [showComparison, setShowComparison] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  const maxSelections = 5

  const handleSelectApplication = (applicationId: number) => {
    setSelectedApplications(prev => {
      if (prev.includes(applicationId)) {
        return prev.filter(id => id !== applicationId)
      } else if (prev.length < maxSelections) {
        return [...prev, applicationId]
      }
      return prev
    })
  }

  const handleSelectAll = () => {
    if (selectedApplications.length === applications.length) {
      setSelectedApplications([])
    } else {
      setSelectedApplications(applications.slice(0, maxSelections).map(app => app.id))
    }
  }

  const handleAcceptSelected = async () => {
    if (selectedApplications.length === 0) return

    setUpdatingStatus(true)
    try {
      const promises = selectedApplications.map(id =>
        fetch(`/api/applications/${id}/status`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status: 'ACCEPTED' }),
        })
      )

      await Promise.all(promises)
      // Refresh the page to show updated status
      router.refresh()
      setSelectedApplications([])
    } catch (error) {
      console.error('Failed to update application statuses:', error)
    } finally {
      setUpdatingStatus(false)
    }
  }

  const selectedAppsData = useMemo(() => {
    return applications.filter(app => selectedApplications.includes(app.id))
  }, [applications, selectedApplications])

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="bg-card rounded-xl shadow-lg border border-border overflow-hidden">
          <div className="bg-gradient-to-r from-primary to-secondary px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Link href="/employer/applications" className="btn btn-outline btn-sm">
                  <ArrowLeft className="w-4 h-4" />
                </Link>
                <div>
                  <h1 className="text-2xl font-bold text-primary-foreground">
                    Applications for: {job.title}
                  </h1>
                  <p className="text-primary-foreground/80">
                    {employer.companyName} • {job.location}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-primary-foreground/80 text-sm">
                  {applications.length} applications
                </div>
              </div>
            </div>
          </div>

          <div className="px-6 py-4 bg-muted/50 border-b border-border">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center space-x-4">
                <button
                  onClick={handleSelectAll}
                  className="btn btn-outline btn-sm flex items-center gap-2"
                >
                  {selectedApplications.length === applications.length ? (
                    <CheckSquare className="w-4 h-4" />
                  ) : (
                    <Square className="w-4 h-4" />
                  )}
                  {selectedApplications.length === applications.length ? 'Deselect All' : 'Select All'}
                </button>
                <span className="text-sm text-muted-foreground">
                  {selectedApplications.length}/{maxSelections} selected
                </span>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setShowComparison(true)}
                  disabled={selectedApplications.length === 0}
                  className="btn btn-outline btn-sm flex items-center gap-2 disabled:opacity-50"
                >
                  <BarChart3 className="w-4 h-4" />
                  Compare Selected
                </button>
                <button
                  onClick={handleAcceptSelected}
                  disabled={selectedApplications.length === 0 || updatingStatus}
                  className="btn btn-primary btn-sm flex items-center gap-2 disabled:opacity-50"
                >
                  <CheckCircle className="w-4 h-4" />
                  {updatingStatus ? 'Updating...' : 'Accept Selected'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Applications List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {applications.map((application) => {
            const candidateName = application.candidate?.name || application.extractedName || 'Unknown Candidate'
            const candidateEmail = application.candidate?.email || application.extractedEmail || 'No email'
            const candidatePhone = application.candidate?.mobileNumber || application.extractedPhone || 'No phone'
            const hardSkills = parseSkills(application.hardSkills)
            const softSkills = parseSkills(application.softSkills)
            const topKeywords = parseKeywords(application.topKeywords)

            const isSelected = selectedApplications.includes(application.id)
            const canSelect = !isSelected && selectedApplications.length >= maxSelections

            return (
              <div
                key={application.id}
                className={`bg-card rounded-xl shadow-lg border transition-all duration-200 ${
                  isSelected ? 'border-primary ring-2 ring-primary/20' : 'border-border'
                } overflow-hidden`}
              >
                {/* Selection Checkbox */}
                <div className="p-4 border-b border-border">
                  <button
                    onClick={() => handleSelectApplication(application.id)}
                    disabled={canSelect}
                    className={`w-full flex items-center gap-3 p-2 rounded-lg transition-colors ${
                      canSelect ? 'opacity-50 cursor-not-allowed' : 'hover:bg-muted cursor-pointer'
                    }`}
                  >
                    {isSelected ? (
                      <CheckSquare className="w-5 h-5 text-primary" />
                    ) : (
                      <Square className="w-5 h-5 text-muted-foreground" />
                    )}
                    <span className="font-medium text-sm">
                      {isSelected ? 'Selected' : canSelect ? 'Max Reached' : 'Select'}
                    </span>
                  </button>
                </div>

                {/* Application Card */}
                <div className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground text-lg mb-1">{candidateName}</h3>
                      <div className={`badge border ${getStatusColor(application.status)}`}>
                        <span className="flex items-center gap-1">
                          {getStatusIcon(application.status)}
                          {application.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                    </div>
                    {application.score !== null && (
                      <div className="text-right">
                        <div className={`text-xl font-bold ${getScoreColor(application.score)}`}>
                          {application.score}%
                        </div>
                        <div className="text-xs text-muted-foreground">Match</div>
                      </div>
                    )}
                  </div>

                  {/* Contact Info */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Mail className="w-4 h-4" />
                      <span className="truncate">{candidateEmail}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Phone className="w-4 h-4" />
                      <span>{candidatePhone}</span>
                    </div>
                  </div>

                  {/* Skills Preview */}
                  {(hardSkills.length > 0 || softSkills.length > 0) && (
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-foreground mb-2">Skills</h4>
                      <div className="flex flex-wrap gap-1">
                        {[...hardSkills.slice(0, 3), ...softSkills.slice(0, 2)].map((skill, index) => (
                          <span key={index} className="px-2 py-1 bg-primary/10 text-primary rounded text-xs font-medium">
                            {skill}
                          </span>
                        ))}
                        {(hardSkills.length + softSkills.length) > 5 && (
                          <span className="px-2 py-1 bg-muted text-muted-foreground rounded text-xs">
                            +{(hardSkills.length + softSkills.length) - 5} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Career Info */}
                  {(application.careerLevel || application.yearsExperience) && (
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-foreground mb-2">Career</h4>
                      <div className="space-y-1">
                        {application.careerLevel && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Briefcase className="w-4 h-4" />
                            <span>{application.careerLevel}</span>
                          </div>
                        )}
                        {application.yearsExperience && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="w-4 h-4" />
                            <span>{application.yearsExperience} years experience</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Link
                      href={`/employer/applications/${encodeURIComponent(job.title)}/${encodeURIComponent(candidateName)}`}
                      className="btn btn-outline btn-sm flex-1 flex items-center justify-center gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Empty State */}
        {applications.length === 0 && (
          <div className="card p-12 text-center">
            <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No applications yet</h3>
            <p className="text-muted-foreground mb-6">
              No applications have been received for this job yet.
            </p>
            <Link href="/employer" className="btn btn-primary">
              Back to Jobs
            </Link>
          </div>
        )}

        {/* Comparison Modal */}
        {showComparison && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-7xl bg-card rounded-xl shadow-2xl border border-border max-h-[90vh] overflow-hidden">
              <div className="p-6 border-b border-border">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-foreground">Compare Selected Applicants</h2>
                  <button
                    onClick={() => setShowComparison(false)}
                    className="btn btn-outline btn-sm"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                <div className={`grid grid-cols-1 md:grid-cols-${Math.min(selectedAppsData.length, 3)} gap-6`}>
                  {selectedAppsData.map((application) => {
                    const candidateName = application.candidate?.name || application.extractedName || 'Unknown'
                    const hardSkills = parseSkills(application.hardSkills)
                    const softSkills = parseSkills(application.softSkills)
                    const topKeywords = parseKeywords(application.topKeywords)

                    return (
                      <div key={application.id} className="bg-muted/50 rounded-lg p-4">
                        <div className="text-center mb-4">
                          <h3 className="font-bold text-lg text-foreground">{candidateName}</h3>
                          <div className={`badge ${getStatusColor(application.status)} border mt-2`}>
                            {application.status.replace(/_/g, ' ')}
                          </div>
                        </div>

                        {/* Score */}
                        <div className="mb-4 text-center">
                          <div className={`text-3xl font-bold ${getScoreColor(application.score)}`}>
                            {application.score || 0}%
                          </div>
                          <div className="text-sm text-muted-foreground">Match Score</div>
                        </div>

                        {/* Career Level */}
                        <div className="mb-4">
                          <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                            <Briefcase className="w-4 h-4" />
                            Career Level
                          </h4>
                          <p className="text-muted-foreground">{application.careerLevel || 'Not specified'}</p>
                        </div>

                        {/* Experience */}
                        <div className="mb-4">
                          <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            Experience
                          </h4>
                          <p className="text-muted-foreground">
                            {application.yearsExperience ? `${application.yearsExperience} years` : 'Not specified'}
                          </p>
                          {application.experienceRelatedToJob && (
                            <p className="text-sm text-muted-foreground">
                              {application.experienceRelatedToJob}% relevant to job
                            </p>
                          )}
                        </div>

                        {/* Education */}
                        <div className="mb-4">
                          <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                            <GraduationCap className="w-4 h-4" />
                            Education
                          </h4>
                          <p className="text-muted-foreground">{application.educationLevel || 'Not specified'}</p>
                        </div>

                        {/* Hard Skills */}
                        <div className="mb-4">
                          <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                            <Code className="w-4 h-4" />
                            Technical Skills
                          </h4>
                          <div className="flex flex-wrap gap-1">
                            {hardSkills.length > 0 ? (
                              hardSkills.map((skill, index) => (
                                <span key={index} className="px-2 py-1 bg-primary/10 text-primary rounded text-xs font-medium">
                                  {skill}
                                </span>
                              ))
                            ) : (
                              <span className="text-muted-foreground text-sm">No technical skills listed</span>
                            )}
                          </div>
                        </div>

                        {/* Soft Skills */}
                        <div className="mb-4">
                          <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                            <Heart className="w-4 h-4" />
                            Soft Skills
                          </h4>
                          <div className="flex flex-wrap gap-1">
                            {softSkills.length > 0 ? (
                              softSkills.map((skill, index) => (
                                <span key={index} className="px-2 py-1 bg-secondary/10 text-secondary rounded text-xs font-medium">
                                  {skill}
                                </span>
                              ))
                            ) : (
                              <span className="text-muted-foreground text-sm">No soft skills listed</span>
                            )}
                          </div>
                        </div>

                        {/* Top Keywords */}
                        {topKeywords.length > 0 && (
                          <div className="mb-4">
                            <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                              <Star className="w-4 h-4" />
                              Top Keywords
                            </h4>
                            <div className="flex flex-wrap gap-1">
                              {topKeywords.slice(0, 10).map((keyword, index) => (
                                <span key={index} className="px-2 py-1 bg-accent/10 text-accent rounded text-xs font-medium">
                                  {keyword}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
