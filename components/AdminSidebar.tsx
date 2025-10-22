'use client'

import Link from 'next/link'

interface AdminSidebarProps {
  currentPath?: string
}

export default function AdminSidebar({ currentPath = '/admin' }: AdminSidebarProps) {
  const navItems = [
    { href: '/admin', label: 'Overview', icon: '📊' },
    { href: '/admin/candidates', label: 'Candidates', icon: '👥' },
    { href: '/admin/jobs', label: 'Job Posts', icon: '💼' },
    { href: '/admin/employers', label: 'Employers', icon: '🏢' },
    { href: '/admin/database', label: 'Database', icon: '🗃️' },
    { href: '/admin/news', label: 'News', icon: '📰' },
  ]

  return (
    <aside className="w-64 min-h-screen p-4 space-y-4 bg-card border-r border-border">
      <div className="mb-8">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          Admin Dashboard
        </h2>
        <p className="text-muted-foreground text-sm mt-1">Manage your platform</p>
      </div>

      <nav className="space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 py-3 px-4 rounded-lg transition-all duration-200 group ${
              currentPath === item.href
                ? 'bg-primary/10 border border-primary/20 text-primary'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground border border-transparent'
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            <span className="font-medium">{item.label}</span>
            {currentPath === item.href && (
              <div className="w-2 h-2 bg-primary rounded-full ml-auto animate-pulse" />
            )}
          </Link>
        ))}
      </nav>
    </aside>
  )
}