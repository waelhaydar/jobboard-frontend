'use client'

import dynamic from 'next/dynamic'
import { motion } from 'framer-motion'

const NewsBanner = dynamic(() => import('../NewsBanner'), {
  ssr: false,
  loading: () => null,
})

interface NewsSectionProps {
  audience: 'ALL' | 'CANDIDATES' | 'EMPLOYERS'
  motionProps: Record<string, unknown>
}

export function NewsSection({ audience, motionProps }: NewsSectionProps) {
  return (
    <section className="relative z-0 py-8 bg-secondary-50" {...motionProps}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <NewsBanner audience={audience} />
      </div>
    </section>
  )
}
