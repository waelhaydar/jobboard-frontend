"use client";

import { useState, useEffect, useMemo } from 'react'
// import { ApplicationStatus } from '@prisma/client'
type ApplicationStatus = 'pending' | 'reviewed' | 'accepted' | 'rejected' | 'ACCEPTED' | 'HIRED' | 'REJECTED' | 'PENDING' | 'VIEWED'
import { Calendar, Download, MapPin, Building, CheckCircle, Clock, XCircle, AlertCircle, ShieldCheck, FileText } from 'lucide-react'
import { toast } from 'sonner'
import EmployerPageHero from '../../../../../components/EmployerPageHero'
import AtsAnalysisSummary, {ATS_API_DEFAULT_BASE, createSummaryFromApplication, type ApplicationJobFitDetails} from '../../../../../components/ats/AtsAnalysisSummary'

interface ContractSnapshot {
  jobTitle?: string
  jobType?: string
  salary?: number
  salaryType?: string
  salaryRange?: string | null
  location?: string
  responsibilities?: string | null
  requirements?: string | null
  description?: string | null
  perks?: {
    transportation?: boolean
    accommodation?: boolean
    freeMeals?: boolean
    bonuses?: boolean
    companyCar?: boolean
    visaProvided?: boolean
    annualTicket?: boolean
  }
}

interface HiringContractPayload {
  id: number
  status: string
  createdAt: string
  updatedAt: string
  employerSignedAt?: string | null
  candidateSignedAt?: string | null
  termsSnapshot?: ContractSnapshot | null
}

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
    case 'HIRED':
      return 'bg-primary/10 text-primary border-primary/30'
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
    case 'HIRED':
      return <ShieldCheck className="h-4 w-4" />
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

