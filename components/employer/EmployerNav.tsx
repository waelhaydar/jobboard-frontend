"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BarChart3, Users, EyeOff, Archive } from 'lucide-react'

const navItems = [
  {
    href: '/employer',
    label: 'Overview',
    icon: BarChart3,
    isActive: (pathname: string) => pathname === '/employer',
  },
  {
    href: '/employer/applications',
    label: 'Active Jobs',
    icon: Users,
    isActive: (pathname: string) => pathname.startsWith('/employer/applications'),
  },
  {
    href: '/employer/hidden',
    label: 'Hidden Jobs',
    icon: EyeOff,
    isActive: (pathname: string) => pathname.startsWith('/employer/hidden'),
  },
  {
    href: '/employer/archived',
    label: 'Archived Jobs',
    icon: Archive,
    isActive: (pathname: string) => pathname.startsWith('/employer/archived'),
  },
] as const

export default function EmployerNav() {
  const pathname = usePathname() ?? '/employer'

  return (
    <div className="flex flex-wrap rounded-full border border-border">
      {navItems.map(({ href, label, icon: Icon, isActive }) => {
        const active = isActive(pathname)
        return (
          <Link
            key={href}
            href={href}
            className={`px-4 py-2 font-medium transition-colors ${
              active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Icon
              className={`w-4 h-4 inline mr-2 transition-colors ${
                active ? 'text-primary' : 'text-muted-foreground'
              }`}
            />
            {label}
          </Link>
        )
      })}
    </div>
  )
}
