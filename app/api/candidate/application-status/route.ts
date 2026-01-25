import { NextRequest, NextResponse } from 'next/server'
import { authMiddleware } from '../../../../lib/authMiddleware'
import { applicationStorage } from '../../../../lib/jsonStorage'
export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  try {
    const auth = await authMiddleware(req)
    if (auth instanceof NextResponse) return auth
    if (auth.type !== 'candidate') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const jobId = searchParams.get('jobId')

    if (!jobId) {
      return NextResponse.json({ error: 'Job ID is required' }, { status: 400 })
    }

    const applications = await applicationStorage.findAll()
    const application = applications.find(app => 
      app.candidateId == auth.user.id && app.jobId == jobId // Use == for loose comparison
    )

    if (application) {
      return NextResponse.json({ hasApplied: true, applicationDate: application.createdAt })
    } else {
      return NextResponse.json({ hasApplied: false })
    }
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}