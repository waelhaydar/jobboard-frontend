import { prisma } from '../../../lib/prismaClient'
import { getEntityFromToken } from '../../../lib/auth'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import EmployerProfileClient from './EmployerProfileClient'

export const dynamic = 'force-dynamic'

export default async function EmployerProfile() {
  const token = cookies().get('token')?.value
  const entity = await getEntityFromToken(token)

  // Check if user is logged in and is an approved employer
  if (!entity || entity.type !== 'employer' || !entity.employer?.approved) {
    redirect('/auth/login')
  }

  // Fetch complete employer data with all fields
  const employer = await prisma.employer.findUnique({
    where: { id: entity.employer.id },
    select: {
      id: true,
      companyName: true,
      email: true,
      approved: true,
      imageUrl: true,
      about: true,
      companyDescription: true,
      website: true,
      phone: true,
      address: true,
      industry: true,
      companySize: true,
      createdAt: true,
      // HR Contact Information
      hrName: true,
      hrEmail: true,
      hrTitle: true,
      hrWhatsPhone: true,
    }
  })

  if (!employer) {
    redirect('/auth/login')
  }

  // Fetch employer's jobs for stats
  const jobs = await prisma.job.findMany({
    where: { employerId: employer.id },
    select: {
      id: true,
      title: true,
      description: true,
      location: true,
      createdAt: true,
      _count: {
        select: { applications: true }
      }
    }
  })

  // Add jobs to employer data
  const employerWithJobs = {
    ...employer,
    jobs: jobs.map(job => ({
      ...job,
      createdAt: job.createdAt.toISOString()
    }))
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <EmployerProfileClient employer={employerWithJobs} />
    </div>
  )
}
