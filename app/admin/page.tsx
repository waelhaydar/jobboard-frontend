export const dynamic = 'force-dynamic'

import { formatDistanceToNow } from 'date-fns'
import AccessDenied from '../../components/AccessDenied'
import AdminSidebar from '../../components/AdminSidebar'
import PendingEmployersTable from '../../components/admin/PendingEmployersTable'
import { prisma } from '../../lib/prismaClient'
import { getServerAuthContext } from '../../lib/serverAuth'

export default async function AdminPage() {
  const { entity } = await getServerAuthContext()
  if (!entity || entity.type !== 'admin') {
    return <AccessDenied requiredRole="admin" />
  }

  const now = new Date()
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

  const [
    pendingEmployers,
    totalCandidates,
    totalEmployers,
    totalJobs,
    newCandidatesLastSeven,
    newCandidatesLastThirty,
    newJobsLastSeven,
    pendingApplications,
    pendingApplicationsCount,
    unreadAdminNotifications,
  ] = await Promise.all([
    prisma.employer.findMany({
      where: { approved: false, approvalStatus: 'pending' },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        companyName: true,
        email: true,
        createdAt: true,
        industry: true,
        companySize: true,
        hrName: true,
        hrEmail: true,
        hrWhatsPhone: true,
        approvalStatus: true,
        rejectionReason: true,
      },
    }),
    prisma.candidate.count(),
    prisma.employer.count(),
    prisma.job.count(),
    prisma.candidate.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
    prisma.candidate.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
    prisma.job.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
    prisma.application.findMany({
      where: { status: 'PENDING' },
      orderBy: { createdAt: 'desc' },
      take: 6,
      select: {
        id: true,
        createdAt: true,
        candidate: { select: { name: true, email: true } },
        job: { select: { title: true } },
      },
    }),
    prisma.application.count({ where: { status: 'PENDING' } }),
    prisma.notification.count({ where: { admin: true, read: false } }),
  ])

  const pendingEmployerRows = pendingEmployers.map((employer) => ({
    ...employer,
    createdAt: employer.createdAt.toISOString(),
  }))

  const overviewCards = [
    {
      label: 'Total Candidates',
      value: totalCandidates,
      trend: `+${newCandidatesLastSeven} in the last 7 days`,
    },
    {
      label: 'Total Employers',
      value: totalEmployers,
      trend: `${pendingEmployers.length} awaiting approval`,
    },
    {
      label: 'Total Job Posts',
      value: totalJobs,
      trend: `+${newJobsLastSeven} in the last 7 days`,
    },
    {
      label: 'Pending Applications',
      value: pendingApplicationsCount,
      trend: unreadAdminNotifications
        ? `${unreadAdminNotifications} unread admin notifications`
        : 'All notifications read',
    },
  ]

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40 lg:flex-row">
      <AdminSidebar currentPath="/admin" />

      <main className="w-full flex-1 px-4 py-6 md:px-6 lg:px-8">
        <div className="flex flex-col gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Platform health at a glance. Data refreshed {now.toLocaleString()}.
            </p>
          </div>

          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {overviewCards.map((card) => (
              <div key={card.label} className="bg-card/80 p-6 rounded-xl shadow-sm border border-border">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{card.label}</h3>
                <p className="text-4xl font-bold text-foreground mt-3">{card.value.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground mt-2">{card.trend}</p>
              </div>
            ))}
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-card/80 rounded-xl border border-border p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-foreground mb-4">Talent momentum</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-lg bg-muted border border-border p-4">
                  <p className="text-xs uppercase text-muted-foreground">Candidates</p>
                  <p className="text-2xl font-semibold text-foreground mt-2">{newCandidatesLastSeven}</p>
                  <p className="text-xs text-muted-foreground mt-1">Joined in the last 7 days</p>
                  <p className="text-xs text-muted-foreground/80 mt-2">
                    {newCandidatesLastThirty} joined since {thirtyDaysAgo.toLocaleDateString()}
                  </p>
                </div>
                <div className="rounded-lg bg-muted border border-border p-4">
                  <p className="text-xs uppercase text-muted-foreground">Employers awaiting review</p>
                  <p className="text-2xl font-semibold text-foreground mt-2">{pendingEmployers.length}</p>
                  <p className="text-xs text-muted-foreground mt-1">In the onboarding queue</p>
                  <p className="text-xs text-muted-foreground/80 mt-2">
                    {totalEmployers - pendingEmployers.length} live employer accounts
                  </p>
                </div>
                <div className="rounded-lg bg-muted border border-border p-4">
                  <p className="text-xs uppercase text-muted-foreground">Jobs posted</p>
                  <p className="text-2xl font-semibold text-foreground mt-2">{newJobsLastSeven}</p>
                  <p className="text-xs text-muted-foreground mt-1">Published in the last 7 days</p>
                </div>
                <div className="rounded-lg bg-muted border border-border p-4">
                  <p className="text-xs uppercase text-muted-foreground">Admin inbox</p>
                  <p className="text-2xl font-semibold text-foreground mt-2">{unreadAdminNotifications}</p>
                  <p className="text-xs text-muted-foreground mt-1">Unread notifications</p>
                </div>
              </div>
            </div>

            <div className="bg-card/80 rounded-xl border border-border p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-foreground">Applications awaiting review</h2>
                <span className="text-xs text-muted-foreground">
                  Showing {pendingApplications.length} of {pendingApplicationsCount}
                </span>
              </div>

              {pendingApplications.length > 0 ? (
                <ul className="space-y-3">
                  {pendingApplications.map((application) => (
                    <li
                      key={application.id}
                      className="rounded-lg border border-border bg-muted p-4 text-sm text-muted-foreground"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="font-semibold text-foreground">
                            {application.candidate?.name ?? 'Unnamed candidate'}
                          </p>
                          <p className="text-xs text-muted-foreground/80">
                            {application.candidate?.email ?? 'No email provided'}
                          </p>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(application.createdAt, { addSuffix: true })}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">
                        Applied for:{' '}
                        <span className="text-foreground">{application.job?.title ?? 'Unknown role'}</span>
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No pending applications at the moment.</p>
              )}
            </div>
          </section>
        </div>

        <section className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold text-foreground">Pending employers</h2>
              <p className="text-sm text-muted-foreground">
                Review, filter, and action companies waiting to onboard to the platform.
              </p>
            </div>
            <span className="text-xs text-muted-foreground/80">
              {pendingEmployers.length} employer{pendingEmployers.length === 1 ? '' : 's'} awaiting review
            </span>
          </div>
          <PendingEmployersTable employers={pendingEmployerRows} />
        </section>
      </main>
    </div>
  )
}
