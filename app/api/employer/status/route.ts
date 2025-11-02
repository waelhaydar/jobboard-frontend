import { NextResponse } from 'next/server'
import { authMiddleware } from '../../../../lib/authMiddleware'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const authResult = await authMiddleware(req as any)
  if (authResult instanceof NextResponse) return authResult

  if (!['employer', 'employer_pending'].includes(authResult.type)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const employer = authResult.employer
  if (!employer) {
    return NextResponse.json({ error: 'Employer not found' }, { status: 404 })
  }

  return NextResponse.json({
    approvalStatus: employer.approvalStatus,
    approved: employer.approved,
    rejectionReason: employer.rejectionReason,
    rejectedAt: employer.rejectedAt,
    companyName: employer.companyName,
  })
}
