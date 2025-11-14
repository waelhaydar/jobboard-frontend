import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { getEntityFromToken } from '../../../lib/auth'
import { prisma } from '../../../lib/prismaClient'
import HiddenJobsClient from './hidden-jobs-client'

export const dynamic = 'force-dynamic'

export default async function HiddenJobsPage() {
  const token = cookies().get('token')?.value
  const entity = await getEntityFromToken(token)

  if (!entity || entity.type !== 'employer' || !entity.employer) {
    redirect('/auth/login')
  }

  if (!entity.employer.approved) {
    redirect('/employer/profile?complete=true')
  }

  const jobs = await prisma.job.findMany({
    where: {
      employerId: entity.employer.id,
      isHidden: true,
      isArchived: false,
    },
    orderBy: { hiddenAt: 'desc' },
    select: {
      id: true,
      title: true,
      description: true,
      location: true,
      slug: true,
      status: true,
      isHidden: true,
      isArchived: true,
      hiddenAt: true,
      archivedAt: true,
      _count: { select: { applications: true } },
    },
  })

  const serializedJobs = jobs.map((job) => ({
    id: job.id,
    title: job.title,
    description: job.description,
    location: job.location,
    slug: job.slug,
    status: job.status,
    isHidden: job.isHidden,
    isArchived: job.isArchived,
    hiddenAt: job.hiddenAt ? job.hiddenAt.toISOString() : null,
    archivedAt: job.archivedAt ? job.archivedAt.toISOString() : null,
    applicationsCount: job._count.applications,
  }))

  return <HiddenJobsClient jobs={serializedJobs} />
}
