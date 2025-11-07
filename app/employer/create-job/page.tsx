import { prisma } from '../../../lib/prismaClient'
import { getEntityFromToken } from '../../../lib/auth'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import JobPostForm from '../JobPostForm'
import EmployerPageHero from '../../../components/EmployerPageHero'

export const dynamic = 'force-dynamic'

export default async function CreateJobPage() {
  try {
    const token = cookies().get('token')?.value
    if (!token) {
      redirect('/auth/login')
    }

    const entity = await getEntityFromToken(token)
    if (!entity || entity.type !== 'employer' || !entity.employer) {
      redirect('/auth/login')
    }

    const employer = await prisma.employer.findUnique({
      where: { id: entity.employer.id },
      select: {
        id: true,
        type: true,
        approved: true,
        phoenixFlames: true,
      },
    })

    if (!employer) {
      console.error('Employer not found in database')
      redirect('/auth/login')
    }

    if (!employer.approved) {
      redirect('/employer/join?status=pending')
    }

    return (
      <div className="space-y-8">
        <EmployerPageHero
          breadcrumbs={[
            { label: 'Dashboard', href: '/employer' },
            { label: 'Create Job' },
          ]}
          title="Create New Job Post"
          subtitle="Fill out the form below to publish a new opportunity for candidates."
        />

        <JobPostForm employerId={employer.id} employerType={employer.type} phoenixFlames={employer.phoenixFlames} />
      </div>
    )
  } catch (error) {
    console.error('Error loading create job page:', error)
    redirect('/auth/login')
  }
}
