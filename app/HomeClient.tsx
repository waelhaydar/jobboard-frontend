// app/HomeClient.tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import JoinEmployerModal from '../components/JoinEmployerModal'
import { Briefcase, Building2, Users, ArrowRight, Sparkles } from 'lucide-react'
import dynamic from 'next/dynamic'
// Lazy-load NewsBanner to reduce above-the-fold work
const NewsBanner = dynamic(() => import('../components/NewsBanner'), { ssr: false, loading: () => null })
import HeroSection from '../components/HeroSection'
import { motion } from 'framer-motion'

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
}

export default function HomeClient({
  jobs = [],
  totalJobs = 0,
  totalEmployers = 0,
  totalCandidates = 0,
  isEmployer = false,
  isSignedIn = false
}: HomeClientProps) {
  const [isJoinEmployerModalOpen, setIsJoinEmployerModalOpen] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-background"
    >
      <HeroSection
        totalJobs={totalJobs}
        totalEmployers={totalEmployers}
        totalCandidates={totalCandidates}
        isEmployer={isEmployer}
        isSignedIn={isSignedIn}
        onOpenJoinEmployerModal={() => setIsJoinEmployerModalOpen(true)}
      />

      {/* Stats Section */}
      <section className="py-8 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
          >
            <StatCard
              icon={Briefcase}
              value={totalJobs}
              label="Active Jobs"
              color="primary"
            />
            <StatCard
              icon={Building2}
              value={totalEmployers}
              label="Verified Employers"
              color="secondary"
            />
            <StatCard
              icon={Users}
              value={totalCandidates}
              label="Active Candidates"
              color="accent"
            />
          </motion.div>
        </div>
      </section>

      {/* News Section */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <NewsBanner />
        </div>
      </section>

      {/* Latest Jobs Section */}
      <motion.section
        className="py-8"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            variants={itemVariants}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Latest <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Job Opportunities</span>
            </h2>
            <p className="text-lg text-muted-foreground">
              Fresh opportunities added daily by top companies
            </p>
          </motion.div>

          {jobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {jobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          ) : (
            <motion.div
              className="text-center py-12"
              variants={itemVariants}
            >
              <p className="text-muted-foreground">No jobs available at the moment.</p>
            </motion.div>
          )}

          <motion.div
            className="text-center mt-12"
            variants={itemVariants}
          >
            <Link
              href="/jobs"
              className="bg-primary text-primary-foreground px-8 py-4 rounded-lg font-semibold hover:bg-primary/90 transition-all duration-300 inline-flex items-center gap-2"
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
                className="bg-accent text-white px-8 py-4 rounded-lg font-semibold hover:bg-accent/90 transition-all duration-300"
              >
                Join as Employer
              </button>
            </motion.div>
          </div>
        </section>
      )}

      {isJoinEmployerModalOpen && (
        <JoinEmployerModal 
          isOpen={isJoinEmployerModalOpen} 
          setIsOpen={setIsJoinEmployerModalOpen} 
        />
      )}
    </motion.div>
  )
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2
    }
  }
}

// Stat Card Component
function StatCard({
  icon: Icon,
  value,
  label,
  color = 'primary'
}: {
  icon: React.ComponentType<any>
  value: number
  label: string
  color: 'primary' | 'secondary' | 'accent'
}) {
  const colorClasses = {
    primary: 'bg-primary text-primary-foreground',
    secondary: 'bg-secondary text-secondary-foreground',
    accent: 'bg-accent text-white'
  }

  return (
    <motion.div
      variants={itemVariants}
      className="bg-card border border-border rounded-2xl p-8 text-center transition-all duration-300 hover:shadow-lg"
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

const itemVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0 }
}
