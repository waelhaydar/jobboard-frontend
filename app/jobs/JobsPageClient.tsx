// app/jobs/JobsPageClient.tsx
'use client'

import { useMemo, useState } from 'react'
import { Briefcase, Users, TrendingUp, Shield, UtensilsCrossed, Shirt, Car, ChefHat, Hotel, Monitor, Hammer, GraduationCap, ArrowRight } from 'lucide-react'
import JobSearch from '../../components/JobSearch'
import Sidebar from '../../components/Sidebar'
import Link from 'next/link'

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

const CATEGORY_ICONS: Record<string, string> = {
  FOOD_RETAIL: 'UtensilsCrossed',
  FASHION_RETAIL: 'Shirt',
  AUTOMOTIVE_RETAIL: 'Car',
  RESTAURANTS: 'ChefHat',
  HOTELS: 'Hotel',
  ELECTRONICS: 'Monitor',
  HOME_DIY: 'Hammer',
  SCHOOLS: 'GraduationCap',
}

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
  applicationsCount?: number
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

interface CategoryData {
  category: string
  label: string
  icon: string
  jobs: Job[]
  totalCount: number
}

interface JobsPageClientProps {
  jobs?: Job[]
  jobsByCategory?: CategoryData[]
  stats?: Stat[]
}

export default function JobsPageClient({ jobs = [], jobsByCategory = [], stats = [] }: JobsPageClientProps) {
  const safeJobs = useMemo(() => {
    if (!Array.isArray(jobs)) return []
    return jobs.map(job => ({
      id: job.id || '',
      slug: job.slug || '',
      title: job.title || 'Untitled Position',
      description: job.description || 'No description available',
      location: job.location || 'Location not specified',
      jobType: job.jobType || 'Not specified',
      experience: job.experience || 'Not specified',
      category: job.category || 'Not specified',
      basicMonthlySalaryUSD: job.basicMonthlySalaryUSD ?? 0,
      createdAt: job.createdAt || new Date().toISOString(),
      applicationsCount: job.applicationsCount ?? 0,
      employer: {
        id: job.employer?.id || '',
        companyName: job.employer?.companyName || job.employer?.name || 'Unknown Company',
        name: job.employer?.name || job.employer?.companyName || 'Unknown Company',
        imageUrl: job.employer?.imageUrl || null,
        companyDescription: job.employer?.companyDescription,
        approved: job.employer?.approved
      },
    }))
  }, [jobs])

  const safeStats = Array.isArray(stats) ? stats : []

  const getIconComponent = (iconName: string) => {
    const iconProps = { className: "w-5 h-5" }
    switch (iconName) {
      case 'Briefcase': return <Briefcase {...iconProps} />
      case 'Users': return <Users {...iconProps} />
      case 'TrendingUp': return <TrendingUp {...iconProps} />
      case 'Shield': return <Shield {...iconProps} />
      case 'UtensilsCrossed': return <UtensilsCrossed {...iconProps} />
      case 'Shirt': return <Shirt {...iconProps} />
      case 'Car': return <Car {...iconProps} />
      case 'ChefHat': return <ChefHat {...iconProps} />
      case 'Hotel': return <Hotel {...iconProps} />
      case 'Monitor': return <Monitor {...iconProps} />
      case 'Hammer': return <Hammer {...iconProps} />
      case 'GraduationCap': return <GraduationCap {...iconProps} />
      default: return <Briefcase {...iconProps} />
    }
  }

  const [activeTab, setActiveTab] = useState(0)
  const [loadedJobs, setLoadedJobs] = useState<Record<string, Job[]>>({})

  const currentCategory = jobsByCategory[activeTab]
  const displayedJobs = loadedJobs[currentCategory?.category] || currentCategory?.jobs || []

  const loadMoreJobs = async (category: string) => {
    // This would be implemented with an API call to load more jobs
    // For now, we'll just show all jobs from the category
    if (currentCategory) {
      setLoadedJobs(prev => ({
        ...prev,
        [category]: currentCategory.jobs
      }))
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header Section */}
      <div className="relative py-16 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-top opacity-100"
          style={{ backgroundImage: "url('/cat-bg.jpeg')" }}
          aria-hidden="true"
        />
        <div className="absolute inset-0 " aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4">
            <h1 className="text-4xl md:text-5xl uncialantiquaregular font-bold text-foreground">
              Find Your Next <span className="txtgrdnt">Opportunity</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Discover {safeJobs.length}+ opportunities on RiseBoard?,? from PhoenixVerified?,? employers
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {safeStats.length > 0 && (
          <div className="-mt-8 mb-12">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {safeStats.map((stat, index) => (
                <div key={index} className="bg-card/80 border border-border rounded-2xl p-6 text-center shadow-sm">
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

        <JobSearch jobs={safeJobs} sidebar={<Sidebar widthClasses="w-full lg:w-72 xl:w-64" />} />
      </div>
    </div>
  )
}

