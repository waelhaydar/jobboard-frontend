import { prisma } from '../../lib/prismaClient'
import { getEntityFromToken } from '../../lib/auth'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import EmployerDashboardClient from './EmployerDashboardClient'

export const dynamic = 'force-dynamic'

export default async function EmployerDashboard() {
  const token = cookies().get('token')?.value
  const entity = await getEntityFromToken(token)

  // Check if user is logged in and is an approved employer
  if (!entity || entity.type !== 'employer') {
    redirect('/auth/login')
  }

  if (!entity.employer?.approved) {
    const status = entity.employer?.approvalStatus ?? 'pending'
    redirect(`/employer/join?status=${encodeURIComponent(status)}`)
  }

  // Fetch employer's jobs
  const jobs = await prisma.job.findMany({
    where: { employerId: entity.employer.id },
    select: {
      id: true,
      title: true,
      description: true,
      location: true,
      slug: true,
      status: true,
      createdAt: true,
      isHidden: true,
      hiddenAt: true,
      isArchived: true,
      archivedAt: true,
      _count: { select: { applications: true } },
    },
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
    createdAt: application.createdAt.toISOString(),
    interview: application.interview
      ? {
          ...application.interview,
          scheduledFor: application.interview.scheduledFor.toISOString(),
          createdAt: application.interview.createdAt.toISOString(),
          updatedAt: application.interview.updatedAt.toISOString(),
        }
      : null,
  }))

  const dashboardJobs = jobs.map(({ _count, ...job }) => ({
    ...job,
    applicationsCount: _count.applications,
  }))

  const serializedJobs = dashboardJobs.map((job) => ({
    ...job,
    createdAt: job.createdAt?.toISOString?.() ?? job.createdAt,
    hiddenAt: job.hiddenAt ? job.hiddenAt.toISOString() : null,
    archivedAt: job.archivedAt ? job.archivedAt.toISOString() : null,
  }))

  return (
    <EmployerDashboardClient
      employer={entity.employer}
      jobs={serializedJobs}
      applications={serializedApplications}
    />
  )
}
