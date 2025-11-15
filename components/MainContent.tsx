'use client'

import { ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

export default function MainContent({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const showPhoenixBackground = pathname !== '/'

  return (
    <main
      id="main-content"
      className={cn('flex-1 relative', showPhoenixBackground && 'main-content-phoenix-bg')}
    >
      {children}
    </main>
  )
}
