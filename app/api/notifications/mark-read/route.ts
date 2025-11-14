import { NextResponse, NextRequest } from 'next/server'
import { prisma } from 'lib/prismaClient'
import { authMiddleware } from 'lib/authMiddleware'
import { AuthResult } from 'lib/types'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const authResult = await authMiddleware(req)
  if (authResult instanceof NextResponse) return authResult

  let body: any = null
  try {
    body = await req.json()
  } catch {
    body = null
  }

  const notificationId =
    typeof body?.notificationId === 'number' ? Number(body.notificationId) : undefined

  const { type, employer, user } = authResult as AuthResult

  if (notificationId) {
    const where: Record<string, unknown> = { id: notificationId }
    if (type === 'admin') {
      where.admin = true
    } else if (type === 'employer' && employer?.id) {
      where.employerId = employer.id
      where.admin = false
    } else if (type === 'candidate' && user?.id) {
      where.candidateId = user.id
      where.admin = false
    } else {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await prisma.notification.updateMany({
      where: { ...where, read: false },
      data: { read: true },
    })

    return NextResponse.json({ success: true })
  }

  if (type === 'admin') {
    await prisma.notification.updateMany({
      where: { admin: true, read: false },
      data: { read: true },
    })
  } else if (type === 'employer' && employer?.id) {
    await prisma.notification.updateMany({
      where: { employerId: employer.id, admin: false, read: false },
      data: { read: true },
    })
  } else if (type === 'candidate' && user?.id) {
    await prisma.notification.updateMany({
      where: { candidateId: user.id, admin: false, read: false },
      data: { read: true },
    })
  }

  return NextResponse.json({ success: true })
}
