import { prisma } from '../../../../lib/prismaClient'
import { getEntityFromToken } from '../../../../lib/auth'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import JobApplicationsClientPage from './JobApplicationsClientPage'

export const dynamic = 'force-dynamic'

export default async function JobApplicationsPage({
  params,
}: {
  params: { jobtitle: string }
}) {
  const token = cookies().get('token')?.value
  const entity = await getEntityFromToken(token)

  // Check if user is logged in and is an approved employer
  if (!entity || entity.type !== 'employer') {
    redirect('/auth/login')
  }

  if (!entity.employer?.approved) {
    redirect('/employer/join?status=pending')
  }

  const jobTitle = decodeURIComponent(params.jobtitle)

  // Find the job by slug (assuming slug is the title for simplicity, or adjust if needed)
  const job = await prisma.job.findFirst({
    where: {
      title: jobTitle,
      employerId: entity.employer.id,
    },
  })

  if (!job) {
    redirect('/employer/applications')
  }

  // Fetch applications for this job
  const applications = await prisma.application.findMany({
    where: {
      jobId: job.id,
      employerId: entity.employer.id,
    },
    include: {
      candidate: {
        select: {
          id: true,
          name: true,
          email: true,
          mobileNumber: true,
        },
      },
      job: {
        select: {
          title: true,
          location: true,
        },
      },
      interview: true,
    },
    orderBy: {
      score: 'desc',
    },
  })

  // Transform applications to match client component types
  const transformedApplications = applications.map(app => ({
    ...app,
    createdAt: app.createdAt.toISOString(),
    interview: app.interview
      ? {
          ...app.interview,
          scheduledFor: app.interview.scheduledFor.toISOString(),
          createdAt: app.interview.createdAt.toISOString(),
          updatedAt: app.interview.updatedAt.toISOString(),
        }
      : null,
  }))

  return (
    <JobApplicationsClientPage
      applications={transformedApplications}
      job={job}
      employer={entity.employer}
    />
  )
}
