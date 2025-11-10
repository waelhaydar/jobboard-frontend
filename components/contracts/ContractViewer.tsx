'use client'

import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { CheckCircle, ShieldCheck, FileText, Loader2, Printer } from 'lucide-react'

type ContractSnapshot = {
  jobTitle?: string
  jobType?: string
  location?: string
  salary?: number
  salaryType?: string
  salaryRange?: string | null
  responsibilities?: string | null
  requirements?: string | null
  perks?: Record<string, boolean>
  description?: string | null
}

export interface ContractViewData {
  id: number
  status: string
  createdAt: string
  updatedAt: string
  employerSignedAt?: string | null
  candidateSignedAt?: string | null
  termsSnapshot?: ContractSnapshot | null
  job: {
    title: string
    jobType: string | null
    location: string
  }
  employer: {
    companyName: string
    email?: string | null
  }
  candidate: {
    name: string | null
    email: string | null
  }
}

interface ContractViewerProps {
  contract: ContractViewData
  viewerRole: 'employer' | 'candidate'
}

const statusCopy: Record<string, string> = {
  FULLY_SIGNED: 'Fully signed',
  PENDING_CANDIDATE: 'Awaiting candidate signature',
  PENDING_EMPLOYER: 'Awaiting employer signature',
  DRAFT: 'Draft',
  CANCELLED: 'Cancelled',
}

