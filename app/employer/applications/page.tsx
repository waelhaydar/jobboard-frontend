import { prisma } from '../../../lib/prismaClient'
import { getEntityFromToken } from '../../../lib/auth'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import EmployerApplicationsPage from './applications-client'

export const dynamic = 'force-dynamic'

export default async function EmployerApplicationsServer() {
  const token = cookies().get('token')?.value
  const entity = await getEntityFromToken(token)

  // Check if user is logged in and is an approved employer
  if (!entity || entity.type !== 'employer') {
    redirect('/auth/login')
  }

  if (!entity.employer?.approved) {
    redirect('/employer/join?status=pending')
  }

  // Fetch employer's jobs
  const jobs = await prisma.job.findMany({
    where: {
      employerId: entity.employer.id,
      isHidden: false,
      isArchived: false,
    },
    select: {
      id: true,
      title: true,
      description: true,
      location: true,
      slug: true,
    },
    orderBy: { createdAt: 'desc' },
  })

  // Fetch employer's applications
  const applications = await prisma.application.findMany({
    where: { employerId: entity.employer.id },
    include: {
      job: { select: { title: true } },
      candidate: { select: { id: true, name: true, email: true, mobileNumber: true } },
      interview: true,
    },
  })

  const serializedApplications = applications.map((application) => ({
    ...application,
    interview: application.interview
      ? {
          ...application.interview,
          scheduledFor: application.interview.scheduledFor.toISOString(),
          createdAt: application.interview.createdAt.toISOString(),
          updatedAt: application.interview.updatedAt.toISOString(),
        }
      : null,
  }))

  return (
    <EmployerApplicationsPage
      employer={entity.employer}
      jobs={jobs}
      applications={serializedApplications}
    />
  )
}
