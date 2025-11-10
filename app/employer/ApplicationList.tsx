import React from 'react'
import { Eye, Download, Mail, Phone, Star, User, FileText, CheckCircle, XCircle, Clock } from 'lucide-react'

interface ApplicationListProps {
  applications: {
    id: number;
    status: string;
    extractedName: string | null;
    extractedEmail: string | null;
    extractedPhone: string | null;
    extractedSkills: string | null;
    score: number | null;
    job: { title: string };
    candidate: {
      id: number;
      name: string | null;
      email: string;
      mobileNumber: string | null;
    } | null;
  }[]
}

export default function ApplicationList({ applications }: ApplicationListProps) {

  const updateApplicationStatus = async (applicationId: number, newStatus: 'PENDING' | 'VIEWED' | 'ACCEPTED' | 'REJECTED') => {
    try {
      const response = await fetch('/api/application/status', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ applicationId, newStatus }),
      });

      if (!response.ok) {
        throw new Error(`Error updating application status: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Application status updated:', data.application);
      // Optionally, you might want to refresh the applications list here
    } catch (error) {
      console.error('Failed to update application status:', error);
    }
  };

  const handleViewDetails = (applicationId: number) => {
    console.log(`View details for application ${applicationId}`);
    updateApplicationStatus(applicationId, 'VIEWED');
    // TODO: Add logic to display application details (e.g., open a modal or navigate to a new page)
  };

  const handleDownloadCV = (applicationId: number) => {
    console.log(`Download CV for application ${applicationId}`);
    // updateApplicationStatus(applicationId, 'CV downloaded'); // This status is not in the enum
    // TODO: Add logic to actually download the CV
  };

  const formatStatusLabel = (status: string) => {
    const normalized = status.toLowerCase()
    if (normalized === 'accepted') {
      return 'Shortlisted'
    }
    if (normalized === 'hired') {
      return 'Hired'
    }
    return status.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())
  }

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'accepted':
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case 'hired':
        return <CheckCircle className="w-4 h-4 text-primary" />
      case 'rejected':
        return <XCircle className="w-4 h-4 text-red-600" />
      case 'viewed':
        return <Eye className="w-4 h-4 text-blue-600" />
      default:
        return <Clock className="w-4 h-4 text-yellow-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'accepted':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'hired':
        return 'bg-primary/10 text-primary border-primary/30'
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'viewed':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getScoreColor = (score: number | null) => {
    if (score === null) return 'text-muted-foreground'
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-blue-600'
    if (score >= 40) return 'text-yellow-600'
    return 'text-red-600'
  }

  return (
    <>
      {applications.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No applications yet</h3>
          <p className="text-muted-foreground">Applications will appear here when candidates apply to your jobs</p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map(app => {
            const candidateName = app.extractedName || app.candidate?.name || 'Unknown Candidate'
            const candidateEmail = app.extractedEmail || app.candidate?.email || 'No email'
            const candidatePhone = app.extractedPhone || app.candidate?.mobileNumber || 'No phone'
            
            return (
              <div key={app.id} className="card p-6 transition-colors duration-200 hover:border-primary/40 hover:bg-primary/5">
                <div className="flex flex-col lg:flex-row lg:items-start gap-6">
                  {/* Candidate Info */}
                  <div className="flex-1 space-y-4">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-semibold text-foreground mb-1">{candidateName}</h3>
                        <p className="text-sm text-muted-foreground">{app.job?.title}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        {app.score !== null && (
                          <div className={`flex items-center gap-1 text-lg font-bold ${getScoreColor(app.score)}`}>
                            <Star className="w-4 h-4 fill-current" />
                            {app.score}%
                          </div>
                        )}
                        <div className={`badge border ${getStatusColor(app.status)}`}>
                          <span className="flex items-center gap-1">
                            {getStatusIcon(app.status)}
                            {formatStatusLabel(app.status)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Contact Info */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Mail className="w-4 h-4" />
                        <span className="truncate">{candidateEmail}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="w-4 h-4" />
                        <span>{candidatePhone}</span>
                      </div>
                    </div>

                    {/* Skills */}
                    {app.extractedSkills && (
                      <div>
                        <h4 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                          <User className="w-4 h-4" />
                          Skills
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {app.extractedSkills.split(',').map((skill, index) => (
                            <span
                              key={index}
                              className="badge badge-outline text-xs"
                            >
                              {skill.trim()}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row lg:flex-col gap-2 lg:min-w-40">
                    <button
                      onClick={() => handleViewDetails(app.id)}
                      className="btn btn-primary btn-sm flex items-center gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      View Details
                    </button>
                    <button
                      onClick={() => handleDownloadCV(app.id)}
                      className="btn btn-outline btn-sm flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Download CV
                    </button>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="mt-4 pt-4 border-t border-border">
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => updateApplicationStatus(app.id, 'ACCEPTED')}
                      className="btn btn-outline btn-sm text-green-600 border-green-200 hover:bg-green-50"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Shortlist
                    </button>
                    <button
                      onClick={() => updateApplicationStatus(app.id, 'REJECTED')}
                      className="btn btn-outline btn-sm text-red-600 border-red-200 hover:bg-red-50"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject
                    </button>
                    <button className="btn btn-outline btn-sm">
                      <Mail className="w-4 h-4" />
                      Contact
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}
