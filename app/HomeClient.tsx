// app/HomeClient.tsx
'use client'

import { Fragment, useState } from 'react'
import Link from 'next/link'
import JoinEmployerModal from '../components/JoinEmployerModal'
import { Briefcase, Building2, Users, ArrowRight } from 'lucide-react'
import dynamic from 'next/dynamic'
import HeroSection from '../components/HeroSection'
import { motion, useReducedMotion, Variants } from 'framer-motion'
import PaidAdCard from '../components/PaidAdCard'


// Lazy-load NewsBanner to reduce above-the-fold work
const NewsBanner = dynamic(() => import('../components/NewsBanner'), {
  ssr: false,
  loading: () => null,
})

const JobCard = dynamic(() => import('../components/JobCard'), {
  loading: () => (
    <div className="bg-card rounded-lg p-6 h-48 animate-pulse">
      <div className="bg-muted rounded h-4 w-3/4 mb-4"></div>
      <div className="bg-muted rounded h-3 w-1/2 mb-2"></div>
      <div className="bg-muted rounded h-3 w-2/3"></div>
    </div>
  )
})

interface HomeClientProps {
  jobs: any[]
  totalJobs: number
  totalEmployers: number
  totalCandidates: number
  isEmployer: boolean
  isSignedIn: boolean
  paidAds?: Array<{
    id: number
    title: string
    content?: string | null
    imageUrl?: string | null
  }>
}

export default function HomeClient({
  jobs = [],
  totalJobs = 0,
  totalEmployers = 0,
  totalCandidates = 0,
  isEmployer = false,
  isSignedIn = false,
  paidAds = [],
}: HomeClientProps) {
  const [isJoinEmployerModalOpen, setIsJoinEmployerModalOpen] = useState(false)
  const prefersReducedMotion = useReducedMotion()
  const newsAudience: 'ALL' | 'CANDIDATES' | 'EMPLOYERS' =
    isEmployer ? 'EMPLOYERS' : isSignedIn ? 'CANDIDATES' : 'ALL'

  const statsMotionProps = prefersReducedMotion
    ? { initial: false }
    : {
        initial: 'hidden',
        whileInView: 'visible',
        viewport: { once: true, margin: '-120px' },
        variants: containerVariants
      }

  const sectionMotionProps = prefersReducedMotion
    ? { initial: false }
    : {
        initial: 'hidden',
        whileInView: 'visible',
        viewport: { once: true, margin: '-120px' },
        variants: containerVariants
      }

  return (
    <div className="min-h-screen">
      <div className="relative">
        <HeroSection
          totalJobs={totalJobs}
          totalEmployers={totalEmployers}
          totalCandidates={totalCandidates}
          isEmployer={isEmployer}
          isSignedIn={isSignedIn}
          onOpenJoinEmployerModal={() => setIsJoinEmployerModalOpen(true)}
        />
      </div>

      <div className="relative bg-background">
        {/* Stats Section */}
        <section className="py-8 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
            {...statsMotionProps}
          >
            <StatCard
              icon={Briefcase}
              value={totalJobs}
              label="Active Jobs"
              color="primary"
              prefersReducedMotion={prefersReducedMotion}
            />
            <StatCard
              icon={Building2}
              value={totalEmployers}
              label="Verified Employers"
              color="secondary"
              prefersReducedMotion={prefersReducedMotion}
            />
            <StatCard
              icon={Users}
              value={totalCandidates}
              label="Active Candidates"
              color="accent"
              prefersReducedMotion={prefersReducedMotion}
            />
          </motion.div>
        </div>
      </section>

      {/* News Section */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <NewsBanner audience={newsAudience} />
        </div>
      </section>

      {/* Latest Jobs Section */}
      <motion.section
        className="py-8"
        {...sectionMotionProps}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            variants={prefersReducedMotion ? undefined : itemVariants}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Latest <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Job Opportunities</span>
            </h2>
            <p className="text-lg text-muted-foreground">
              Fresh opportunities added daily by top companies
            </p>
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
                      whileTap: { scale: 0.98 }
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
                        whileTap: { scale: 0.98 }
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
              variants={prefersReducedMotion ? undefined : itemVariants}
            >
              <p className="text-muted-foreground">No jobs available at the moment.</p>
            </motion.div>
          )}

          <motion.div
            className="text-center mt-12"
            variants={prefersReducedMotion ? undefined : itemVariants}
          >
            <Link
              href="/jobs"
              className="btn btn-primary btn-lg"
            >
              View All Jobs
              <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </motion.section>

      {/* Employer CTA Section */}
        {!isEmployer && (
          <section className="py-8 bg-gradient-to-r from-primary/10 to-secondary/10">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <motion.div
                className="bg-card border border-border rounded-2xl p-12"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <h2 className="text-3xl md:text-4xl font-bold mb-6">
                  Ready to <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Hire Talent</span>?
                </h2>
                <p className="text-xl text-muted-foreground mb-8">
                  Join thousands of employers finding their perfect candidates. Post jobs, manage applications, and grow your team.
                </p>
                <button
                  type="button"
                  onClick={() => setIsJoinEmployerModalOpen(true)}
                  className="btn btn-accent btn-lg"
                >
                  Join as Employer
                </button>
              </motion.div>
            </div>
          </section>
        )}
      </div>

      {isJoinEmployerModalOpen && (
        <JoinEmployerModal 
          isOpen={isJoinEmployerModalOpen} 
          setIsOpen={setIsJoinEmployerModalOpen} 
        />
      )}
    </div>
  )
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.18,
      duration: 0.6,
      ease: 'easeOut'
    }
  }
}

// Stat Card Component
function StatCard({
  icon: Icon,
  value,
  label,
  color = 'primary',
  prefersReducedMotion
}: {
  icon: React.ComponentType<any>
  value: number
  label: string
  color: 'primary' | 'secondary' | 'accent'
  prefersReducedMotion: boolean
}) {
  const colorClasses = {
    primary: 'bg-primary text-primary-foreground',
    secondary: 'bg-secondary text-secondary-foreground',
    accent: 'bg-accent text-white'
  }

  return (
    <motion.div
      variants={prefersReducedMotion ? undefined : itemVariants}
      className="bg-card border border-border rounded-2xl p-8 text-center transition-all duration-300 hover:shadow-lg"
      {...(!prefersReducedMotion && {
        whileHover: { y: -10, scale: 1.03 },
        whileTap: { scale: 0.98 }
      })}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
    >
      <div className={`w-16 h-16 ${colorClasses[color]} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-4xl font-bold mb-2 text-foreground">
        {value.toLocaleString()}+
      </h3>
      <p className="text-lg font-medium text-muted-foreground">{label}</p>
    </motion.div>
  )
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 48 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: 'easeOut'
    }
  }
}

const gridVariants: Variants = {
  visible: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.08
    }
  }
}

const jobCardVariants: Variants = {
  hidden: (index: number) => ({
    opacity: 0,
    y: 40,
    scale: 0.96,
    transition: {
      delay: index * 0.04
    }
  }),
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: 'easeOut'
    }
  }
}
