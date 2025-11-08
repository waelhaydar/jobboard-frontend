'use client'

import { formatDistanceToNow } from 'date-fns'
import { useEffect, useMemo, useRef, useState } from 'react'

type PendingEmployerRow = {
  id: number
  companyName: string
  email: string
  createdAt: string
  industry: string | null
  companySize: string | null
  hrName: string | null
  hrEmail: string | null
  hrWhatsPhone: string | null
  approvalStatus?: string | null
  rejectionReason?: string | null
}

interface PendingEmployersTableProps {
  employers: PendingEmployerRow[]
}

function matchesQuery(value: string | null, query: string) {
  if (!query) return true
  const target = value ?? ''
  return target.toLowerCase().includes(query)
}

export default function PendingEmployersTable({ employers }: PendingEmployersTableProps) {
  const [employerList, setEmployerList] = useState(employers)
  const [searchInput, setSearchInput] = useState('')
  const [query, setQuery] = useState('')
  const [sizeFilter, setSizeFilter] = useState('all')
  const [ageFilter, setAgeFilter] = useState<'all' | '7' | '30'>('all')
  const [pendingRejection, setPendingRejection] = useState<{ id: number; companyName: string } | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [rejectionError, setRejectionError] = useState<string | null>(null)
  const [isSubmittingRejection, setIsSubmittingRejection] = useState(false)
  const [approvingId, setApprovingId] = useState<number | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const rejectionTextareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    setEmployerList(employers)
  }, [employers])

  useEffect(() => {
    const handler = window.setTimeout(() => setQuery(searchInput.trim()), 200)
    return () => window.clearTimeout(handler)
  }, [searchInput])

  const normalizedSizes = useMemo(
    () =>
      Array.from(
        new Set(employerList.map((employer) => employer.companySize).filter(Boolean) as string[]),
      ).sort(),
    [employerList],
  )

  const filteredEmployers = useMemo(() => {
    const loweredQuery = query.trim().toLowerCase()
    const ageWindow = ageFilter === 'all' ? null : Number(ageFilter)
    const cutoff = ageWindow ? Date.now() - ageWindow * 24 * 60 * 60 * 1000 : null

    return employerList.filter((employer) => {
      if (cutoff) {
        const createdMs = new Date(employer.createdAt).getTime()
        if (Number.isFinite(createdMs) && createdMs < cutoff) return false
      }

      if (sizeFilter !== 'all' && employer.companySize !== sizeFilter) return false

      if (!loweredQuery) return true

      return (
        matchesQuery(employer.companyName, loweredQuery) ||
        matchesQuery(employer.email, loweredQuery) ||
        matchesQuery(employer.industry, loweredQuery)
      )
    })
  }, [ageFilter, employerList, query, sizeFilter])

  const handleApprove = async (id: number) => {
    if (approvingId) return
    try {
      setApprovingId(id)
      setActionError(null)
      const formData = new FormData()
      formData.append('id', String(id))
      const res = await fetch('/api/admin/approve', {
        method: 'POST',
        body: formData,
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to approve employer.')
      }
      setEmployerList((current) => current.filter((employer) => employer.id !== id))
    } catch (error: any) {
      setActionError(error.message || 'Unexpected error while approving employer.')
    } finally {
      setApprovingId(null)
    }
  }

  const openRejectionModal = (id: number, companyName: string) => {
    setPendingRejection({ id, companyName })
    setRejectionReason('')
    setRejectionError(null)
  }

  const closeRejectionModal = () => {
    if (isSubmittingRejection) return
    setPendingRejection(null)
    setRejectionReason('')
    setRejectionError(null)
  }

  useEffect(() => {
    if (pendingRejection) {
      const timer = requestAnimationFrame(() => {
        rejectionTextareaRef.current?.focus()
      })
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          closeRejectionModal()
        }
      }
      window.addEventListener('keydown', handleKeyDown)
      return () => {
        cancelAnimationFrame(timer)
        window.removeEventListener('keydown', handleKeyDown)
      }
    }
  }, [pendingRejection])

  const handleRejectConfirm = async () => {
    if (!pendingRejection) return
    const trimmed = rejectionReason.trim()
    if (!trimmed) {
      setRejectionError('Please provide a short explanation for the rejection.')
      return
    }
    if (trimmed.length > 1000) {
      setRejectionError('Please keep the rejection reason under 1000 characters.')
      return
    }

    let shouldClose = false
    try {
      setIsSubmittingRejection(true)
      setRejectionError(null)
      const formData = new FormData()
      formData.append('id', String(pendingRejection.id))
      formData.append('reason', trimmed)
      const res = await fetch('/api/admin/reject', {
        method: 'POST',
        body: formData,
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to reject employer.')
      }
      setEmployerList((current) => current.filter((employer) => employer.id !== pendingRejection.id))
      shouldClose = true
    } catch (error: any) {
      setRejectionError(error.message || 'Unexpected error while rejecting employer.')
    } finally {
      setIsSubmittingRejection(false)
      if (shouldClose) {
        closeRejectionModal()
      }
    }
  }

  return (
    <>
      <div className="rounded-xl border border-border bg-card/80 shadow-sm">
        <div className="flex flex-col gap-3 p-4 border-b border-border md:flex-row md:items-center md:justify-between">
          <div className="flex flex-1 items-center gap-2">
            <label htmlFor="pending-employers-search" className="sr-only">
              Search pending employers
            </label>
            <input
              id="pending-employers-search"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by company, email, or industry"
              className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-2 md:flex-row md:items-center">
            <label className="text-xs uppercase tracking-wide text-muted-foreground">Company size</label>
            <select
              value={sizeFilter}
              onChange={(event) => setSizeFilter(event.target.value)}
              className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
            >
              <option value="all">All</option>
              {normalizedSizes.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>

            <label className="text-xs uppercase tracking-wide text-muted-foreground md:ml-4">Submitted</label>
            <select
              value={ageFilter}
              onChange={(event) => setAgeFilter(event.target.value as 'all' | '7' | '30')}
              className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
            >
              <option value="all">Any time</option>
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border text-sm text-foreground">
            <thead>
              <tr className="bg-muted text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-3 text-left">Company</th>
                <th className="px-4 py-3 text-left">Industry / Size</th>
                <th className="px-4 py-3 text-left">Submitted</th>
                <th className="px-4 py-3 text-left">HR contact</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredEmployers.length > 0 ? (
                filteredEmployers.map((employer) => {
                  const submittedDistance = formatDistanceToNow(new Date(employer.createdAt), {
                    addSuffix: true,
                  })

                  return (
                    <tr key={employer.id} className="hover:bg-muted transition-colors">
                      <td className="px-4 py-4">
                        <p className="font-semibold text-foreground">{employer.companyName}</p>
                        <p className="text-xs text-muted-foreground">{employer.email}</p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-xs text-foreground">
                          {employer.industry ?? 'Industry not provided'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {employer.companySize ?? 'Company size not provided'}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-xs text-muted-foreground">{submittedDistance}</td>
                      <td className="px-4 py-4">
                        <p className="text-xs text-foreground">
                          {employer.hrName ?? 'No HR contact on file'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {employer.hrEmail ?? employer.hrWhatsPhone ?? '—'}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            onClick={() => handleApprove(employer.id)}
                            disabled={approvingId === employer.id}
                          >
                            {approvingId === employer.id ? 'Approving…' : 'Approve'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-destructive"
                            onClick={() => openRejectionModal(employer.id, employer.companyName)}
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-muted-foreground">
                    No employers match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {actionError && (
          <div className="mt-4 rounded-md border border-destructive/40 bg-destructive/10 px-4 py-2 text-sm text-destructive">
            {actionError}
          </div>
        )}
      </div>
      {pendingRejection && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reject-employer-title"
          aria-describedby="reject-employer-description"
        >
          <div className="w-full max-w-lg rounded-xl border border-border bg-card/80 shadow-xl">
            <div className="border-b border-border px-5 py-4">
              <h3 id="reject-employer-title" className="text-lg font-semibold text-foreground">
                Reject {pendingRejection.companyName}
              </h3>
              <p id="reject-employer-description" className="mt-1 text-sm text-muted-foreground">
                Share the reason with the employer so they know what to update before reapplying.
              </p>
            </div>
            <div className="px-5 py-4 space-y-3">
              <label className="block text-sm font-medium text-foreground" htmlFor="rejection-reason">
                Rejection reason
              </label>
              <textarea
                id="rejection-reason"
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                rows={4}
                value={rejectionReason}
                onChange={(event) => setRejectionReason(event.target.value)}
                placeholder="Example: Please complete your profile with a website link and HR contact before reapplying."
                disabled={isSubmittingRejection}
                ref={rejectionTextareaRef}
              />
              {rejectionError && (
                <p className="text-sm text-destructive">{rejectionError}</p>
              )}
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-border px-5 py-4">
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={closeRejectionModal}
                disabled={isSubmittingRejection}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-sm btn-destructive"
                onClick={handleRejectConfirm}
                disabled={isSubmittingRejection}
              >
                {isSubmittingRejection ? 'Rejecting…' : 'Reject employer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
