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

  if (type === 'admin') {
    const notes = await prisma.notification.findMany({
      where: { admin: true, read: false },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { Job: true }
    })
    return NextResponse.json({ notifications: formatNotifications(notes) })
  }

  if (type === 'employer' && employer?.id) {
    const notes = await prisma.notification.findMany({
      where: { employerId: employer.id, read: false },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { Job: true }
    })
    return NextResponse.json({ notifications: formatNotifications(notes) })
  }

  if (type === 'candidate' && user?.id) {
    const notes = await prisma.notification.findMany({
      where: { candidateId: user.id, read: false },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { Job: true }
    })
    return NextResponse.json({ notifications: formatNotifications(notes) })
  }

  return NextResponse.json({ notifications: [] })
}