const getStatusLabel = (status: ApplicationStatus | null) => {
  if (!status) return 'Pending'
  if (status === 'ACCEPTED') {
    return 'Shortlisted'
  }
  if (status === 'HIRED') {
    return 'Hired'
  }
  return status
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

export default function ApplicationDetailClientPage({
  application,
  jobtitle,
  candidatename,
}: ApplicationDetailClientPageProps) {
  const [applicationStatus, setApplicationStatus] = useState<ApplicationStatus>(application.status)
  const [jobFitDetails, setJobFitDetails] = useState<ApplicationJobFitDetails | null>(null)
  const [jobFitLoading, setJobFitLoading] = useState(false)
  const [jobFitError, setJobFitError] = useState<string | null>(null)
  const [contractState, setContractState] = useState<HiringContractPayload | null>(application.contract ?? null)
  const [isHiring, setIsHiring] = useState(false)
  const [hireError, setHireError] = useState<string | null>(null)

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

  const canHireCandidate = applicationStatus === 'ACCEPTED' && !contractState && Boolean(application.candidate?.id)
  const contractTerms = useMemo(() => {
    if (!contractState?.termsSnapshot) return null
    const snapshot = contractState.termsSnapshot
    return {
      jobTitle: snapshot.jobTitle ?? decodedJobTitle,
      jobType: snapshot.jobType ?? application.job?.jobType,
      salary: snapshot.salary ?? application.job?.basicMonthlySalaryUSD ?? application.job?.salary,
      salaryType: snapshot.salaryType ?? application.job?.salaryType,
      salaryRange: snapshot.salaryRange ?? application.job?.salaryRange,
      location: snapshot.location ?? application.job?.location,
      responsibilities: snapshot.responsibilities ?? application.job?.keyResponsibilities,
      requirements: snapshot.requirements ?? application.job?.requirements,
      perks: snapshot.perks ?? {
        transportation: application.job?.transportation,
        accommodation: application.job?.accommodation,
        freeMeals: application.job?.freeMeals,
        bonuses: application.job?.bonuses,
        companyCar: application.job?.companyCar,
      },
    }
  }, [application.job, contractState?.termsSnapshot, decodedJobTitle])

  const contractStatusLabel = (status: string) => {
    switch (status) {
      case 'FULLY_SIGNED':
        return 'Fully signed'
      case 'PENDING_CANDIDATE':
        return 'Awaiting candidate signature'
      case 'PENDING_EMPLOYER':
        return 'Awaiting employer signature'
      case 'CANCELLED':
        return 'Cancelled'
      default:
        return 'Draft'
    }
  }

  const handleHireCandidate = async () => {
    if (!canHireCandidate || isHiring) return
    try {
      setIsHiring(true)
      setHireError(null)
      const response = await fetch(`/api/employer/application-hire/${application.id}`, {
        method: 'POST',
      })
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}))
        throw new Error(payload?.error || 'Unable to create agreement right now.')
      }

      const payload = await response.json()
      setContractState(payload.contract)
      setApplicationStatus(payload.application.status)
      toast.success('Agreement sent to candidate')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to create agreement right now.'
      setHireError(message)
      toast.error(message)
    } finally {
      setIsHiring(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <EmployerPageHero
        breadcrumbs={[
          { label: 'Dashboard', href: '/employer' },
          { label: decodedJobTitle, href: `/employer/applications/${encodeURIComponent(decodedJobTitle)}` },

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
            <div className="flex flex-col items-stretch gap-4 sm:flex-row sm:items-center">
              <div className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 ${getStatusColor(applicationStatus)}`}>
                {getStatusIcon(applicationStatus)}
                <span className="font-medium">{getStatusLabel(applicationStatus)}</span>
              </div>
              <a
                href={application.resumePath}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-md flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Download Resume
              </a>
              {canHireCandidate && (
                <button
                  type="button"
                  onClick={handleHireCandidate}
                  disabled={isHiring}
                  className="btn btn-primary btn-sm flex items-center gap-2"
                >
                  <ShieldCheck className="h-4 w-4" />
                  {isHiring ? 'Sending offer...' : 'Hire the Phoenix'}
                </button>
              )}
              {contractState && (
                <a
                  href={`/contracts/${contractState.id}`}
                  className="btn btn-outline btn-sm flex items-center gap-2"
                >
                  <FileText className="h-4 w-4" />
                  View Agreement
                </a>
              )}
            </div>
          }
        />

        {hireError && (
          <div className="rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {hireError}
          </div>
        )}
        {!application.candidate?.id && applicationStatus === 'ACCEPTED' && (
          <div className="rounded-lg border border-border/60 bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
            The candidate needs a PhoenixHired profile to sign agreements. Ask them to complete registration before hiring.
          </div>
        )}

        {contractState && (
          <div className="card space-y-4 p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Hiring agreement</p>
                <p className="text-2xl font-semibold text-foreground">
                  {contractTerms?.jobTitle || decodedJobTitle}
                </p>
                <p className="text-sm text-muted-foreground">
                  {contractStatusLabel(contractState.status)}
                </p>
              </div>
              <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  Employer signed {contractState.employerSignedAt ? new Date(contractState.employerSignedAt).toLocaleDateString() : 'pending'}
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                  Candidate {contractState.candidateSignedAt ? `signed ${new Date(contractState.candidateSignedAt).toLocaleDateString()}` : 'signature pending'}
                </div>
              </div>
            </div>

            {contractTerms && (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-border/70 p-4">
                  <h3 className="text-sm font-semibold text-foreground">Compensation</h3>
                  <p className="mt-1 text-2xl font-bold">
                    {contractTerms.salary
                      ? Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(contractTerms.salary)
                      : 'Refer to listing'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {contractTerms.salaryType || 'Monthly'} {contractTerms.salaryRange ? ` · ${contractTerms.salaryRange}` : ''}
                  </p>
                </div>
                <div className="rounded-xl border border-border/70 p-4">
                  <h3 className="text-sm font-semibold text-foreground">Work setup</h3>
                  <p className="mt-1 text-lg font-medium text-foreground">
                    {contractTerms.jobType || application.job?.jobType}
                  </p>
                  <p className="text-sm text-muted-foreground">{contractTerms.location || application.job?.location}</p>
                </div>
                <div className="rounded-xl border border-border/70 p-4 md:col-span-2">
                  <h3 className="text-sm font-semibold text-foreground">Perks & commitments</h3>
                  <div className="mt-3 flex flex-wrap gap-2 text-sm text-muted-foreground">
                    {contractTerms.perks &&
                      Object.entries(contractTerms.perks)
                        .filter(([, value]) => Boolean(value))
                        .map(([label]) => (
                          <span
                            key={label}
                            className="rounded-full bg-primary/10 px-3 py-1 text-primary"
                          >
                            {label.replace(/([A-Z])/g, ' $1').trim()}
                          </span>
                        ))}
                    {!contractTerms.perks ||
                      Object.values(contractTerms.perks).every((value) => !value) ? (
                      <span className="text-muted-foreground">No additional perks declared.</span>
                    ) : null}
                  </div>
                </div>
                {(contractTerms.responsibilities || contractTerms.requirements) && (
                  <div className="md:col-span-2 grid gap-4 md:grid-cols-2">
                    {contractTerms.responsibilities && (
                      <div className="rounded-xl border border-border/70 p-4">
                        <h3 className="text-sm font-semibold text-foreground">Key responsibilities</h3>
                        <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                          {contractTerms.responsibilities}
                        </p>
                      </div>
                    )}
                    {contractTerms.requirements && (
                      <div className="rounded-xl border border-border/70 p-4">
                        <h3 className="text-sm font-semibold text-foreground">Requirements</h3>
                        <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                          {contractTerms.requirements}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <AtsAnalysisSummary data={summaryData} jobFitLoading={jobFitLoading} jobFitError={jobFitError} />

        {/* Removed BackendJobFitDebugPanel usage */}
      </div>
    </div>
  )
}
