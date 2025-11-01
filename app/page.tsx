// app/page.tsx
import { prisma } from '../lib/prismaClient'
import type { Metadata } from 'next'
import { getEntityFromToken } from '../lib/auth'
import { cookies } from 'next/headers'

// Since we can't use theme context in server components, we'll create a client wrapper
import HomeClient from './HomeClient'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  description: 'Discover opportunities from verified employers — local-first, private hiring with modern technology.'
}

export default async function Home() {
  const token = cookies().get('token')?.value
  const entity = await getEntityFromToken(token)
  const isEmployer = entity && entity.type === 'employer' && entity.employer?.approved
  const isSignedIn = !!entity

  // Parallel data fetching
  const now = new Date()

  const [jobs, totalJobs, totalEmployers, totalCandidates, paidAds] = await Promise.all([
    prisma.job.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { employer: true }
    }),
    prisma.job.count(),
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
    })
  ])

  const cleanedJobs = jobs.map(job => ({
    ...job,
    employer: job.employer ? {
      ...job.employer,
      imageUrl: job.employer.imageUrl?.includes('loremflickr.com') ? '/default-company-logo.png' : job.employer.imageUrl
    } : null
  }))

  const preparedPaidAds = paidAds.map((ad) => ({
    id: ad.id,
    title: ad.title,
    content: ad.content,
    imageUrl: ad.imageUrl ?? undefined,
  }))

  return (
    <HomeClient
      jobs={cleanedJobs}
      totalJobs={totalJobs}
      totalEmployers={totalEmployers}
      totalCandidates={totalCandidates}
      isEmployer={isEmployer}
      isSignedIn={isSignedIn}
      paidAds={preparedPaidAds}
    />
  )
}
