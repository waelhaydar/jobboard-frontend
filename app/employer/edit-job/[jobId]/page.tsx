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
    include: {
      contracts: {
        select: {
          id: true,
          status: true,
          createdAt: true,
        },
      },
    },
  })

  if (!job || job.employerId !== entity.employer.id) {
    notFound()
  }

  const hasActiveContract = job.contracts && job.contracts.length > 0
  const mostRecentContract = hasActiveContract
    ? job.contracts.reduce((latest, current) =>
        new Date(current.createdAt) > new Date(latest.createdAt) ? current : latest,
      job.contracts[0])
    : null

  return (
    <div className="space-y-8">
      <EmployerPageHero
        breadcrumbs={[
          { label: 'Dashboard', href: '/employer' },
          { label: 'Jobs', href: '/employer' },
          { label: 'Edit Job' },
        ]}
        title={hasActiveContract ? 'Editing Locked' : 'Edit Job Posting'}
        subtitle={
          hasActiveContract
            ? 'This job has an active hiring agreement. Editing is disabled to keep the agreement consistent.'
            : `Update details for ${job.title}`
        }
      />

      {hasActiveContract ? (
        <div className="rounded-2xl border border-border/70 bg-muted/40 p-6">
          <p className="text-sm text-muted-foreground">
            A digital agreement was issued for this role. To keep the signed terms accurate, job details can no longer be changed.
          </p>
          {mostRecentContract && (
            <a
              href={`/contracts/${mostRecentContract.id}`}
              className="mt-4 inline-flex items-center text-sm font-medium text-primary hover:text-primary/80"
            >
              View agreement #{mostRecentContract.id}
            </a>
          )}
        </div>
      ) : (
        <JobPostForm
          employerId={job.employerId}
          job={job}
          employerType={entity.employer.type}
          phoenixFlames={employer.phoenixFlames}
        />
      )}
    </div>
  )
}
