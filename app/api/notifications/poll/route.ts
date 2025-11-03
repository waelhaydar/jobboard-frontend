import { NextResponse, NextRequest } from 'next/server'
import { prisma } from 'lib/prismaClient'
import { authMiddleware } from 'lib/authMiddleware'
import { AuthResult, NotificationWithJob, NotificationWithJobPayload } from 'lib/types'

export const dynamic = 'force-dynamic'

function formatNotifications(notes: NotificationWithJobPayload[]): NotificationWithJob[] {
  return notes.map(note => ({
    ...note,
    body: note.Job ? `Job: ${note.Job.title} - ${note.body}` : note.body
  }))
}

export async function GET(req: NextRequest) {
  const authResult = await authMiddleware(req)
  if (authResult instanceof NextResponse) {
    return authResult
  }

  const { type, employer, user } = authResult as AuthResult

  const MAX_VISIBLE = 5
  if (type === 'admin') {
    const [notes, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where: { admin: true },
        orderBy: { createdAt: 'desc' },
        take: MAX_VISIBLE,
        include: { Job: true }
      }),
      prisma.notification.count({ where: { admin: true, read: false } })
    ])
    return NextResponse.json({ notifications: formatNotifications(notes), unreadCount })
  }

  if ((type === 'employer' || type === 'employer_pending') && employer?.id) {
    const baseWhere = { employerId: employer.id, admin: false }
    const [notes, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where: baseWhere,
        orderBy: { createdAt: 'desc' },
        take: MAX_VISIBLE,
        include: { Job: true }
      }),
      prisma.notification.count({ where: { ...baseWhere, read: false } })
    ])
    return NextResponse.json({ notifications: formatNotifications(notes), unreadCount })
  }

  if (type === 'candidate' && user?.id) {
    const baseWhere = { candidateId: user.id, admin: false }
    const [notes, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where: baseWhere,
        orderBy: { createdAt: 'desc' },
        take: MAX_VISIBLE,
        include: { Job: true }
      }),
      prisma.notification.count({ where: { ...baseWhere, read: false } })
    ])
    return NextResponse.json({ notifications: formatNotifications(notes), unreadCount })
  }

  return NextResponse.json({ notifications: [], unreadCount: 0 })
}
