"use client";

import { useEffect, useMemo, useState } from 'react'
import JobPostForm from '../../../JobPostForm'
import { ApplicationStatus } from '@prisma/client'
import { Calendar, Download, Edit, MapPin, Building, CheckCircle, Clock, XCircle, AlertCircle } from 'lucide-react'
import EmployerPageHero from '../../../../../components/EmployerPageHero'
import AtsAnalysisSummary, {
  ATS_API_DEFAULT_BASE,
  createSummaryFromApplication,
  type ApplicationJobFitDetails,
} from '../../../../../components/ats/AtsAnalysisSummary'

interface ApplicationDetailClientPageProps {
  application: any
  jobtitle: string
  candidatename: string
}

const parseSkills = (skillsString: string | null) => {
  if (!skillsString) return [] as string[]
  try {
    const parsed = JSON.parse(skillsString)
    if (Array.isArray(parsed)) {
      return parsed
        .map((item) => (typeof item === 'string' ? item : item?.name || ''))
        .filter(Boolean)
    }
  } catch {
    // ignore parsing errors
  }
  return skillsString.split(',').map((skill) => skill.trim()).filter(Boolean)
}

const getStatusColor = (status: ApplicationStatus | null) => {
  switch (status) {
    case 'ACCEPTED':
      return 'bg-green-50 text-green-700 border-green-200'
    case 'REJECTED':
      return 'bg-red-50 text-red-700 border-red-200'
    case 'PENDING':
      return 'bg-yellow-50 text-yellow-700 border-yellow-200'
    case 'VIEWED':
      return 'bg-blue-50 text-blue-700 border-blue-200'
    default:
      return 'bg-muted text-muted-foreground border-border'
  }
}

const getStatusIcon = (status: ApplicationStatus | null) => {
  switch (status) {
    case 'ACCEPTED':
      return <CheckCircle className="h-4 w-4" />
    case 'REJECTED':
      return <XCircle className="h-4 w-4" />
    case 'PENDING':
      return <Clock className="h-4 w-4" />
    case 'VIEWED':
      return <AlertCircle className="h-4 w-4" />
    default:
      return <Clock className="h-4 w-4" />
  }
}