export function ContractViewer({ contract, viewerRole }: ContractViewerProps) {
  const [currentContract, setCurrentContract] = useState(contract)
  const [signing, setSigning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [printing, setPrinting] = useState(false)

  const hasSigned =
    viewerRole === 'employer'
      ? Boolean(currentContract.employerSignedAt)
      : Boolean(currentContract.candidateSignedAt)

  const terms = useMemo(() => {
    const snapshot = currentContract.termsSnapshot
    if (!snapshot) return null
    return {
      jobTitle: snapshot.jobTitle ?? currentContract.job.title,
      jobType: snapshot.jobType ?? currentContract.job.jobType,
      location: snapshot.location ?? currentContract.job.location,
      salary: snapshot.salary,
      salaryType: snapshot.salaryType,
      salaryRange: snapshot.salaryRange,
      responsibilities: snapshot.responsibilities,
      requirements: snapshot.requirements,
      perks: snapshot.perks,
      description: snapshot.description,
    }
  }, [currentContract])

  const handleSign = async () => {
    if (hasSigned || signing) return
    try {
      setSigning(true)
      setError(null)
      const response = await fetch(`/api/contracts/${currentContract.id}/sign`, { method: 'POST' })
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}))
        throw new Error(payload?.error || 'Unable to sign agreement right now.')
      }
      const payload = await response.json()
      setCurrentContract((prev) => ({
        ...prev,
        ...payload.contract,
      }))
      toast.success('Agreement signed successfully.')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to sign agreement.'
      setError(message)
      toast.error(message)
    } finally {
      setSigning(false)
    }
  }

  const showSignButton = !hasSigned && currentContract.status !== 'FULLY_SIGNED' && currentContract.status !== 'CANCELLED'
  const handlePrint = async () => {
    setPrinting(true)
    await new Promise(requestAnimationFrame)
    window.print()
    setPrinting(false)
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <div className="rounded-3xl border border-border/60 bg-card/80 p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Digital agreement</p>
            <h1 className="text-3xl font-semibold text-foreground">
              {terms?.jobTitle || currentContract.job.title}
            </h1>
            <p className="text-muted-foreground">{statusCopy[currentContract.status] || 'Draft'}</p>
          </div>
          <div className="flex flex-col gap-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <ShieldCheck className={`h-4 w-4 ${currentContract.employerSignedAt ? 'text-primary' : 'text-muted-foreground'}`} />
              Employer {currentContract.employerSignedAt ? `signed ${new Date(currentContract.employerSignedAt).toLocaleDateString()}` : 'signature pending'}
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className={`h-4 w-4 ${currentContract.candidateSignedAt ? 'text-primary' : 'text-muted-foreground'}`} />
              Candidate {currentContract.candidateSignedAt ? `signed ${new Date(currentContract.candidateSignedAt).toLocaleDateString()}` : 'signature pending'}
            </div>
          </div>
        </div>
        {error && (
          <div className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}
        <div className="mt-6 flex flex-wrap gap-3 print:hidden">
          {showSignButton && (
            <button
              type="button"
              onClick={handleSign}
              disabled={signing}
              className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-2 text-primary-foreground transition hover:bg-primary/90 disabled:opacity-70"
            >
              {signing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing…
                </>
              ) : (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Sign agreement
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={handlePrint}
            disabled={printing}
            className="inline-flex items-center justify-center rounded-full border border-border px-5 py-2 text-sm font-medium text-foreground transition hover:bg-muted disabled:opacity-70"
          >
            {printing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Preparing…
              </>
            ) : (
              <>
                <Printer className="mr-2 h-4 w-4" />
                Print agreement
              </>
            )}
          </button>
        </div>
      </div>

      <div className="rounded-3xl border border-border/60 bg-card/80 p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-foreground">Agreement summary</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-border/70 p-4">
            <p className="text-sm text-muted-foreground">Company</p>
            <p className="text-lg font-semibold text-foreground">{currentContract.employer.companyName}</p>
            {currentContract.employer.email && (
              <p className="text-sm text-muted-foreground">{currentContract.employer.email}</p>
            )}
          </div>
          <div className="rounded-xl border border-border/70 p-4">
            <p className="text-sm text-muted-foreground">Candidate</p>
            <p className="text-lg font-semibold text-foreground">{currentContract.candidate.name || 'Candidate'}</p>
            {currentContract.candidate.email && (
              <p className="text-sm text-muted-foreground">{currentContract.candidate.email}</p>
            )}
          </div>
          <div className="rounded-xl border border-border/70 p-4">
            <p className="text-sm text-muted-foreground">Job type</p>
            <p className="text-lg font-semibold text-foreground">
              {terms?.jobType || currentContract.job.jobType || 'Not specified'}
            </p>
            <p className="text-sm text-muted-foreground">{terms?.location || currentContract.job.location}</p>
          </div>
          <div className="rounded-xl border border-border/70 p-4">
            <p className="text-sm text-muted-foreground">Salary</p>
            <p className="text-lg font-semibold text-foreground">
              {terms?.salary
                ? Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(terms.salary)
                : terms?.salaryRange || 'Refer to listing'}
            </p>
            <p className="text-sm text-muted-foreground">{terms?.salaryType || 'Monthly'}</p>
          </div>
        </div>
        {terms?.perks && (
          <div className="mt-4 rounded-xl border border-border/70 p-4">
            <p className="text-sm font-semibold text-foreground">Benefits</p>
            <div className="mt-2 flex flex-wrap gap-2 text-sm text-muted-foreground">
              {Object.entries(terms.perks)
                .filter(([, enabled]) => Boolean(enabled))
                .map(([label]) => (
                  <span key={label} className="rounded-full bg-primary/10 px-3 py-1 text-primary">
                    {label.replace(/([A-Z])/g, ' $1').replace(/^./, (char) => char.toUpperCase()).trim()}
                  </span>
                ))}
              {Object.values(terms.perks).every((value) => !value) && (
                <span className="text-muted-foreground">No extra benefits listed.</span>
              )}
            </div>
          </div>
        )}
        {(terms?.responsibilities || terms?.requirements) && (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {terms?.responsibilities && (
              <div className="rounded-xl border border-border/70 p-4">
                <p className="text-sm font-semibold text-foreground">Responsibilities</p>
                <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                  {terms.responsibilities}
                </p>
              </div>
            )}
            {terms?.requirements && (
              <div className="rounded-xl border border-border/70 p-4">
                <p className="text-sm font-semibold text-foreground">Requirements</p>
                <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                  {terms.requirements}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {terms?.description && (
        <div className="rounded-3xl border border-border/60 bg-card/80 p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-foreground">Full description</h2>
          <p className="mt-4 whitespace-pre-wrap text-sm text-muted-foreground">{terms.description}</p>
        </div>
      )}
    </div>
  )
}
