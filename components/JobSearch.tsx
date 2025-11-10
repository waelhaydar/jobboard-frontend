'use client'

import { useState, useMemo, type ReactNode } from 'react'
import { useSearchParams } from 'next/navigation'
import JobCard from './JobCard'
import {
  Search,
  Briefcase,
  UtensilsCrossed,
  Shirt,
  Car,
  ChefHat,
  Hotel,
  Monitor,
  Hammer,
  GraduationCap
} from 'lucide-react'

const CATEGORY_LABELS: Record<string, string> = {
  FOOD_RETAIL: 'Food Retail',
  FASHION_RETAIL: 'Fashion Retail',
  AUTOMOTIVE_RETAIL: 'Automotive Retail',
  RESTAURANTS: 'Restaurants',
  HOTELS: 'Hotels',
  ELECTRONICS: 'Electronics',
  HOME_DIY: 'Home Diy',
  SCHOOLS: 'Schools',
}

const CATEGORY_ICONS: Record<string, any> = {
  FOOD_RETAIL: UtensilsCrossed,
  FASHION_RETAIL: Shirt,
  AUTOMOTIVE_RETAIL: Car,
  RESTAURANTS: ChefHat,
  HOTELS: Hotel,
  ELECTRONICS: Monitor,
  HOME_DIY: Hammer,
  SCHOOLS: GraduationCap,
}

const Icon = ({ icon: I }: { icon: any }) => (
  <I className="w-5 h-5 stroke-current" />
)

interface Job {
  id: string
  slug: string
  title: string
  description?: string
  location?: string
  jobType?: string
  experience?: string
  category?: string
  basicMonthlySalaryUSD?: number
  employer?: { companyName: string }
  createdAt?: Date | string
  applicationsCount?: number
}

interface JobSearchProps {
  jobs: Job[]
  sidebar?: ReactNode
}

export default function JobSearch({ jobs, sidebar }: JobSearchProps) {
  const searchParams = useSearchParams()
  const initialCategory = searchParams.get('category') || ''
  const [query, setQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState(initialCategory)
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null) // ✅ mobile tooltip state

  const showTooltip = (label: string) => {
    setActiveTooltip(label)
    setTimeout(() => setActiveTooltip(null), 1500)
  }

  const filteredAndSortedJobs = useMemo(() => {
    let f = jobs.filter(job => {
      const q = query.toLowerCase()
      const categoryMatch = selectedCategory === '' || job.category === CATEGORY_LABELS[selectedCategory]
      return (
        (!query ||
          job.title.toLowerCase().includes(q) ||
          job.location?.toLowerCase().includes(q) ||
          job.employer?.companyName?.toLowerCase().includes(q))
        &&
        categoryMatch
      )
    })
    return f
  }, [jobs, query, selectedCategory])

  const clearFilters = () => {
    setSelectedCategory('')
    setQuery('')
  }

  return (
    <div className="space-y-6">

      {/* Search */}
      <div className="relative max-w-7xl mx-auto">
        <div className="bg-card/80 border border-border rounded-xl p-4 flex flex-col sm:flex-row gap-4 items-end">
          <div className="relative flex-1 w-full">
            <Search className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${query ? 'text-primary' : 'text-muted-foreground'}`} />
            <input
              type="text"
              placeholder="Search jobs..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 text-foreground rounded-lg bg-background border border-input focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex flex-col lg:flex-row gap-8">

        {/* Jobs */}
        <div className="flex-1 space-y-6">

          {/* Category Pills */}
          <div className="bg-card/80 border border-border rounded-xl p-6">
            <div className="flex flex-wrap sm:flex-nowrap gap-2 mb-6 border-b border-border pb-2 category-pills sm:overflow-x-auto">

              {/* All Jobs */}
              <button
                onClick={() => { setSelectedCategory(''); showTooltip('All Jobs'); }}
                className={`ctbtn ${selectedCategory === '' ? 'selected' : ''}`}
              >
                <div className="ctsign">
                  <Briefcase className="w-5 h-5 stroke-current" />
                </div>
                <div className={`cttext ${activeTooltip === 'All Jobs' ? 'show-mobile' : ''}`}>
                  All Jobs ({jobs.length})
                </div>
              </button>

              {/* Dynamic Categories */}
              {Object.entries(CATEGORY_ICONS).map(([key, IconComp]) => {
                const label = CATEGORY_LABELS[key]
                const count = jobs.filter(j => j.category === label).length

                return (
                  <button
                    key={key}
                    onClick={() => { setSelectedCategory(key); showTooltip(label); }}
                    className={`ctbtn ${selectedCategory === key ? 'selected' : ''}`}
                  >
                    <div className="ctsign"><Icon icon={IconComp} /></div>
                    <div className={`cttext ${activeTooltip === label ? 'show-mobile' : ''}`}>
                      {label} ({count})
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Job Grid */}
            <div className="grid md:grid-cols-2 gap-6">
              {filteredAndSortedJobs.map(job => (
                <div key={job.id} className="transition-all hover:scale-105">
                  <JobCard job={job} />
                </div>
              ))}
            </div>

            {filteredAndSortedJobs.length === 0 && (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-semibold">No jobs found</h3>
                <button onClick={clearFilters} className="mt-4 bg-secondary text-secondary-foreground px-4 py-2 rounded-lg">
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        {sidebar && (
          <div className="w-full lg:w-72 xl:w-64 shrink-0">
            {sidebar}
          </div>
        )}

      </div>
    </div>
  )
}
