import { NextResponse } from 'next/server'
import { authMiddleware } from '../../../../../lib/authMiddleware'
import { applicationStorage, paymentStorage } from '../../../../../lib/jsonStorage'
import { getHireFee } from '../../../../../lib/utils'
import { AuthResult } from '../../../../../lib/types'

export const dynamic = 'force-dynamic'

function isAuthResult(obj: any): obj is AuthResult {
  return obj && typeof obj === 'object' && 'type' in obj && 'employer' in obj
}

export async function POST(req: Request, { params }: { params: { applicationId: string } }) {
  try {
    const authResult = await authMiddleware(req as any)
    if (authResult instanceof NextResponse) return authResult

    if (!isAuthResult(authResult) || authResult.type !== 'employer' || !authResult.employer) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const applicationId = Number(params.applicationId)
    if (!applicationId || Number.isNaN(applicationId)) {
      return NextResponse.json({ error: 'Invalid application id' }, { status: 400 })
    }

    const employerId = String(authResult.employer.id)
    const application = await applicationStorage.findById(applicationId)

    if (!application || String(application.employerId) !== employerId) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 })
    }

    if (application.status !== 'ACCEPTED' && application.status !== 'HIRED') {
      return NextResponse.json({ error: 'Only shortlisted candidates can be hired.' }, { status: 400 })
    }

    // Update application status to HIRED
    const updatedApplication = { ...application, status: 'HIRED' }
    await applicationStorage.update(applicationId, updatedApplication)

    const amount = getHireFee(application.hiringFrom)
    await paymentStorage.create({
      employerId,
      amount,
      status: 'pending',
      type: 'hire_fee',
      createdAt: new Date().toISOString()
    })

    return NextResponse.json({
      application: { id: application.id, status: 'HIRED' },
      payment: { amount, status: 'pending', type: 'hire_fee' },
      message: 'Application status updated to hired. A hire fee payment record has been created.'
    })
  } catch (error) {
    console.error('Failed to hire candidate', error)
    return NextResponse.json({ error: 'Unable to process hire request' }, { status: 500 })
  }
}
