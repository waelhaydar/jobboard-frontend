'use client'

import { formatDistanceToNow } from 'date-fns'
import { useMemo, useState } from 'react'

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
  const [query, setQuery] = useState('')
  const [sizeFilter, setSizeFilter] = useState('all')
  const [ageFilter, setAgeFilter] = useState<'all' | '7' | '30'>('all')

  const normalizedSizes = useMemo(
    () =>
      Array.from(
        new Set(employers.map((employer) => employer.companySize).filter(Boolean) as string[]),
      ).sort(),
    [employers],
  )

  const filteredEmployers = useMemo(() => {
    const loweredQuery = query.trim().toLowerCase()
    const ageWindow = ageFilter === 'all' ? null : Number(ageFilter)
    const cutoff = ageWindow ? Date.now() - ageWindow * 24 * 60 * 60 * 1000 : null

    return employers.filter((employer) => {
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
  }, [ageFilter, employers, query, sizeFilter])

  return (
    <div className="rounded-xl border border-border bg-card shadow-sm">
      <div className="flex flex-col gap-3 p-4 border-b border-border md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 items-center gap-2">
          <label htmlFor="pending-employers-search" className="sr-only">
            Search pending employers
          </label>
          <input
            id="pending-employers-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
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
                        <form action="/api/admin/approve" method="post">
                          <input type="hidden" name="id" value={String(employer.id)} />
                          <button
                            type="submit"
                            className="btn btn-sm btn-primary"
                          >
                            Approve
                          </button>
                        </form>
                        <form action="/api/admin/reject" method="post">
                          <input type="hidden" name="id" value={String(employer.id)} />
                          <button
                            type="submit"
                            className="btn btn-sm btn-destructive"
                          >
                            Reject
                          </button>
                        </form>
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
    </div>
  )
}
