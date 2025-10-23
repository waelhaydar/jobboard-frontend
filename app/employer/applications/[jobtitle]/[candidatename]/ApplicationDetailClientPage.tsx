"use client";

import { useState } from 'react'
import JobPostForm from '../../../JobPostForm'
import { ApplicationStatus } from '@prisma/client'
import {
  Mail,
  Phone,
  Linkedin,
  Calendar,
  Award,
  Briefcase,
  GraduationCap,
  Target,
  Download,
  Edit,
  User,
  MapPin,
  Building,
  CheckCircle,
  Clock,
  XCircle,
  AlertCircle,
  Star,
  TrendingUp,
  BookOpen,
  Code,
  Heart
} from 'lucide-react'

interface ApplicationDetailClientPageProps {
  application: any // Replace 'any' with the actual type of application
  jobtitle: string
  candidatename: string
}

export default function ApplicationDetailClientPage({
  application,
  jobtitle,
  candidatename,
}: ApplicationDetailClientPageProps) {
  const [status, setStatus] = useState<ApplicationStatus | null>(
    application.status,
  )
  const [showJobPostForm, setShowJobPostForm] = useState(false)

  const handleStatusChange = async (newStatus: ApplicationStatus) => {
    setStatus(newStatus)
    // Update status in the database
    await fetch(`/api/applications/${application.id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status: newStatus }),
    })
  }

  const handleSaveJobPost = () => {
    setShowJobPostForm(false)
    // Potentially refresh application data or show a success message
  }

  const getStatusColor = (status: ApplicationStatus | null) => {
    switch (status) {
      case 'ACCEPTED': return 'bg-green-50 text-green-700 border-green-200'
      case 'REJECTED': return 'bg-red-50 text-red-700 border-red-200'
      case 'PENDING': return 'bg-yellow-50 text-yellow-700 border-yellow-200'
      case 'VIEWED': return 'bg-blue-50 text-blue-700 border-blue-200'
      default: return 'bg-muted text-muted-foreground border-border'
    }
  }

  const getStatusIcon = (status: ApplicationStatus | null) => {
    switch (status) {
      case 'ACCEPTED': return <CheckCircle className="w-4 h-4" />
      case 'REJECTED': return <XCircle className="w-4 h-4" />
      case 'PENDING': return <Clock className="w-4 h-4" />
      case 'VIEWED': return <AlertCircle className="w-4 h-4" />
      default: return <Clock className="w-4 h-4" />
    }
  }

  const parseSkills = (skillsString: string | null) => {
    if (!skillsString) return []
    try {
      return JSON.parse(skillsString)
    } catch {
      return skillsString.split(',').map(s => s.trim())
    }
  }

  const parsePositions = (positionsString: string | null) => {
    if (!positionsString) return []
    try {
      return JSON.parse(positionsString)
    } catch {
      return []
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

  const hardSkills = parseSkills(application.hardSkills)
  const softSkills = parseSkills(application.softSkills)
  const lastPositions = parsePositions(application.last3Positions)
  const topKeywords = parseKeywords(application.topKeywords)

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header Section */}
        <div className="bg-card rounded-xl shadow-lg border border-border overflow-hidden">
          <div className="bg-gradient-to-r from-primary to-secondary px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-background/20 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-primary-foreground">
                    {application.candidate?.name || application.extractedName || decodeURIComponent(candidatename)}
                  </h1>
                  <p className="text-primary-foreground/80">
                    Applied for: {decodeURIComponent(jobtitle)}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className={`px-4 py-2 rounded-full border flex items-center space-x-2 ${getStatusColor(status)}`}>
                  {getStatusIcon(status)}
                  <span className="font-medium">{status?.replace(/_/g, ' ') || 'PENDING'}</span>
                </div>
                <select
                  className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent bg-background"
                  value={status || ''}
                  onChange={(e) => handleStatusChange(e.target.value as ApplicationStatus)}
                >
                  {Object.values(ApplicationStatus).map((s) => (
                    <option key={s} value={s}>
                      {s.replace(/_/g, ' ')}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="px-6 py-4 bg-muted/50 border-b border-border">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-2">
                <Building className="w-5 h-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">Company:</span> {application.job.employer.name}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">Applied:</span> {new Date(application.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin className="w-5 h-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">Location:</span> {application.job.location}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Personal Info & Skills */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            <div className="bg-card rounded-xl shadow-lg border border-border p-6">
              <h2 className="text-xl font-bold text-foreground mb-4 flex items-center">
                <User className="w-5 h-5 mr-2 text-primary" />
                Personal Information
              </h2>
              <div className="space-y-3">
                {application.extractedEmail && (
                  <div className="flex items-center space-x-3 p-3 bg-primary/5 rounded-lg">
                    <Mail className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p className="font-medium text-foreground">{application.extractedEmail}</p>
                    </div>
                  </div>
                )}
                {application.extractedPhone && (
                  <div className="flex items-center space-x-3 p-3 bg-secondary/5 rounded-lg">
                    <Phone className="w-5 h-5 text-secondary" />
                    <div>
                      <p className="text-sm text-muted-foreground">Phone</p>
                      <p className="font-medium text-foreground">{application.extractedPhone}</p>
                    </div>
                  </div>
                )}
                {application.extractedLinkedIn && (
                  <div className="flex items-center space-x-3 p-3 bg-accent/5 rounded-lg">
                    <Linkedin className="w-5 h-5 text-accent" />
                    <div>
                      <p className="text-sm text-muted-foreground">LinkedIn</p>
                      <a href={application.extractedLinkedIn} target="_blank" rel="noopener noreferrer"
                         className="font-medium text-primary hover:underline">
                        {application.extractedLinkedIn}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Skills Section */}
            <div className="bg-card rounded-xl shadow-lg border border-border p-6">
              <h2 className="text-xl font-bold text-foreground mb-4 flex items-center">
                <Code className="w-5 h-5 mr-2 text-primary" />
                Skills & Expertise
              </h2>
              <div className="space-y-4">
                {hardSkills.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-foreground mb-2 flex items-center">
                      <Target className="w-4 h-4 mr-1 text-primary" />
                      Technical Skills
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {hardSkills.map((skill: string, index: number) => (
                        <span key={index} className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {softSkills.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-foreground mb-2 flex items-center">
                      <Heart className="w-4 h-4 mr-1 text-secondary" />
                      Soft Skills
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {softSkills.map((skill: string, index: number) => (
                        <span key={index} className="px-3 py-1 bg-secondary/10 text-secondary rounded-full text-sm font-medium">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {application.extractedSkills && (
                  <div>
                    <h3 className="font-semibold text-foreground mb-3">Extracted Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {(() => {
                        try {
                          const skills = JSON.parse(application.extractedSkills)
                          return skills.map((skill: string, index: number) => (
                            <span key={index} className="px-3 py-1 bg-accent/10 text-accent rounded-full text-sm font-medium border border-accent/20">
                              {skill}
                            </span>
                          ))
                        } catch {
                          return (
                            <span className="px-3 py-1 bg-accent/10 text-accent rounded-full text-sm font-medium border border-accent/20">
                              {application.extractedSkills}
                            </span>
                          )
                        }
                      })()}
                    </div>
                  </div>
                )}
                {application.totalSkills && (
                  <div className="bg-muted rounded-lg p-3">
                    <p className="text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">Total Skills Identified:</span> {application.totalSkills}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Career History */}
            {(lastPositions.length > 0 || application.careerLevel) && (
              <div className="bg-card rounded-xl shadow-lg border border-border p-6">
                <h2 className="text-xl font-bold text-foreground mb-4 flex items-center">
                  <Briefcase className="w-5 h-5 mr-2 text-primary" />
                  Career Information
                </h2>
                <div className="space-y-4">
                  {application.careerLevel && (
                    <div className="bg-primary/5 rounded-lg p-3">
                      <p className="text-sm text-muted-foreground mb-1">Career Level</p>
                      <p className="font-medium text-primary">{application.careerLevel}</p>
                    </div>
                  )}
                  {lastPositions.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-foreground mb-3">Recent Positions</h3>
                      <div className="space-y-3">
                        {lastPositions.map((position: any, index: number) => (
                          <div key={index} className="flex items-start space-x-3 p-3 bg-muted rounded-lg">
                            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                              <Briefcase className="w-4 h-4 text-primary" />
                            </div>
                            <div className="flex-1">
                              <h4 className="font-medium text-foreground">{position.title || position.position}</h4>
                              <p className="text-sm text-muted-foreground">{position.company || position.organization}</p>
                              {position.duration && (
                                <p className="text-xs text-muted-foreground">{position.duration}</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Resume Preview */}
            {application.extractedText && (
              <div className="bg-card rounded-xl shadow-lg border border-border p-6">
                <h2 className="text-xl font-bold text-foreground mb-4 flex items-center">
                  <BookOpen className="w-5 h-5 mr-2 text-primary" />
                  Resume Preview
                </h2>
                <div className="max-h-96 overflow-y-auto bg-muted rounded-lg p-4 border border-border">
                  <p className="text-foreground whitespace-pre-wrap leading-relaxed">
                    {application.extractedText}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Analysis & Actions */}
          <div className="space-y-6">
            {/* Job Fit Analysis */}
            <div className="bg-card rounded-xl shadow-lg border border-border p-6">
              <h2 className="text-xl font-bold text-foreground mb-4 flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-primary" />
                Job Fit Analysis
              </h2>
              <div className="space-y-4">
                {/* Score */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-muted-foreground">Match Score</span>
                    <span className="text-lg font-bold text-foreground">{application.score}/100</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-3">
                    <div
                      className="bg-gradient-to-r from-primary to-secondary h-3 rounded-full transition-all duration-500"
                      style={{ width: `${application.score}%` }}
                    ></div>
                  </div>
                </div>

                {/* Experience Match */}
                {application.experienceRelatedToJob && (
                  <div className="bg-primary/5 rounded-lg p-3">
                    <p className="text-sm text-muted-foreground mb-1">Experience Relevance</p>
                    <p className="font-medium text-primary">{application.experienceRelatedToJob}%</p>
                  </div>
                )}

                {/* Years of Experience */}
                {application.yearsExperience && (
                  <div className="bg-accent/5 rounded-lg p-3">
                    <p className="text-sm text-muted-foreground mb-1">Years of Experience</p>
                    <p className="font-medium text-accent">{application.yearsExperience} years</p>
                  </div>
                )}

                {/* Education Level */}
                {application.educationLevel && (
                  <div className="bg-muted rounded-lg p-3">
                    <div className="flex items-center space-x-2">
                      <GraduationCap className="w-4 h-4 text-primary" />
                      <div>
                        <p className="text-sm text-muted-foreground">Education</p>
                        <p className="font-medium text-foreground">{application.educationLevel}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Top Keywords */}
            {(topKeywords.length > 0 || application.textPreview) && (
              <div className="bg-card rounded-xl shadow-lg border border-border p-6">
                <h2 className="text-xl font-bold text-foreground mb-4 flex items-center">
                  <Star className="w-5 h-5 mr-2 text-primary" />
                  Keywords & Preview
                </h2>
                <div className="space-y-4">
                  {topKeywords.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-foreground mb-2">Top Keywords</h3>
                      <div className="flex flex-wrap gap-2">
                        {topKeywords.slice(0, 10).map((keyword: string, index: number) => (
                          <span key={index} className="px-2 py-1 bg-primary/10 text-primary rounded text-xs font-medium">
                            {keyword}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {application.textPreview && (
                    <div>
                      <h3 className="font-semibold text-foreground mb-2">Text Preview</h3>
                      <div className="bg-muted rounded-lg p-3">
                        <p className="text-muted-foreground text-sm">{application.textPreview}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="bg-card rounded-xl shadow-lg border border-border p-6">
              <h2 className="text-xl font-bold text-foreground mb-4">Actions</h2>
              <div className="space-y-3">
                <button
                  onClick={() => setShowJobPostForm(true)}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                >
                  <Edit className="w-4 h-4" />
                  <span>Edit Job Post</span>
                </button>
                <a
                  href={application.resumePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/90 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Resume</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Job Post Form Modal */}
        {showJobPostForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-2xl bg-card rounded-xl shadow-2xl border border-border">
              <div className="p-6">
                <h2 className="text-2xl font-bold text-foreground mb-4">Edit Job Post</h2>
                <JobPostForm
                  employerId={application.job.employerId}
                  job={application.job}
                  onSuccess={handleSaveJobPost}
                  onCancel={() => setShowJobPostForm(false)}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}