import { jobStorage, applicationStorage } from '../../../lib/jsonStorage'
import { authMiddleware } from '../../../lib/authMiddleware'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import EmployerApplicationsPage from './applications-client'

export const dynamic = 'force-dynamic'

export default async function EmployerApplicationsServer() {
  const token = cookies().get('token')?.value
  if (!token) {
    redirect('/auth/login')
  }

  const authResult = await authMiddleware({ headers: { get: () => `token=${token}` } } as any)
  if ('status' in authResult || authResult.type !== 'employer') {
    redirect('/auth/login')
  }

  const allJobs = await jobStorage.findAll()
  const jobs = allJobs.filter(job => job.employerId === authResult.employer.id)

  const allApplications = await applicationStorage.findAll()
  const applications = allApplications.filter(app => app.employerId === authResult.employer.id)

  const serializedApplications = applications.map((application) => ({
    ...application,
    job: { title: 'Job Title' },
    candidate: { id: '', name: 'Candidate', email: '', mobileNumber: '' },
    interview: null
  }))

  return (
    <EmployerApplicationsPage
      employer={authResult.employer}
      jobs={jobs}
      applications={serializedApplications}
    />
  )
}