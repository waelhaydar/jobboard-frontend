import { prisma } from '../../lib/prismaClient'
export const dynamic = 'force-dynamic'
import { getEntityFromToken } from '../../lib/auth'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export default async function Mailbox(){
  const token = cookies().get('token')?.value
  const entity = await getEntityFromToken(token)
  if (!entity || entity.type !== 'admin') {
    redirect('/auth/login')
  }

  const notes = await prisma.notification.findMany({ 
    orderBy: { createdAt: 'desc' }, 
    take: 200,
    include: {
      employer: {
        select: {
          companyName: true,
          email: true
        }
      }
    }
  })

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Admin Mailbox</h1>
          <p className="text-muted-foreground">
            All notifications & emails are stored locally in the database (no external email service).
          </p>
          <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
            <span>Total Notifications: {notes.length}</span>
            <span>•</span>
            <span>Latest: {notes[0] ? new Date(notes[0].createdAt).toLocaleDateString() : 'None'}</span>
          </div>
        </div>

        {/* Notifications List */}
        <div className="bg-card border border-border rounded-xl shadow-sm">
          {notes.length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-muted-foreground text-lg">No notifications found</div>
              <p className="text-sm text-muted-foreground mt-2">Notifications will appear here when created.</p>
            </div>
          ) : (
            <div className="divide-y divide-border max-h-[600px] overflow-y-auto">
              {notes.map((note) => (
                <div key={note.id} className="p-6 hover:bg-muted/50 transition-colors duration-200">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-foreground text-lg">{note.title}</h3>
                    <div className="flex items-center gap-3">
                      {note.employer && (
                        <span className="bg-primary/10 text-primary text-xs px-2 py-1 rounded-full">
                          {note.employer.companyName}
                        </span>
                      )}
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        note.read 
                          ? 'bg-muted text-muted-foreground' 
                          : 'bg-secondary text-secondary-foreground'
                      }`}>
                        {note.read ? 'Read' : 'Unread'}
                      </span>
                    </div>
                  </div>
                  
                  <p className="text-foreground mb-3 leading-relaxed">{note.body}</p>
                  
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-4">
                      <span>ID: {note.id}</span>
                      {note.employerId && (
                        <span>Employer ID: {note.employerId}</span>
                      )}
                      {note.jobId && (
                        <span>Job ID: {note.jobId}</span>
                      )}
                    </div>
                    <time dateTime={note.createdAt.toISOString()}>
                      {new Date(note.createdAt).toLocaleString()}
                    </time>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Stats Footer */}
        {notes.length > 0 && (
          <div className="mt-6 p-4 bg-muted/30 rounded-lg border border-border">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{notes.filter(n => !n.read).length}</div>
                <div className="text-muted-foreground">Unread</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-secondary">{notes.filter(n => n.employerId).length}</div>
                <div className="text-muted-foreground">Employer Notifications</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-accent">{notes.filter(n => n.admin).length}</div>
                <div className="text-muted-foreground">Admin Notifications</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}