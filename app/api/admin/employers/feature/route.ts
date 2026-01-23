import { NextResponse } from 'next/server'
import { employerStorage } from '../../../../../lib/jsonStorage'
import { authMiddleware } from '../../../../../lib/authMiddleware'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  try {
    const authResult = await authMiddleware(req as any)
    if (authResult instanceof NextResponse) return authResult

    if (authResult.type !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json().catch(() => ({}))
    const employerId = Number(body?.employerId)
    const featured = body?.featured

    if (!Number.isFinite(employerId) || typeof featured !== 'boolean') {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    const employer = await employerStorage.findById(employerId)
    if (!employer) {
      return NextResponse.json({ error: 'Employer not found' }, { status: 404 })
    }

    const updatedEmployer = { ...employer, featured }
    await employerStorage.update(employerId, updatedEmployer)

    return NextResponse.json({ 
      employer: {
        id: updatedEmployer.id,
        companyName: updatedEmployer.companyName,
        featured: updatedEmployer.featured,
      }
    })
  } catch (error) {
    console.error('Error updating employer featured status:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