export default function ApplicationDetailClientPage({
  application,
  jobtitle,
  candidatename,
}: ApplicationDetailClientPageProps) {
  const [status, setStatus] = useState<ApplicationStatus | null>(application.status)
  const [showJobPostForm, setShowJobPostForm] = useState(false)
  const [jobFitDetails, setJobFitDetails] = useState<ApplicationJobFitDetails | null>(null)
  const [jobFitLoading, setJobFitLoading] = useState(false)
  const [jobFitError, setJobFitError] = useState<string | null>(null)

  const hardSkills = useMemo(() => parseSkills(application.hardSkills), [application.hardSkills])
  const softSkills = useMemo(() => parseSkills(application.softSkills), [application.softSkills])
  const fallbackSkills = useMemo(() => parseSkills(application.extractedSkills), [application.extractedSkills])
  const combinedSkills = useMemo(
    () => {
      const base = [...hardSkills, ...softSkills]
      const augmented = base.length ? base : fallbackSkills
      return Array.from(new Set(augmented.map((skill) => skill.trim()).filter(Boolean)))
    },
    [hardSkills, softSkills, fallbackSkills],
  )

  useEffect(() => {
    if (!application.job?.description) {
      setJobFitDetails(null)
      setJobFitError(null)
      setJobFitLoading(false)
      return
    }

    if (!combinedSkills.length) {
      setJobFitDetails({
        matchPercentage: null,
        matchingSkills: [],
        missingSkills: [],
        notes: 'No skills detected in the parsed resume. Encourage the candidate to add specific tools or responsibilities.',
      })
      setJobFitError(null)
      setJobFitLoading(false)
      return
    }

    let isCancelled = false
    const controller = new AbortController()

    async function fetchJobFit() {
      try {
        setJobFitLoading(true)
        setJobFitError(null)
        const baseUrl = process.env.NEXT_PUBLIC_ATS_API_BASE_URL?.replace(/\/$/, '') ?? ATS_API_DEFAULT_BASE
        const response = await fetch(`${baseUrl}/api/v1/analyze-job-fit`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            candidate_skills: combinedSkills,
            job_description: application.job.description,
          }),
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error('Unable to calculate ATS comparison right now.')
        }

        const payload = await response.json()
        if (isCancelled) return

        setJobFitDetails({
          matchPercentage: typeof payload.match_percentage === 'number' ? payload.match_percentage : null,
          matchingSkills: Array.isArray(payload.matching_skills) ? payload.matching_skills : [],
          missingSkills: Array.isArray(payload.missing_skills) ? payload.missing_skills : [],
        })
      } catch (error) {
        if (isCancelled) return
        if (error instanceof DOMException && error.name === 'AbortError') return
        setJobFitError(error instanceof Error ? error.message : 'Unable to calculate ATS comparison.')
        setJobFitDetails(null)
      } finally {
        if (!isCancelled) setJobFitLoading(false)
      }
    }

    fetchJobFit()

    return () => {
      isCancelled = true
      controller.abort()
    }
  }, [application.job?.description, combinedSkills])

  const handleStatusChange = async (newStatus: ApplicationStatus) => {
    setStatus(newStatus)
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
  }

  const decodedJobTitle = decodeURIComponent(jobtitle)
  const candidateDisplayName =
    application.candidate?.name || application.extractedName || decodeURIComponent(candidatename)
  const appliedDate = new Date(application.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  const companyName =
    application.job?.employer?.companyName ||
    application.job?.employer?.name ||
    'Company'

  const summaryData = useMemo(
    () => createSummaryFromApplication(application, jobFitDetails ?? undefined, { includeTextPreview: true }),
    [application, jobFitDetails],
  )

  return (
    <div className="space-y-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <EmployerPageHero
          breadcrumbs={[
            { label: 'Dashboard', href: '/employer' },
            { label: 'Applications', href: '/employer/applications' },
            { label: decodedJobTitle, href: `/employer/applications/${jobtitle}` },
            { label: candidateDisplayName },
          ]}
          title={candidateDisplayName}
          subtitle={`Applied for: ${decodedJobTitle}`}
          meta={
            <>
              <span className="flex items-center gap-2">
                <Building className="h-4 w-4" />
                {companyName}
              </span>
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                {application.job.location}
              </span>
              <span className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Applied {appliedDate}
              </span>
            </>
          }
          actions={
            <div className="flex items-center gap-3">
              <div className={`flex items-center gap-2 rounded-full border px-4 py-2 ${getStatusColor(status)}`}>
                {getStatusIcon(status)}
                <span className="font-medium">{status?.replace(/_/g, ' ') ?? 'PENDING'}</span>
              </div>
              <select
                className="input"
                value={status || ''}
                onChange={(event) => handleStatusChange(event.target.value as ApplicationStatus)}
              >
                {Object.values(ApplicationStatus).map((value) => (
                  <option key={value} value={value}>
                    {value.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>
          }
        />

        <AtsAnalysisSummary data={summaryData} jobFitLoading={jobFitLoading} jobFitError={jobFitError} />

        <div className="lg:flex lg:justify-end">
          <div className="card w-full p-6 lg:max-w-sm">
            <h2 className="mb-4 text-xl font-bold text-foreground">Actions</h2>
            <div className="space-y-3">
              <button
                onClick={() => setShowJobPostForm(true)}
                className="btn btn-primary btn-lg flex w-full items-center justify-center gap-2"
              >
                <Edit className="h-4 w-4" />
                <span>Edit Job Post</span>
              </button>
              <a
                href={application.resumePath}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-lg flex w-full items-center justify-center gap-2"
              >
                <Download className="h-4 w-4" />
                <span>Download Resume</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {showJobPostForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="card w-full max-w-2xl">
            <div className="p-6">
              <h2 className="mb-4 text-2xl font-bold text-foreground">Edit Job Post</h2>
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
  )
}
