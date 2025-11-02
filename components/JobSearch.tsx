'use client'

import { useState, useMemo, type ReactNode } from 'react'
import JobCard from './JobCard'
import { Search, Filter, MapPin, Briefcase, Clock, ChevronDown, Building2 } from 'lucide-react'

interface Job {
  id: string
  slug: string
  title: string
  location?: string
  jobType?: string
  experience?: string
  category?: string
  basicMonthlySalaryUSD?: number
  employer?: {
    companyName: string
  }
  createdAt?: Date | string
  applicationsCount?: number
}

interface JobSearchProps {
  jobs: Job[]
  sidebar?: ReactNode
}

export default function JobSearch({ jobs, sidebar }: JobSearchProps) {
  const [query, setQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [selectedLocation, setSelectedLocation] = useState('')
  const [selectedJobType, setSelectedJobType] = useState('')
  const [selectedExperience, setSelectedExperience] = useState('')
  const [selectedEmployer, setSelectedEmployer] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [onlyUnderTenApplicants, setOnlyUnderTenApplicants] = useState(false)
  const [sortBy, setSortBy] = useState('newest')

  const handleApplyFilters = () => {
    setShowFilters(false)
  }

  // Get unique values for filters
  const locations = useMemo(() => [...new Set(jobs.map(job => job.location).filter(Boolean))], [jobs])
  const jobTypes = useMemo(() => [...new Set(jobs.map(job => job.jobType).filter(Boolean))], [jobs])
  const experiences = useMemo(() => [...new Set(jobs.map(job => job.experience).filter(Boolean))], [jobs])
  const employers = useMemo(
    () => [...new Set(jobs.map(job => job.employer?.companyName).filter(Boolean))],
    [jobs],
  )
  const categories = useMemo(
    () => [...new Set(jobs.map(job => job.category).filter(Boolean))],
    [jobs],
  )

  const filteredAndSortedJobs = useMemo(() => {
    let filtered = jobs.filter(job => {
      const matchesQuery = query === '' ||
        job.title.toLowerCase().includes(query.toLowerCase()) ||
        (job.location && job.location.toLowerCase().includes(query.toLowerCase())) ||
        (job.employer?.companyName && job.employer.companyName.toLowerCase().includes(query.toLowerCase()))

      const matchesLocation = selectedLocation === '' || job.location === selectedLocation
      const matchesJobType = selectedJobType === '' || job.jobType === selectedJobType
      const matchesExperience = selectedExperience === '' || job.experience === selectedExperience
      const matchesEmployer =
        selectedEmployer === '' || job.employer?.companyName === selectedEmployer
      const matchesCategory = selectedCategory === '' || job.category === selectedCategory
      const matchesApplicants =
        !onlyUnderTenApplicants || (job.applicationsCount ?? 0) < 10

      return (
        matchesQuery &&
        matchesLocation &&
        matchesJobType &&
        matchesExperience &&
        matchesEmployer &&
        matchesCategory &&
        matchesApplicants
      )
    })

    // Sort jobs
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
        case 'oldest':
          return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime()
        case 'salary-high':
          return (b.basicMonthlySalaryUSD || 0) - (a.basicMonthlySalaryUSD || 0)
        case 'salary-low':
          return (a.basicMonthlySalaryUSD || 0) - (b.basicMonthlySalaryUSD || 0)
        case 'title':
          return a.title.localeCompare(b.title)
        default:
          return 0
      }
    })

    return filtered
  }, [
    jobs,
    query,
    selectedLocation,
    selectedJobType,
    selectedExperience,
    selectedEmployer,
    selectedCategory,
    onlyUnderTenApplicants,
    sortBy,
  ])

  const clearFilters = () => {
    setSelectedLocation('')
    setSelectedJobType('')
    setSelectedExperience('')
    setSelectedEmployer('')
    setSelectedCategory('')
    setOnlyUnderTenApplicants(false)
    setQuery('')
  }

  return (
    <div className="space-y-6">
      {/* Search Bar with Filter Toggle and Sort */}
      <div className="relative max-w-7xl mx-auto">
        <div className="relative bg-card border border-border rounded-xl p-4 flex flex-col sm:flex-row gap-4 items-end">
          <div className="relative flex-1 w-full">
            <Search className={`absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 transition-all duration-300 ${query ? 'text-primary' : 'text-muted-foreground'}`} />
            <input
              type="text"
              placeholder="Search jobs by title, location, or company..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 text-foreground rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background border border-input placeholder-muted-foreground transition-all duration-300"
            />
          </div>
          
          <div className="flex gap-3 w-full sm:w-auto">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="bg-secondary text-secondary-foreground px-4 py-3 rounded-lg font-medium hover:bg-secondary/90 transition-colors duration-200 flex items-center gap-2 flex-shrink-0"
            >
              <Filter className="w-4 h-4" />
              Filter
            </button>
            
            <div className="relative flex-shrink-0">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-secondary text-secondary-foreground px-4 py-3 rounded-lg font-medium hover:bg-secondary/90 transition-colors duration-200 flex items-center gap-2 appearance-none pr-8"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="salary-high">Salary: High to Low</option>
                <option value="salary-low">Salary: Low to High</option>
                <option value="title">Job Title A-Z</option>
              </select>
              <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-secondary-foreground" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {/* Location Filter */}
            <div>
              <label className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary" />
                Location
              </label>
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
              >
                <option value="">All Locations</option>
                {locations.map(location => (
                  <option key={location} value={location}>{location}</option>
                ))}
              </select>
            </div>

            {/* Job Type Filter */}
            <div>
              <label className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-secondary" />
                Job Type
              </label>
              <select
                value={selectedJobType}
                onChange={(e) => setSelectedJobType(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
              >
                <option value="">All Types</option>
                {jobTypes.map(type => (
                  <option key={type} value={type}>{type?.replace('_', ' ')}</option>
                ))}
              </select>
            </div>

            {/* Experience Filter */}
            <div>
              <label className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                <Clock className="w-4 h-4 text-accent" />
                Experience
              </label>
              <select
                value={selectedExperience}
                onChange={(e) => setSelectedExperience(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
              >
                <option value="">Any Experience</option>
                {experiences.map(exp => (
                  <option key={exp} value={exp}>{exp}</option>
                ))}
              </select>
            </div>

            {/* Employer Filter */}
            <div>
              <label className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-secondary" />
                Employer
              </label>
              <select
                value={selectedEmployer}
                onChange={(e) => setSelectedEmployer(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
              >
                <option value="">All Employers</option>
                {employers.map(employer => (
                  <option key={employer} value={employer}>{employer}</option>
                ))}
              </select>
            </div>

            {/* Category Filter */}
            <div>
              <label className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-primary" />
                Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
              >
                <option value="">All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category?.replace('_', ' ')}</option>
                ))}
              </select>
            </div>

          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-foreground">
              <input
                type="checkbox"
                checked={onlyUnderTenApplicants}
                onChange={(e) => setOnlyUnderTenApplicants(e.target.checked)}
                className="h-4 w-4 rounded border border-input text-primary focus:ring-primary"
              />
              Only show jobs with fewer than 10 applicants
            </label>

            <div className="flex gap-3 ml-auto">
              <button 
                onClick={clearFilters}
                className="bg-muted text-foreground px-4 py-2 rounded-lg font-medium hover:bg-muted/80 transition-colors duration-200"
              >
                Clear Filters
              </button>
              <button 
                onClick={handleApplyFilters}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors duration-200"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-6">
          {/* Results Count */}
          <div className="text-center text-muted-foreground">
            Showing {filteredAndSortedJobs.length} of {jobs.length} jobs
          </div>

          {/* Job Grid */}
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-6">
              {filteredAndSortedJobs.map((job, index) => (
                <div
                  key={job.id}
                  className="transition-all duration-300 hover:scale-105"
                >
                  <JobCard job={job} />
                </div>
              ))}
            </div>
          </div>

          {/* No Results */}
          {filteredAndSortedJobs.length === 0 && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold text-foreground mb-2">No jobs found</h3>
              <p className="text-muted-foreground mb-4">Try adjusting your search criteria or filters</p>
              <button
                onClick={clearFilters}
                className="bg-secondary text-secondary-foreground px-4 py-2 rounded-lg font-medium hover:bg-secondary/90 transition-colors duration-200"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>

        {sidebar && (
          <div className="flex-shrink-0 w-full lg:w-72 xl:w-64">
            {sidebar}
          </div>
        )}
      </div>
    </div>
  )
}
