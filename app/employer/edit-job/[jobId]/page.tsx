import { prisma } from '../../../../lib/prismaClient'
import { notFound } from 'next/navigation'
import JobPostForm from '../../JobPostForm'

interface EditJobPageProps {
  params: { jobId: string }
}

export default async function EditJobPage({ params }: EditJobPageProps) {
  const job = await prisma.job.findUnique({
    where: { id: params.jobId },
  })

  if (!job) {
    notFound()
  }

  return (
    <div className="container-responsive py-8">
      <h1 className="heading-lg mb-6">Edit Job Posting</h1>
      <JobPostForm employerId={job.employerId} job={job} />
    </div>
  )
}
