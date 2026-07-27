import { NextRequest, NextResponse } from 'next/server'
import { authMiddleware } from '../../../../lib/authMiddleware'
import { applicationStorage, jobStorage, candidateStorage } from '../../../../lib/jsonStorage'
import { AuthResult } from '../../../../lib/types'

export const dynamic = 'force-dynamic'

function isAuthResult(obj: any): obj is AuthResult {
  return obj && typeof obj === 'object' && 'type' in obj && 'employer' in obj
}

export async function GET(req: NextRequest) {
  try {
    const auth = await authMiddleware(req)
    if (auth instanceof NextResponse) return auth
    if (!isAuthResult(auth) || auth.type !== 'employer' || !auth.employer) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const employerId = String(auth.employer.id)
    const allApplications = await applicationStorage.findAll()
    const allJobs = await jobStorage.findAll()
    const allCandidates = await candidateStorage.findAll()
    
    const employerApplications = (allApplications || [])
      .filter((app: any) => String(app.employerId) === employerId)
      .map((app: any) => {
        const job = (allJobs || []).find((j: any) => j.id === app.jobId)
        const candidate = (allCandidates || []).find((c: any) => String(c.id) === String(app.candidateId))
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
    console.error('Error fetching employer applications:', e)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
