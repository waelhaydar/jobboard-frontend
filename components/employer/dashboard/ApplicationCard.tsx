'use client'

import { DashboardApplication } from './types'
import { CheckCircle, Clock, Eye, Mail, Phone, XCircle } from 'lucide-react'

interface ApplicationCardProps {
  application: DashboardApplication
  onView: (application: DashboardApplication) => void
}

function getStatusIcon(status: string) {
  switch (status.toLowerCase()) {
    case 'approved':
      return <CheckCircle className="w-4 h-4 text-green-600" />
    case 'rejected':
      return <XCircle className="w-4 h-4 text-red-600" />
    default:
      return <Clock className="w-4 h-4 text-yellow-600" />
  }
}

function getStatusColor(status: string) {
  switch (status.toLowerCase()) {
    case 'approved':
      return 'bg-green-100 text-green-800 border-green-200'
    case 'rejected':
      return 'bg-red-100 text-red-800 border-red-200'
    default:
      return 'bg-yellow-100 text-yellow-800 border-yellow-200'
  }
}

export function ApplicationCard({ application, onView }: ApplicationCardProps) {
  const candidateName = application.candidate?.name || application.extractedName || 'Unknown Candidate'
  const candidateEmail = application.candidate?.email || application.extractedEmail || 'No email'
  const candidatePhone = application.candidate?.mobileNumber || application.extractedPhone || 'No phone'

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
