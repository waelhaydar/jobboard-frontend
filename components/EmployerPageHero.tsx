import React from 'react'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

interface Breadcrumb {
  label: string
  href?: string
}

interface EmployerPageHeroProps {
  title: React.ReactNode
  subtitle?: React.ReactNode
  breadcrumbs?: Breadcrumb[]
  actions?: React.ReactNode
  meta?: React.ReactNode
  bottomSlot?: React.ReactNode
  className?: string
}

export default function EmployerPageHero({
  title,
  subtitle,
  breadcrumbs,
  actions,
  meta,
  bottomSlot,
  className,
}: EmployerPageHeroProps) {
  return (
    <section className="space-y-6">
      <div
        className={`space-y-6 rounded-3xl border border-border/60 bg-card/80 px-6 py-8 shadow-sm backdrop-blur ${className ?? ''}`}
      >
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="flex items-center gap-2 text-sm text-muted-foreground" aria-label="Breadcrumb">
            {breadcrumbs.map((crumb, index) => (
              <React.Fragment key={`${crumb.label}-${index}`}>
                {index > 0 && <ChevronRight className="w-4 h-4" aria-hidden="true" />}
                {crumb.href ? (
                  <Link
                    href={crumb.href}
                    className="transition-colors hover:text-foreground"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-foreground font-medium">{crumb.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}

        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            <h1 className="heading-lg text-foreground">{title}</h1>
            {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
            {meta && <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">{meta}</div>}
          </div>
          {actions && (
            <div className="flex flex-wrap items-center gap-3 lg:justify-end">
              {actions}
            </div>
          )}
        </div>

        {bottomSlot}
      </div>
    </section>
  )
}
