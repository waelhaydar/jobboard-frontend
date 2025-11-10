// app/page.tsx
import { prisma } from '../lib/prismaClient'
import type { Metadata } from 'next'
import { getServerAuthContext } from '../lib/serverAuth'
import { JobCategory, JobStatus } from '@prisma/client'

// Since we can't use theme context in server components, we'll create a client wrapper
import HomeClient from './HomeClient'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  description: 'Discover opportunities from verified employers — local-first, private hiring with modern technology.'
}

export default async function Home() {
  const { entity, isSignedIn } = await getServerAuthContext()
  const isEmployer = entity?.type === 'employer' && entity.employer?.approved

  // Parallel data fetching
  const now = new Date()

  const [jobs, totalJobs, totalEmployers, totalCandidates, paidAds, activeCategories, featuredEmployers] = await Promise.all([
    prisma.job.findMany({
      where: {
        isHidden: false,
        isArchived: false,
      },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { employer: true }
    }),
    prisma.job.count({
      where: {
        isHidden: false,
        isArchived: false,
      },
    }),
    prisma.employer.count(),
    prisma.candidate.count(),
    prisma.newsItem.findMany({
      where: {
        displayPosition: 'PAID_AD',
        active: true,
        OR: [
          { expiresAt: null },
          { expiresAt: { gte: now } }
        ]
      },
      orderBy: { createdAt: 'desc' },
      take: 3
    }),
    prisma.job.findMany({
      where: { status: JobStatus.ACTIVE, isHidden: false, isArchived: false },
      select: { category: true },
    }),
    prisma.employer.findMany({
      where: {
        featured: true,
        approved: true,
      },
      select: {
        id: true,
        companyName: true,
        imageUrl: true,
        website: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 12,
    }),
  ])

 

  const normalizeJob = (job: (typeof jobs)[number]) => ({
    ...job,
    employer: job.employer
      ? {
          ...job.employer,
          imageUrl: job.employer.imageUrl?.includes('loremflickr.com')
            ? '/default-company-logo.png'
            : job.employer.imageUrl,
        }
      : null,
  })

  const cleanedJobs = jobs.map((job) => normalizeJob(job))

  const preparedPaidAds = paidAds.map((ad) => ({
    id: ad.id,
    title: ad.title,
    content: ad.content,
    imageUrl: ad.imageUrl ?? undefined,
  }))

  const showcaseEmployers = featuredEmployers.map((employer) => ({
    id: employer.id,
    companyName: employer.companyName,
    imageUrl: employer.imageUrl ?? null,
    website: employer.website ?? undefined,
  }))

  const categoryCountMap = new Map<JobCategory, number>()
  for (const item of activeCategories) {
    const key = item.category
    if (!key) continue
    categoryCountMap.set(key, (categoryCountMap.get(key) ?? 0) + 1)
  }

  const topCategories = Array.from(categoryCountMap.entries())
    .sort(([, countA], [, countB]) => countB - countA)
    .slice(0, 4)

  const jobsByCategory = await Promise.all(
    topCategories.map(async ([category, count]) => {
      const categoryJobs = await prisma.job.findMany({
        where: { category, status: JobStatus.ACTIVE, isHidden: false, isArchived: false },
        orderBy: { createdAt: 'desc' },
        take: 3,
        include: { employer: true },
      })

      return {
        category,
        count,
        jobs: categoryJobs.map((job) => normalizeJob(job)),
      }
    }),
  )

  return (
    <HomeClient
      jobs={cleanedJobs}
      totalJobs={totalJobs}
      totalEmployers={totalEmployers}
      totalCandidates={totalCandidates}
      isEmployer={isEmployer}
      isSignedIn={isSignedIn}
      paidAds={preparedPaidAds}
      jobsByCategory={jobsByCategory}
      featuredEmployers={showcaseEmployers}
    />
  )
}
