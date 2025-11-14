import { prisma } from '../../lib/prismaClient'
export const dynamic = 'force-dynamic'
import { getEntityFromToken } from '../../lib/auth'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

type MailboxRole = 'admin' | 'employer' | 'candidate'
type MailboxNotification = Awaited<ReturnType<typeof prisma.notification.findMany>>

export default async function Mailbox() {
  const token = cookies().get('token')?.value
  const entity = await getEntityFromToken(token)
  if (!entity) {
    redirect('/auth/login')
  }

  let role: MailboxRole | null = null
  let notes: MailboxNotification = []

  if (entity.type === 'admin') {
    role = 'admin'
    const result = await prisma.notification.findMany({
      orderBy: { createdAt: 'desc' },
      take: 200,
      include: {
        Employer: {
          select: {
            companyName: true,
            email: true,
          },
        },
        Candidate: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    })
    notes = result
  } else if (entity.type === 'employer' || entity.type === 'employer_pending') {
    const employerId = entity.employer?.id
    if (!employerId) {
      redirect('/auth/login')
    }
    role = 'employer'
    const result = await prisma.notification.findMany({
      where: { employerId, admin: false },
      orderBy: { createdAt: 'desc' },
      take: 200,
    })
    notes = result as MailboxNotification
  } else if (entity.type === 'candidate') {
    const candidateId = entity.candidate?.id
    if (!candidateId) {
      redirect('/auth/login')
    }
    role = 'candidate'
    const result = await prisma.notification.findMany({
      where: { candidateId, admin: false },
      orderBy: { createdAt: 'desc' },
      take: 200,
    })
    notes = result as MailboxNotification
  } else {
    redirect('/auth/login')
  }

  const title =
    role === 'admin'
      ? 'Admin Mailbox'
      : role === 'employer'
      ? 'Your Notifications'
      : 'Candidate Notifications'

  const description =
    role === 'admin'
      ? 'All notifications & emails are stored locally in the database (no external email service).'
      : 'All alerts, updates, and reminders tied to your account.'

  const unreadCount = notes.filter((n) => !n.read).length

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">{title}</h1>
          <p className="text-muted-foreground">{description}</p>
          <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-muted-foreground">
            <span>Total Notifications: {notes.length}</span>
            <span>•</span>
            <span>
              Latest: {notes[0] ? new Date(notes[0].createdAt).toLocaleDateString() : 'None'}
            </span>
            <span>•</span>
            <span>Unread: {unreadCount}</span>
          </div>
        </div>

        {/* Notifications List */}
        <div className="bg-card/80 border border-border rounded-xl shadow-sm">
          {notes.length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-muted-foreground text-lg">No notifications found</div>
              <p className="text-sm text-muted-foreground mt-2">
                Notifications will appear here when created.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border max-h-[600px] overflow-y-auto">
              {notes.map((note) => {
                const employerInfo = role === 'admin' ? (note as any).Employer : null
                const candidateInfo = role === 'admin' ? (note as any).Candidate : null
                return (
                <div key={note.id} className="p-6 hover:bg-muted/50 transition-colors duration-200"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-foreground text-lg">{note.title}</h3>
                    <div className="flex items-center gap-3">
                      {role === 'admin' && employerInfo && (
                        <span className="bg-primary/10 text-primary text-xs px-2 py-1 rounded-full">
                          {employerInfo.companyName}
                        </span>
                      )}
                      {role === 'admin' && candidateInfo && (
                        <span className="bg-secondary/10 text-secondary text-xs px-2 py-1 rounded-full">
                          {candidateInfo.name ?? candidateInfo.email}
                        </span>
                      )}
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          note.read
                            ? 'bg-muted text-muted-foreground'
                            : 'bg-secondary text-secondary-foreground'
                        }`}
                      >
                        {note.read ? 'Read' : 'Unread'}
                      </span>
                    </div>
                  </div>

                  <p className="text-foreground mb-3 leading-relaxed">{note.body}</p>

                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-4">
                      <span>ID: {note.id}</span>
                      {role === 'admin' && note.employerId && <span>Employer ID: {note.employerId}</span>}
                      {note.jobId && <span>Job ID: {note.jobId}</span>}
                    </div>
                    <time dateTime={note.createdAt.toISOString()}>
                      {new Date(note.createdAt).toLocaleString()}
                    </time>
                  </div>
                </div>
              )})}
            </div>
          )}
        </div>

        {/* Stats Footer */}
        {notes.length > 0 && role === 'admin' && (
          <div className="mt-6 p-4 bg-muted/30 rounded-lg border border-border">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{unreadCount}</div>
                <div className="text-muted-foreground">Unread</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-secondary">
                  {notes.filter((n) => n.employerId).length}
                </div>
                <div className="text-muted-foreground">Employer Notifications</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-accent">{notes.filter((n) => n.admin).length}</div>
                <div className="text-muted-foreground">Admin Notifications</div>
              </div>
            </div>
          </div>
        )}
        {notes.length > 0 && role !== 'admin' && (
          <div className="mt-6 p-4 bg-muted/30 rounded-lg border border-border text-center">
            <p className="text-sm text-muted-foreground">
              You have {unreadCount} unread notification{unreadCount === 1 ? '' : 's'}.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
