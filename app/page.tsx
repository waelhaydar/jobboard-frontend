// app/page.tsx
import type { Metadata } from 'next'
import { getServerAuthContext } from '../lib/serverAuth'
import { jobStorage, employerStorage, candidateStorage, newsStorage } from '../lib/jsonStorage'
import HomeClient from './HomeClient'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  description: 'Discover opportunities from verified employers — local-first, private hiring with modern technology.'
}

export default async function Home() {
  const { entity, isSignedIn } = await getServerAuthContext()
  const isEmployer = entity?.type === 'employer' && entity.employer?.approved

  // Fetch data from JSON storage
  const [allJobs, employers, candidates, newsItems] = await Promise.all([
    jobStorage.findAll(),
    employerStorage.findAll(),
    candidateStorage.findAll(),
    newsStorage.findAll()
  ])

  // Filter active jobs
  const activeJobs = allJobs.filter(job => 
    !job.isHidden && 
    !job.isArchived && 
    job.status?.toUpperCase() === 'ACTIVE'
  )

  // Get recent jobs with employer info
  const jobs = activeJobs
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)
    .map(job => {
      const employer = employers.find(e => e.id === job.employerId)
      return {
        ...job,
        employer: employer ? {
          ...employer,
          imageUrl: employer.imageUrl?.includes('loremflickr.com') 
            ? '/default-company-logo.png' 
            : employer.imageUrl
        } : null
      }
    })

  // Get paid ads
  const now = new Date()
  const paidAds = newsItems
    .filter(item => 
      item.displayPosition === 'PAID_AD' && 
      item.active && 
      (!item.expiresAt || new Date(item.expiresAt) >= now)
    )
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3)
    .map(ad => ({
      id: ad.id,
      title: ad.title,
      content: ad.content,
      imageUrl: ad.imageUrl ?? undefined
    }))

  // Get banner ads
  const bannerAds = newsItems
    .filter(item => 
      item.displayPosition === 'BANNER' && 
      item.active && 
      (!item.expiresAt || new Date(item.expiresAt) >= now)
    )
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3)
    .map(ad => ({
      id: ad.id,
      title: ad.title,
      content: ad.content,
      imageUrl: ad.imageUrl ?? undefined
    }))

  // Get featured employers
  const featuredEmployers = employers
    .filter(employer => employer.featured && employer.approved)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 12)
    .map(employer => ({
      id: employer.id,
      companyName: employer.companyName,
      imageUrl: employer.imageUrl ?? null,
      website: employer.website ?? undefined
    }))

  // Group jobs by category
  const categoryCountMap = new Map()
  activeJobs.forEach(job => {
    if (job.category) {
      categoryCountMap.set(job.category, (categoryCountMap.get(job.category) || 0) + 1)
    }
  })

  const topCategories = Array.from(categoryCountMap.entries())
    .sort(([, countA], [, countB]) => countB - countA)
    .slice(0, 4)

  const jobsByCategory = topCategories.map(([category, count]) => {
    const categoryJobs = activeJobs
      .filter(job => job.category === category)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 3)
      .map(job => {
        const employer = employers.find(e => e.id === job.employerId)
        return {
          ...job,
          employer: employer ? {
            ...employer,
            imageUrl: employer.imageUrl?.includes('loremflickr.com') 
              ? '/default-company-logo.png' 
              : employer.imageUrl
          } : null
        }
      })

    return {
      category,
      count,
      jobs: categoryJobs
    }
  })

  return (
    <HomeClient
      jobs={jobs}
      totalJobs={activeJobs.length}
      totalEmployers={employers.length}
      totalCandidates={candidates.length}
      isEmployer={isEmployer}
      isSignedIn={isSignedIn}
      paidAds={paidAds}
      bannerAds={bannerAds}
      jobsByCategory={jobsByCategory}
      featuredEmployers={featuredEmployers}
    />
  )
}