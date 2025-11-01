// app/jobs/JobsPageClient.tsx
'use client'

import { useState, useMemo } from 'react'
import { Search, Filter, MapPin, Building2, Clock, DollarSign, Briefcase, Users, TrendingUp, Shield } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import JobCard from '../../components/JobCard'
import Sidebar from '../../components/Sidebar'

// Update the interface to match your Prisma model
interface Job {
  id: string
  slug: string
  title: string
  description: string
  location: string
  salary?: string | null
  employmentType?: string
  jobType?: string
  experience?: string
  category?: string
  basicMonthlySalaryUSD?: number
  createdAt: string
  employer: {
    id: string
    name: string
    companyName?: string
    imageUrl?: string | null
    companyDescription?: string
    approved?: boolean
  }
}

interface Stat {
  icon: string
  label: string
  value: string | number
}

interface JobsPageClientProps {
  jobs?: Job[]
  stats?: Stat[]
}

export default function JobsPageClient({ jobs = [], stats = [] }: JobsPageClientProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [locationFilter, setLocationFilter] = useState('')
  const [employmentTypeFilter, setEmploymentTypeFilter] = useState('')

  // Ensure jobs and stats are always arrays with proper fallbacks
  const safeJobs = useMemo(() => {
    if (!Array.isArray(jobs)) return []
    return jobs.map(job => ({
      id: job.id || '',
      slug: job.slug || '',
      title: job.title || 'Untitled Position',
      description: job.description || 'No description available',
      location: job.location || 'Location not specified',
      salary: job.salary || null,
      employmentType: job.employmentType || 'Not specified',
      jobType: job.jobType?.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()) || 'Not specified',
      experience: job.experience || 'Not specified',
      category: job.category || 'Not specified',
      basicMonthlySalaryUSD: job.basicMonthlySalaryUSD || 0,
      createdAt: job.createdAt || new Date().toISOString(),
      employer: {
        id: job.employer?.id || '',
        name: job.employer?.name || job.employer?.companyName || 'Unknown Company',
        companyName: job.employer?.companyName,
        imageUrl: job.employer?.imageUrl || null,
        companyDescription: job.employer?.companyDescription,
        approved: job.employer?.approved
      }
    }))
  }, [jobs])

  const safeStats = Array.isArray(stats) ? stats : []

  // Filter jobs based on search and filters
  const filteredJobs = useMemo(() => {
    return safeJobs.filter(job => {
      const matchesSearch = searchTerm === '' || 
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.employer.name.toLowerCase().includes(searchTerm.toLowerCase())
      
      const matchesLocation = !locationFilter || 
        job.location.toLowerCase().includes(locationFilter.toLowerCase())
      
      const matchesEmploymentType = !employmentTypeFilter || 
        job.employmentType === employmentTypeFilter

      return matchesSearch && matchesLocation && matchesEmploymentType
    })
  }, [safeJobs, searchTerm, locationFilter, employmentTypeFilter])

  // Get unique locations and employment types for filters
  const locations = useMemo(() => {
    const allLocations = safeJobs.map(job => job.location).filter(Boolean)
    return Array.from(new Set(allLocations)).sort()
  }, [safeJobs])

  const employmentTypes = useMemo(() => {
    const allTypes = safeJobs.map(job => job.employmentType).filter(Boolean)
    return Array.from(new Set(allTypes)).sort()
  }, [safeJobs])

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      const now = new Date()
      const diffTime = Math.abs(now.getTime() - date.getTime())
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

      if (diffDays === 1) return 'Today'
      if (diffDays === 2) return 'Yesterday'
      if (diffDays <= 7) return `${diffDays - 1} days ago`
      
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    } catch {
      return 'Recent'
    }
  }

  const getIconComponent = (iconName: string) => {
    const iconProps = { className: "w-5 h-5" }
    switch (iconName) {
      case 'Briefcase': return <Briefcase {...iconProps} />
      case 'Users': return <Users {...iconProps} />
      case 'TrendingUp': return <TrendingUp {...iconProps} />
      case 'Shield': return <Shield {...iconProps} />
      default: return <Briefcase {...iconProps} />
    }
  }

  const clearAllFilters = () => {
    setSearchTerm('')
    setLocationFilter('')
    setEmploymentTypeFilter('')
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-primary/10 to-secondary/10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              Find Your Next <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Opportunity</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Discover {safeJobs.length}+ job opportunities from verified companies
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

          {/* Stats Section */}
          {safeStats.length > 0 && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {safeStats.map((stat, index) => (
                  <div key={index} className="bg-card border border-border rounded-2xl p-6 text-center shadow-sm">
                    <div className="flex justify-center mb-3">
                      <div className="bg-primary/10 p-3 rounded-2xl">
                        {getIconComponent(stat.icon)}
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-foreground mb-1">{stat.value}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Search and Filters Section */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="bg-card border border-border rounded-2xl p-6 mb-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Search Input */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Job title, company, or keywords"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                {/* Location Filter */}
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                  <select
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none"
                  >
                    <option value="">All Locations</option>
                    {locations.map(location => (
                      <option key={location} value={location}>{location}</option>
                    ))}
                  </select>
                </div>

                {/* Employment Type Filter */}
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                  <select
                    value={employmentTypeFilter}
                    onChange={(e) => setEmploymentTypeFilter(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none"
                  >
                    <option value="">All Employment Types</option>
                    {employmentTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Results Count */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-foreground">
                {filteredJobs.length} Job{filteredJobs.length !== 1 ? 's' : ''} Available
              </h2>
              {(searchTerm || locationFilter || employmentTypeFilter) && (
                <button
                  onClick={clearAllFilters}
                  className="text-primary hover:text-primary/80 font-medium"
                >
                  Clear all filters
                </button>
              )}
            </div>

            {/* Jobs List and Sidebar */}
            <div className="flex flex-col lg:flex-row gap-8">
              <div className="flex-1 space-y-6">
                {filteredJobs.length > 0 ? (
                  filteredJobs.map((job) => (
                    <JobCard key={job.id} job={job} />
                  ))
                ) : (
                  <div className="text-center py-12">
                    <div className="bg-card border border-border rounded-2xl p-12">
                      <Building2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-xl font-semibold text-foreground mb-2">No jobs found</h3>
                      <p className="text-muted-foreground mb-6">
                        {safeJobs.length === 0
                          ? "No jobs are currently available. Please check back later."
                          : "Try adjusting your search criteria or check back later for new opportunities."
                        }
                      </p>
                      {(searchTerm || locationFilter || employmentTypeFilter) && (
                        <button
                          onClick={clearAllFilters}
                          className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors duration-200"
                        >
                          Clear all filters
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
              <Sidebar />
            </div>
        </div>
      </div>
    </div>
  )
}
