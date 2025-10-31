import { Info } from 'lucide-react'
import { cn } from '../../lib/utils'

export type BackendJobFitMetaEntry = {
  value?: number | null
  candidate?: string | number | null
  candidate_label?: string | null
  candidateLabel?: string | null
  required?: string | number | null
  required_label?: string | null
  requiredLabel?: string | null
  status?: 'match' | 'gap' | 'missing' | 'unknown' | 'partial' | null
  note?: string | null
}

export type BackendJobFitMeta = Record<string, BackendJobFitMetaEntry>

const normalizePercent = (value: number | null | undefined): number | null => {
  if (value === null || value === undefined || Number.isNaN(value)) return null
  const raw = value <= 1 ? value * 100 : value
  return Math.max(0, Math.min(100, Math.round(raw)))
}

const formatLabel = (key: string) =>
  key
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')

const formatMetaValue = (value: string | number | null | undefined, fallback = 'Not provided') => {
  if (value === null || value === undefined) return fallback
  if (typeof value === 'number') return value.toString()
  const trimmed = value.trim()
  return trimmed.length ? trimmed : fallback
}

const statusBadgeClasses: Record<string, string> = {
  match: 'bg-emerald-100 text-emerald-700',
  gap: 'bg-rose-100 text-rose-700',
  missing: 'bg-amber-100 text-amber-700',
  partial: 'bg-blue-100 text-blue-700',
  unknown: 'bg-muted text-muted-foreground',
}

export function BackendJobFitDebugPanel({ meta }: { meta?: BackendJobFitMeta | null }) {
  if (!meta || !Object.keys(meta).length) return null

  const entries = Object.entries(meta)

  return (
    <div className="card space-y-4 p-6">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center text-xl font-bold text-foreground">
          <Info className="mr-2 h-5 w-5 text-primary" aria-hidden="true" />
          ATS engine details
        </h2>
        <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">Debug view</span>
      </div>
      <p className="text-sm text-muted-foreground">
        Snapshot of the raw backend calculations. Remove this card when no longer needed.
      </p>
      <div className="grid gap-3 lg:grid-cols-2">
        {entries.map(([key, entry]) => {
          const label = formatLabel(key)
          const value = entry.value ?? null
          const candidateLabel = entry.candidateLabel ?? entry.candidate_label ?? 'CV'
          const requiredLabel = entry.requiredLabel ?? entry.required_label ?? 'Requirement'
          const candidateValue = entry.candidate ?? null
          const requiredValue = entry.required ?? null
          const status = entry.status ?? 'unknown'

          return (
            <div key={key} className="space-y-2 rounded-lg border border-dashed border-border/60 bg-muted/30 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-foreground">{label}</p>
                <span
                  className={cn(
                    'inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
                    statusBadgeClasses[status] ?? statusBadgeClasses.unknown,
                  )}
                >
                  {status}
                </span>
              </div>
              <div className="text-2xl font-bold text-foreground">
                {value !== null && value !== undefined ? `${normalizePercent(value)}%` : 'N/A'}
              </div>
              <div className="space-y-1 text-xs text-muted-foreground">
                <div>
                  {candidateLabel}: {formatMetaValue(candidateValue)}
                </div>
                <div>
                  {requiredLabel}: {formatMetaValue(requiredValue, 'Not specified')}
                </div>
                {entry.note && <div className="pt-1 italic">{entry.note}</div>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
