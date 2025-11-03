import { NextResponse, NextRequest } from 'next/server'
import { prisma } from 'lib/prismaClient'
import { authMiddleware } from 'lib/authMiddleware'
import { AuthResult } from 'lib/types'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const authResult = await authMiddleware(req)
  if (authResult instanceof NextResponse) return authResult

  const { type, employer, user } = authResult as AuthResult

  if (type === 'admin') {
    await prisma.notification.updateMany({
      where: { admin: true, read: false },
      data: { read: true }
    })
  } else if (type === 'employer' && employer?.id) {
    await prisma.notification.updateMany({
      where: { employerId: employer.id, admin: false, read: false },
      data: { read: true }
    })
  } else if (type === 'candidate' && user?.id) {
    await prisma.notification.updateMany({
      where: { candidateId: user.id, admin: false, read: false },
      data: { read: true }
    })
  }

  return NextResponse.json({ success: true })
}
