import { NextResponse } from 'next/server'
import { prisma } from '../../../../../../lib/prismaClient'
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
    const application = await prisma.application.findFirst({
      where: {
        employerId: authData.employer?.id,
        job: {
          id: decodedJobId,
        },
        OR: [
          {
            candidate: {
              name: {
                equals: decodedCandidateName,
                mode: 'insensitive'
              }
            }
          },
          {
            extractedName: {
              equals: decodedCandidateName,
              mode: 'insensitive'
            }
          }
        ]
      },
      select: {
        id: true,
        status: true,
        resumePath: true,
        extractedName: true,
        extractedEmail: true,
        extractedPhone: true,
        extractedLinkedIn: true,
        extractedSkills: true,
        yearsExperience: true,
        careerLevel: true,
        experienceRelatedToJob: true,
        extractedText: true,
        score: true,
        createdAt: true,
        employerId: true,
        last3Positions: true,
        educationLevel: true,
        totalSkills: true,
        hardSkills: true,
        softSkills: true,
        topKeywords: true,
        textPreview: true,
        job: {
          select: {
            id: true,
            title: true,
            description: true,
            location: true,
            requiredYearsExperience: true,
            requiredEducationLevel: true,
            requiredCareerLevel: true,
          }
        },
        candidate: { select: { name: true, email: true, mobileNumber: true, address: true, lastJobPosition: true, lastJobLocation: true } }
      }
    })

    if (!application) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 })
    }

    return NextResponse.json({ application })
  } catch (error) {
    console.error('Error fetching application:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
