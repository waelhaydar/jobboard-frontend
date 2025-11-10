import { prisma } from '../../../lib/prismaClient'
import { getEntityFromToken } from '../../../lib/auth'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import EmployerProfileClient from './EmployerProfileClient'

export const dynamic = 'force-dynamic'

export default async function EmployerProfile() {
  const token = cookies().get('token')?.value
  const entity = await getEntityFromToken(token)

  if (!entity || (entity.type !== 'employer' && entity.type !== 'employer_pending')) {
    redirect('/auth/login')
  }

  const employerRecord = (entity as any)?.employer
  if (!employerRecord) {
    redirect('/auth/login')
  }

  const employer = await prisma.employer.findUnique({
    where: { id: employerRecord.id },
    select: {
      id: true,
      companyName: true,
      email: true,
      approved: true,
      type: true,
      approvalStatus: true,
      rejectionReason: true,
      rejectedAt: true,
      imageUrl: true,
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
      phoenixFlames: true,
    }
  })

  if (!employer) {
    redirect('/auth/login')
  }

  // Fetch employer's jobs for stats
  const jobs = await prisma.job.findMany({
    where: { employerId: employer.id, isHidden: false, isArchived: false },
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
    rejectedAt: employer.rejectedAt ? employer.rejectedAt.toISOString() : null,
    jobs: jobs.map(job => ({
      ...job,
      createdAt: job.createdAt.toISOString()
    }))
  }

  const requiredFields: Array<keyof typeof employer> = [
    'companyDescription',
    'website',
    'phone',
    'address',
    'industry',
    'companySize',
    'hrName',
    'hrEmail',
    'hrTitle',
    'hrWhatsPhone',
  ]

  const needsCompletion = requiredFields.some((field) => {
    const value = employer[field]
    return !value || (typeof value === 'string' && value.trim().length === 0)
  })

  const awaitingApproval = employer.approvalStatus !== 'approved'

  console.log('Employer Approval Status:', employer.approvalStatus, 'Approved:', employer.approved)

  return (
    <div className="container mx-auto px-4 py-8">
      <EmployerProfileClient
        employer={employerWithJobs}
        needsCompletion={needsCompletion}
        awaitingApproval={awaitingApproval}
        approvalStatus={employer.approvalStatus}
        rejectionReason={employer.rejectionReason}
        rejectedAt={employer.rejectedAt ? employer.rejectedAt.toISOString() : null}
        phoenixFlames={employer.phoenixFlames}
      />
    </div>
  )
}
