import { prisma } from '../../../../lib/prismaClient'
import { getEntityFromToken } from '../../../../lib/auth'
import { cookies } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import JobPostForm from '../../JobPostForm'
import EmployerPageHero from '../../../../components/EmployerPageHero'

interface EditJobPageProps {
  params: { jobId: string }
}

export default async function EditJobPage({ params }: EditJobPageProps) {
  const token = cookies().get('token')?.value
  const entity = await getEntityFromToken(token)

  if (!entity || entity.type !== 'employer') {
    redirect('/auth/login')
  }

  if (!entity.employer?.approved) {
    redirect('/employer/join?status=pending')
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

  const job = await prisma.job.findUnique({
    where: { id: params.jobId },
  })

  if (!job || job.employerId !== entity.employer.id) {
    notFound()
  }

  return (
    <div className="space-y-8">
      <EmployerPageHero
        breadcrumbs={[
          { label: 'Dashboard', href: '/employer' },
          { label: 'Jobs', href: '/employer' },
          { label: 'Edit Job' },
        ]}
        title="Edit Job Posting"
        subtitle={`Update details for ${job.title}`}
      />

      <JobPostForm employerId={job.employerId} job={job} employerType={entity.employer.type} phoenixFlames={employer.phoenixFlames} />
    </div>
  )
}
