import { NextResponse } from 'next/server'
import { applicationStorage, jobStorage, candidateStorage } from '../../../../../../lib/jsonStorage'
import { authMiddleware } from '../../../../../../lib/authMiddleware'
export const dynamic = 'force-dynamic'

export async function GET(req: Request, { params }: { params: { jobId: string; candidatename: string } }) {
  try {
    const authResult = await authMiddleware(req as any)
    if (authResult instanceof NextResponse) return authResult
    const authData = authResult
    if (authData.type !== 'employer') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { jobId, candidatename } = params

    // Decode URL-encoded parameters
    const decodedJobId = decodeURIComponent(jobId)
    const decodedCandidateName = decodeURIComponent(candidatename)

    // Find the application by matching job ID and candidate name
    const allApplications = await applicationStorage.findAll()
    const allJobs = await jobStorage.findAll()
    const allCandidates = await candidateStorage.findAll()
    
    const application = allApplications.find(app => {
      if (app.employerId !== authData.employer?.id) return false
      if (app.jobId !== decodedJobId) return false
      
      const candidate = allCandidates.find(c => c.id === app.candidateId)
      return candidate?.name === decodedCandidateName || app.extractedName === decodedCandidateName
    })

    if (!application) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 })
    }

    // Get related job and candidate data
    const job = allJobs.find(j => j.id === application.jobId)
    const candidate = allCandidates.find(c => c.id === application.candidateId)

    const enrichedApplication = {
      ...application,
      job: job ? {
        id: job.id,
        title: job.title,
        description: job.description,
        location: job.location,
        requiredYearsExperience: job.requiredYearsExperience,
        requiredEducationLevel: job.requiredEducationLevel,
        requiredCareerLevel: job.requiredCareerLevel,
      } : null,
      candidate: candidate ? {
        name: candidate.name,
        email: candidate.email,
        mobileNumber: candidate.mobileNumber,
        address: candidate.address,
        lastJobPosition: candidate.lastJobPosition,
        lastJobLocation: candidate.lastJobLocation
      } : null
    }

    return NextResponse.json({ application: enrichedApplication })
  } catch (error) {
    console.error('Error fetching application:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
