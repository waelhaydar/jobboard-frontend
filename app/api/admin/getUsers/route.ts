import { NextResponse } from 'next/server'
import { adminStorage, candidateStorage, employerStorage } from '../../../../lib/jsonStorage'
import { authMiddleware } from '../../../../lib/authMiddleware'
export const dynamic = 'force-dynamic'
export async function GET(req: Request) {
  try {
    const authResult = await authMiddleware(req as any)
    if ('status' in authResult && authResult.status === 401) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    if (authResult.type !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const admins = await adminStorage.findAll()
    const candidates = await candidateStorage.findAll()
    const employers = await employerStorage.findAll()

    const allUsers = [
      ...admins.map(admin => ({ ...admin, role: 'admin' })),
      ...candidates.map(candidate => ({ ...candidate, role: 'candidate' })),
      ...employers.map(employer => ({ ...employer, role: 'employer' }))
    ]

    return NextResponse.json(allUsers)
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}