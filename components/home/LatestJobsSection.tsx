'use client'

import { Fragment } from 'react'
import { motion, Variants } from 'framer-motion'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { ArrowRight } from 'lucide-react'

const JobCard = dynamic(() => import('../JobCard'), {
  loading: () => (
    <div className="bg-card/80 rounded-lg p-6 h-48 animate-pulse">
      <div className="bg-muted rounded h-4 w-3/4 mb-4" />
      <div className="bg-muted rounded h-3 w-1/2 mb-2" />
      <div className="bg-muted rounded h-3 w-2/3" />
    </div>
  ),
})

const PaidAdCard = dynamic(() => import('../PaidAdCard'))

interface LatestJobsSectionProps {
  jobs: any[]
  paidAds: Array<{ id: number; title: string; content?: string | null; imageUrl?: string | null }>
  prefersReducedMotion: boolean
  motionProps: Record<string, unknown>
  sectionVariants: Variants
  gridVariants: Variants
  jobCardVariants: Variants
}

export function LatestJobsSection({
  jobs,
  paidAds,
  prefersReducedMotion,
  motionProps,
  sectionVariants,
  gridVariants,
  jobCardVariants,
}: LatestJobsSectionProps) {
  return (
    <section className="relative z-20 py-8 bg-card">
      <motion.div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" {...motionProps}>
        <motion.div
          className="text-center mb-16"
          variants={prefersReducedMotion ? undefined : sectionVariants}
        >
          <h2 className="text-3xl uncialantiquaregular md:text-4xl font-bold mb-4">
            Latest <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Job Opportunities</span>
          </h2>
          <p className="text-lg text-muted-foreground">Fresh opportunities added daily by top companies</p>
        </motion.div>

        {jobs.length > 0 ? (
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={prefersReducedMotion ? undefined : gridVariants}
          >
            {jobs.map((job, index) => (
              <Fragment key={job.id}>
                <motion.div
                  custom={index}
                  variants={prefersReducedMotion ? undefined : jobCardVariants}
                  {...(!prefersReducedMotion && {
                    whileHover: { y: -8, scale: 1.02 },
                    whileTap: { scale: 0.98 },
                  })}
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                >
                  <JobCard job={job} />
                </motion.div>
                {index === 0 && paidAds.length > 0 && (
                  <motion.div
                    key={`paid-ad-${paidAds[0].id}`}
                    custom={-1}
                    variants={prefersReducedMotion ? undefined : jobCardVariants}
                    {...(!prefersReducedMotion && {
                      whileHover: { y: -8, scale: 1.02 },
                      whileTap: { scale: 0.98 },
                    })}
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  >
                    <PaidAdCard ads={paidAds} />
                  </motion.div>
                )}
              </Fragment>
            ))}
          </motion.div>
        ) : (
          <motion.div
            className="text-center py-12"
            variants={prefersReducedMotion ? undefined : sectionVariants}
          >
            <p className="text-muted-foreground">No jobs available at the moment.</p>
          </motion.div>
        )}

        <motion.div
          className="text-center mt-12"
          variants={prefersReducedMotion ? undefined : sectionVariants}
        >
          <Link href="/jobs" className="btn btn-primary btn-lg">
            View All Jobs
            <ArrowRight className="w-5 h-5" />
          </Link>
        </motion.div>
      </motion.div>
    </section>
  )
}
