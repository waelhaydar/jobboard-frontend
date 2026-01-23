import { candidateStorage, employerStorage, jobStorage, adminStorage, applicationStorage, notificationStorage } from '../../../lib/jsonStorage'
import { getServerAuthContext } from '../../../lib/serverAuth'
import { redirect } from 'next/navigation'
import AdminDatabaseClientPage from './AdminDatabaseClientPage'

export const dynamic = 'force-dynamic'

export default async function AdminDatabasePage() {
  const { entity } = await getServerAuthContext()
  if (!entity || entity.type !== 'admin') {
    redirect('/auth/login')
  }

  const [candidates, employers, jobs, admins, applications, notifications] = await Promise.all([
    candidateStorage.findAll(),
    employerStorage.findAll(),
    jobStorage.findAll(),
    adminStorage.findAll(),
    applicationStorage.findAll(),
    notificationStorage.findAll()
  ])

  // Add employer info to jobs
  const jobsWithEmployers = jobs.map(job => ({
    ...job,
    employer: employers.find(emp => emp.id === job.employerId)
  }))

  // Add candidate and job info to applications
  const applicationsWithDetails = applications.map(app => ({
    ...app,
    candidate: candidates.find(c => c.id === app.candidateId),
    job: jobs.find(j => j.id === app.jobId)
  }))

  return (
    <AdminDatabaseClientPage
      initialCandidates={candidates}
      initialEmployers={employers}
      initialJobs={jobsWithEmployers}
      initialAdmins={admins}
      initialApplications={applicationsWithDetails}
      initialNotifications={notifications}
    />
  )
}