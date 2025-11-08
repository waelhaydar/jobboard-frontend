'use client'

import Link from 'next/link'
import { FiBarChart2, FiUsers, FiBriefcase, FiLayers, FiDatabase, FiFileText } from 'react-icons/fi'

interface AdminSidebarProps {
  currentPath?: string
}

const NAV_ITEMS = [
  { href: '/admin', label: 'Overview', icon: FiBarChart2 },
  { href: '/admin/candidates', label: 'Candidates', icon: FiUsers },
  { href: '/admin/jobs', label: 'Job Posts', icon: FiBriefcase },
  { href: '/admin/employers', label: 'Employers', icon: FiLayers },
  { href: '/admin/database', label: 'Database', icon: FiDatabase },
  { href: '/admin/news', label: 'News', icon: FiFileText },
]

export default function AdminSidebar({ currentPath = '/admin' }: AdminSidebarProps) {
  return (
    <aside className="w-full lg:w-64 bg-card/80 border-b border-border lg:border-b-0 lg:border-r">
      <div className="p-4 space-y-4 lg:sticky lg:top-0 lg:min-h-screen">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Admin Dashboard
          </h2>
          <p className="text-muted-foreground text-sm mt-1">Manage your platform</p>
        </div>

        <nav className="flex flex-wrap gap-2 lg:flex-col">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive = currentPath === href

            return (
              <Link
                key={href}
                href={href}
                className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200 lg:w-auto ${
                  isActive
                    ? 'bg-primary/10 border border-primary/20 text-primary'
                    : 'border border-transparent text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <Icon className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                <span>{label}</span>
                {isActive && <div className="ml-auto hidden h-2 w-2 animate-pulse rounded-full bg-primary lg:block" />}
              </Link>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}
