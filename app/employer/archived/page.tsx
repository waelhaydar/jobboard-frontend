import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { ApplicationStatus } from '@prisma/client'
import { getEntityFromToken } from '../../../lib/auth'
import { prisma } from '../../../lib/prismaClient'
import ArchivedJobsClient from './archived-jobs-client'

export const dynamic = 'force-dynamic'

export default async function ArchivedJobsPage() {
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
      isArchived: true,
    },
    orderBy: { archivedAt: 'desc' },
    select: {
      id: true,
      title: true,
      description: true,
      location: true,
      slug: true,
      status: true,
      vacancies: true,
      isHidden: true,
      isArchived: true,
      archivedAt: true,
      hiddenAt: true,
      _count: { select: { applications: true } },
      applications: {
        where: { status: ApplicationStatus.HIRED },
        select: {
          id: true,
          extractedName: true,
          candidate: { select: { name: true } },
          contract: { select: { id: true } },
        },
      },
    },
  })

  const serializedJobs = jobs.map((job) => ({
    id: job.id,
    title: job.title,
    description: job.description,
    location: job.location,
    slug: job.slug,
    status: job.status,
    vacancies: job.vacancies,
    isHidden: job.isHidden,
    isArchived: job.isArchived,
    archivedAt: job.archivedAt ? job.archivedAt.toISOString() : null,
    hiddenAt: job.hiddenAt ? job.hiddenAt.toISOString() : null,
    applicationsCount: job._count.applications,
    hires: job.applications.map((application) => {
      const lookupValue = application.candidate?.name ?? application.extractedName ?? ''
      return {
        applicationId: application.id,
        candidateName: lookupValue || 'Unnamed candidate',
        candidateLookup: lookupValue,
        contractId: application.contract?.id ?? null,
      }
    }),
  }))

  return <ArchivedJobsClient jobs={serializedJobs} />
}
