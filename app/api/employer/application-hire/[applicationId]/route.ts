import { NextResponse } from 'next/server'
import { authMiddleware } from '../../../../../lib/authMiddleware'
import { applicationStorage } from '../../../../../lib/jsonStorage'

export const dynamic = 'force-dynamic'

export async function POST(req: Request, { params }: { params: { applicationId: string } }) {
  const authResult = await authMiddleware(req as any)
  if (authResult instanceof NextResponse) return authResult

  if (!authResult?.employer || authResult.type !== 'employer') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const applicationId = Number(params.applicationId)
  if (!applicationId || Number.isNaN(applicationId)) {
    return NextResponse.json({ error: 'Invalid application id' }, { status: 400 })
  }

  try {
    const application = await applicationStorage.findById(applicationId)

    if (!application || application.employerId !== authResult.employer.id) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 })
    }

    if (application.status !== 'ACCEPTED' && application.status !== 'HIRED') {
      return NextResponse.json({ error: 'Only shortlisted candidates can be hired.' }, { status: 400 })
    }

    // Update application status to HIRED
    const updatedApplication = { ...application, status: 'HIRED' }
    await applicationStorage.update(applicationId, updatedApplication)

    // Since contracts are not implemented in JSON storage, return simplified response
    return NextResponse.json({
      application: { id: application.id, status: 'HIRED' },
      message: 'Application status updated to hired. Contract system not implemented in current storage.'
    })
  } catch (error) {
    console.error('Failed to hire candidate', error)
    return NextResponse.json({ error: 'Unable to process hire request' }, { status: 500 })
  }
}