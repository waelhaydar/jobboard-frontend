"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BarChart3, Briefcase, EyeOff, Archive } from 'lucide-react'
import type { ComponentType } from 'react'

interface JobCounts {
  active: number
  hidden: number
  archived: number
}

type IconComponent = ComponentType<{ className?: string }>

interface NavItem {
  href: string
  label: string
  icon: IconComponent
  isActive: (pathname: string) => boolean
  countKey?: keyof JobCounts
}

const navItems: NavItem[] = [
  {
    href: '/employer',
    label: 'Overview',
    icon: BarChart3,
    isActive: (pathname: string) => pathname === '/employer',
  },
  {
    href: '/employer/applications',
    label: 'Active Jobs',
    icon: Briefcase,
    isActive: (pathname: string) => pathname.startsWith('/employer/applications'),
    countKey: 'active',
  },
  {
    href: '/employer/hidden',
    label: 'Hidden Jobs',
    icon: EyeOff,
    isActive: (pathname: string) => pathname.startsWith('/employer/hidden'),
    countKey: 'hidden',
  },
  {
    href: '/employer/archived',
    label: 'Archived Jobs',
    icon: Archive,
    isActive: (pathname: string) => pathname.startsWith('/employer/archived'),
    countKey: 'archived',
  },
]

interface EmployerNavProps {
  jobCounts: JobCounts
}

export default function EmployerNav({ jobCounts }: EmployerNavProps) {
  const pathname = usePathname() ?? '/employer'

  return (
    <div className="flex flex-wrap gap-4">
      {navItems.map(({ href, label, icon: Icon, isActive, countKey }) => {
        const active = isActive(pathname)
        const count = countKey ? jobCounts[countKey] : null
        return (
          <Link
            key={href}
            href={href}
            className={`inline-flex items-center gap-2 py-2 font-medium transition-colors ${
              active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Icon
              className={`h-4 w-4 transition-colors ${
                active ? 'text-primary' : 'text-muted-foreground'
              }`}
            />
            <span>{label}</span>
            {typeof count === 'number' && (
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                  active ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                }`}
              >
                {count}
              </span>
            )}
          </Link>
        )
      })}
    </div>
  )
}
