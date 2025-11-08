'use client'

import { useEffect, useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

interface EmployerRow {
  id: number
  companyName: string
  email: string
  industry: string | null
  imageUrl: string | null
  createdAt: string
  approved: boolean
  phoenixFlames: number
  featured: boolean
}

interface EmployerTableProps {
  employers: EmployerRow[]
}

export function EmployerTable({ employers }: EmployerTableProps) {
  const router = useRouter()
  const [optimisticFeatured, setOptimisticFeatured] = useState<Record<number, boolean>>({})
  const [pendingId, setPendingId] = useState<number | null>(null)
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    setOptimisticFeatured(
      employers.reduce<Record<number, boolean>>((acc, employer) => {
        acc[employer.id] = employer.featured
        return acc
      }, {})
    )
  }, [employers])

  const handleFeaturedChange = (employerId: number, featured: boolean) => {
    setOptimisticFeatured((prev) => ({ ...prev, [employerId]: featured }))
    setPendingId(employerId)
    startTransition(async () => {
      try {
        const response = await fetch('/api/admin/employers/feature', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ employerId, featured }),
        })

        if (!response.ok) {
          throw new Error('Failed to update featured status')
        }

        toast.success(
          featured
            ? 'Employer added to the showcase'
            : 'Employer removed from the showcase'
        )
        router.refresh()
      } catch (error) {
        console.error(error)
        toast.error('Unable to update featured status')
        setOptimisticFeatured((prev) => ({ ...prev, [employerId]: !featured }))
      } finally {
        setPendingId(null)
      }
    })
  }

  const renderLogo = (employer: EmployerRow) => {
    const initial = employer.companyName?.charAt(0)?.toUpperCase() ?? 'E'
    const src =
      employer.imageUrl && employer.imageUrl.trim().length > 0
        ? employer.imageUrl
        : null

    return (
      <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-border bg-background shadow-sm p-2">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={`${employer.companyName} logo`}
            className="h-full w-full rounded-lg object-contain"
            loading="lazy"
          />
        ) : (
          <span className="text-lg font-semibold text-primary">{initial}</span>
        )}
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-border bg-card/80 shadow-sm overflow-hidden">
      <table className="min-w-full divide-y divide-border text-sm">
        <thead className="bg-muted/80 text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="px-4 py-3 text-left font-semibold">Company</th>
            <th className="px-4 py-3 text-left font-semibold">Industry</th>
            <th className="px-4 py-3 text-left font-semibold">Email</th>
            <th className="px-4 py-3 text-left font-semibold">Phoenix Flames</th>
            <th className="px-4 py-3 text-left font-semibold">Status</th>
            <th className="px-4 py-3 text-left font-semibold">Showcase</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border bg-card/80">
          {employers.map((employer) => {
            const featured = optimisticFeatured[employer.id] ?? employer.featured
            return (
              <tr key={employer.id} className="hover:bg-muted/60 transition-colors">
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                        {renderLogo(employer)}
                    <div>
                      <Link
                        href={`/admin/employers/${employer.id}`}
                        className="font-semibold text-primary hover:underline"
                      >
                        {employer.companyName}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        Joined {new Date(employer.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 text-sm text-muted-foreground">
                  {employer.industry ?? '—'}
                </td>
                <td className="px-4 py-4 text-sm text-muted-foreground">{employer.email}</td>
                <td className="px-4 py-4 text-sm text-muted-foreground">{employer.phoenixFlames}</td>
                <td className="px-4 py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      employer.approved
                        ? 'bg-green-100 text-green-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {employer.approved ? 'Approved' : 'Pending'}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <div className="flex gap-4 text-xs">
                    <label className="inline-flex items-center gap-1 font-medium text-foreground">
                      <input
                        type="radio"
                        name={`featured-${employer.id}`}
                        className="h-4 w-4 text-primary focus:ring-primary"
                        checked={featured === true}
                        onChange={() => handleFeaturedChange(employer.id, true)}
                        disabled={pendingId === employer.id || isPending}
                      />
                      Featured
                    </label>
                    <label className="inline-flex items-center gap-1 text-muted-foreground">
                      <input
                        type="radio"
                        name={`featured-${employer.id}`}
                        className="h-4 w-4 text-muted-foreground focus:ring-primary"
                        checked={featured === false}
                        onChange={() => handleFeaturedChange(employer.id, false)}
                        disabled={pendingId === employer.id || isPending}
                      />
                      Hidden
                    </label>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
