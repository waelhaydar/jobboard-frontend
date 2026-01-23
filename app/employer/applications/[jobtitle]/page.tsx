import { jobStorage, applicationStorage } from '../../../../lib/jsonStorage'
import { authMiddleware } from '../../../../lib/authMiddleware'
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
  if (!token) {
    redirect('/auth/login')
  }

  const authResult = await authMiddleware({ headers: { get: () => `token=${token}` } } as any)
  if ('status' in authResult || authResult.type !== 'employer') {
    redirect('/auth/login')
  }

  const jobTitle = decodeURIComponent(params.jobtitle)
  const jobs = await jobStorage.findAll()
  const job = jobs.find(j => j.title === jobTitle && j.employerId === authResult.employer.id)

  if (!job) {
    redirect('/employer')
  }

  const applications = await applicationStorage.findAll()
  const jobApplications = applications.filter(app => app.jobId === job.id)

  const transformedApplications = jobApplications.map(app => ({
    ...app,
    candidate: { id: '', name: 'Candidate', email: '', mobileNumber: '' },
    job: { title: job.title, location: job.location },
    interview: null
  }))

  return (
    <JobApplicationsClientPage
      applications={transformedApplications}
      job={job}
      employer={authResult.employer}
    />
  )
}
