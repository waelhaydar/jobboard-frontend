import { applicationStorage, jobStorage, candidateStorage } from './jsonStorage'
import { authMiddleware } from './authMiddleware'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export async function getApplicationData(jobtitle: string, candidatename: string) {
  const token = cookies().get('token')?.value
  if (!token) {
    redirect('/auth/login')
  }

  const authResult = await authMiddleware({ headers: { get: () => `token=${token}` } } as any)
  if ('status' in authResult || authResult.type !== 'employer') {
    redirect('/auth/login')
  }

  const decodedJobTitle = decodeURIComponent(jobtitle)
  const decodedCandidateName = decodeURIComponent(candidatename)

  const allApplications = await applicationStorage.findAll()
  const allJobs = await jobStorage.findAll()
  const allCandidates = await candidateStorage.findAll()

  const job = allJobs.find(j => j.title === decodedJobTitle && j.employerId === authResult.employer.id)
  if (!job) return null

  const application = allApplications.find(app => 
    app.jobId === job.id && 
    (app.extractedName === decodedCandidateName || app.candidateId)
  )

  if (!application) return null

  const candidate = allCandidates.find(c => c.id === application.candidateId)

  return {
    ...application,
    job: {
      ...job,
      employer: { id: authResult.employer.id, companyName: authResult.employer.companyName, type: authResult.employer.type }
    },
    candidate: candidate ? {
      id: candidate.id,
      name: candidate.name,
      email: candidate.email,
      mobileNumber: candidate.mobileNumber,
      address: candidate.address,
      lastJobPosition: candidate.lastJobPosition,
      lastJobLocation: candidate.lastJobLocation
    } : null,
    contract: null
  }
}