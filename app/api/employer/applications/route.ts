import { NextRequest, NextResponse } from 'next/server'
import { authMiddleware } from '../../../../lib/authMiddleware'
import { applicationStorage, jobStorage, candidateStorage } from '../../../../lib/jsonStorage'
export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  try {
    const auth = await authMiddleware(req)
    if (auth instanceof NextResponse) return auth
    if (auth.type !== 'employer') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const allApplications = await applicationStorage.findAll()
    const allJobs = await jobStorage.findAll()
    const allCandidates = await candidateStorage.findAll()
    
    const employerApplications = allApplications
      .filter(app => app.employerId === auth.employer?.id)
      .map(app => {
        const job = allJobs.find(j => j.id === app.jobId)
        const candidate = allCandidates.find(c => c.id === app.candidateId)
        return {
          ...app,
          job: job ? { title: job.title } : null,
          candidate: candidate ? {
            id: candidate.id,
            name: candidate.name,
            email: candidate.email,
            mobileNumber: candidate.mobileNumber
          } : null
        }
      })

    return NextResponse.json({ applications: employerApplications })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}