import React from 'react'
import Link from 'next/link'
import { ChevronRight, Home } from 'lucide-react'

interface BreadcrumbsProps {
  pathname: string
  jobSlug?: string | null
  applicationTitle?: string
  candidateName?: string
}

export default function Breadcrumbs({ pathname, jobSlug, applicationTitle, candidateName }: BreadcrumbsProps) {
  const pathSegments = pathname.split('/').filter(Boolean)
  const breadcrumbs = [
    { label: 'Home', href: '/', icon: Home },
    ...pathSegments.map((segment, index) => {
      const href = '/' + pathSegments.slice(0, index + 1).join('/')
      let label = decodeURIComponent(segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' '))

      // If the segment is '[slug]' and jobSlug is provided, use jobSlug as the label
      if (segment === '[slug]' && jobSlug) {
        label = decodeURIComponent(jobSlug.charAt(0).toUpperCase() + jobSlug.slice(1).replace(/-/g, ' '))
      }

      // Special handling for employer applications
      if (segment === 'employer' && pathSegments[index + 1] === 'applications') {
        // Skip 'employer' and handle 'applications' specially
        return null
      }
      if (segment === 'applications' && pathSegments[index - 1] === 'employer') {
        label = 'Applications'
      }
      if (segment === '[jobtitle]' && pathSegments[index - 2] === 'employer' && pathSegments[index - 1] === 'applications') {
        // For application detail pages, display the job title
        if (applicationTitle) {
          label = decodeURIComponent(applicationTitle)
        } else {
          label = 'Application Detail'
        }
      }
      if (segment === '[candidatename]' && pathSegments[index - 3] === 'employer' && pathSegments[index - 2] === 'applications') {
        // For application detail pages, display the candidate name
        if (candidateName) {
          label = decodeURIComponent(candidateName)
        } else {
          label = 'Application Detail'
        }
      }

      return { label, href }
    }).filter(Boolean)
  ]

  return (
    <nav className="flex max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 items-center gap-2 text-sm text-muted-foreground py-4">
      {breadcrumbs.map((crumb, index) => (
        <React.Fragment key={crumb.href}>
          {index > 0 && (
            <ChevronRight className="w-4 h-4 text-muted-foreground/60" />
          )}
          {index === breadcrumbs.length - 1 ? (
            <span className="text-foreground font-medium">{crumb.label}</span>
          ) : (
            <Link
              href={crumb.href}
              className="flex items-center gap-1 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors px-2 py-1 rounded-lg"
            >
              {index === 0 && <Home className="w-3 h-3" />}
              {crumb.label}
            </Link>
          )}
        </React.Fragment>
      ))}
    </nav>
  )
}