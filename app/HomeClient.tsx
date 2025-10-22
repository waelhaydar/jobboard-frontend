// app/HomeClient.tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import JoinEmployerModal from '../components/JoinEmployerModal'
import { Briefcase, Building2, Users, ArrowRight, Sparkles } from 'lucide-react'
import dynamic from 'next/dynamic'
import NewsBanner from '../components/NewsBanner'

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
    <div className="min-h-screen bg-background">
      <NewsBanner />
      
      {/* Hero Section */}
      <section className="relative py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            {/* Trust Badge */}
            <div className="inline-flex items-center bg-primary/10 border border-primary/20 rounded-full px-6 py-3 mb-8">
              <Sparkles className="w-4 h-4 text-primary mr-2" />
              <span className="text-sm font-medium">
                Trusted by {totalEmployers.toLocaleString()}+ companies
              </span>
            </div>
            
            {/* Main Heading */}
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Find Your
              </span>
              <br />
              <span className="bg-gradient-to-r from-secondary to-accent bg-clip-text text-transparent">
                Dream Job
              </span>
            </h1>
            
            {/* Subtitle */}
            <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              Discover opportunities from <span className="font-semibold text-foreground">verified employers</span> — 
              local-first, private hiring with modern technology.
            </p>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
              <Link 
                href="/jobs" 
                className="bg-primary text-primary-foreground px-8 py-4 rounded-lg font-semibold hover:bg-primary/90 transition-all duration-300 flex items-center gap-2"
              >
                Explore Jobs
                <ArrowRight className="w-5 h-5" />
              </Link>
              
              {!isEmployer && (
                <button
                  onClick={() => setIsJoinEmployerModalOpen(true)}
                  className="bg-secondary text-secondary-foreground px-8 py-4 rounded-lg font-semibold hover:bg-secondary/90 transition-all duration-300"
                >
                  Hire Talent
                </button>
              )}
            </div>
            
            {/* Stats */}
            <div className="flex flex-wrap justify-center items-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span>{totalJobs.toLocaleString()} Active Jobs</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-secondary rounded-full"></div>
                <span>{totalEmployers.toLocaleString()} Companies</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-accent rounded-full"></div>
                <span>{totalCandidates.toLocaleString()} Candidates</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-8 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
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
          </div>
        </div>
      </section>

      {/* Latest Jobs Section */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Latest <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Job Opportunities</span>
            </h2>
            <p className="text-lg text-muted-foreground">
              Fresh opportunities added daily by top companies
            </p>
          </div>

          {jobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {jobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No jobs available at the moment.</p>
            </div>
          )}
          
          <div className="text-center mt-12">
            <Link 
              href="/jobs" 
              className="bg-primary text-primary-foreground px-8 py-4 rounded-lg font-semibold hover:bg-primary/90 transition-all duration-300 inline-flex items-center gap-2"
            >
              View All Jobs
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Employer CTA Section */}
      {!isEmployer && (
        <section className="py-8 bg-gradient-to-r from-primary/10 to-secondary/10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="bg-card border border-border rounded-2xl p-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                Ready to <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Hire Talent</span>?
              </h2>
              <p className="text-xl text-muted-foreground mb-8">
                Join thousands of employers finding their perfect candidates. Post jobs, manage applications, and grow your team.
              </p>
              <button
                onClick={() => setIsJoinEmployerModalOpen(true)}
                className="bg-accent text-white px-8 py-4 rounded-lg font-semibold hover:bg-accent/90 transition-all duration-300"
              >
                Join as Employer
              </button>
            </div>
          </div>
        </section>
      )}

      {isJoinEmployerModalOpen && (
        <JoinEmployerModal 
          isOpen={isJoinEmployerModalOpen} 
          setIsOpen={setIsJoinEmployerModalOpen} 
        />
      )}
    </div>
  )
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
    <div className="bg-card border border-border rounded-2xl p-8 text-center transition-all duration-300 hover:shadow-lg">
      <div className={`w-16 h-16 ${colorClasses[color]} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-4xl font-bold mb-2 text-foreground">
        {value.toLocaleString()}+
      </h3>
      <p className="text-lg font-medium text-muted-foreground">{label}</p>
    </div>
  )
}