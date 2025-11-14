export const dynamic = 'force-dynamic'

import { formatDistanceToNow } from 'date-fns'
import AccessDenied from '../../components/AccessDenied'
import AdminSidebar from '../../components/AdminSidebar'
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
    totalCandidates,
    totalEmployers,
    totalJobs,
    newCandidatesLastSeven,
    newCandidatesLastThirty,
    newJobsLastSeven,
    newEmployersLastThirty,
    paymentTotals,
    paymentLastThirty,
    flamesOutstandingAggregate,
    recentPayments,
    unreadAdminNotifications,
  ] = await Promise.all([
    prisma.candidate.count(),
    prisma.employer.count(),
    prisma.job.count(),
    prisma.candidate.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
    prisma.candidate.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
    prisma.job.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
    prisma.employer.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
    prisma.payment.aggregate({
      where: { status: 'completed' },
      _sum: { amount: true, phoenixFlames: true },
      _count: { _all: true },
    }),
    prisma.payment.aggregate({
      where: { status: 'completed', createdAt: { gte: thirtyDaysAgo } },
      _sum: { amount: true, phoenixFlames: true },
      _count: { _all: true },
    }),
    prisma.employer.aggregate({
      _sum: { phoenixFlames: true },
    }),
    prisma.payment.findMany({
      where: { status: 'completed' },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        packageType: true,
        amount: true,
        currency: true,
        phoenixFlames: true,
        createdAt: true,
        employer: {
          select: {
            id: true,
            companyName: true,
          },
        },
      },
    }),
    prisma.notification.count({ where: { admin: true, read: false } }),
  ])

  const totalRevenue = paymentTotals._sum.amount ?? 0
  const totalFlamesSold = paymentTotals._sum.phoenixFlames ?? 0
  const totalOrders = paymentTotals._count._all ?? 0
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0

  const revenueLastThirty = paymentLastThirty._sum.amount ?? 0
  const flamesSoldLastThirty = paymentLastThirty._sum.phoenixFlames ?? 0
  const ordersLastThirty = paymentLastThirty._count._all ?? 0

  const totalOutstandingFlames = flamesOutstandingAggregate._sum.phoenixFlames ?? 0
  const flamesConsumed = Math.max(totalFlamesSold - totalOutstandingFlames, 0)
  const flamesUsageRate = totalFlamesSold > 0 ? Math.round((flamesConsumed / totalFlamesSold) * 100) : 0

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: value >= 1000 ? 0 : 2,
    }).format(value)

  const overviewCards = [
    {
      label: 'Total Revenue',
      value: formatCurrency(totalRevenue),
      trend: `+${formatCurrency(revenueLastThirty)} in the last 30 days`,
    },
    {
      label: 'Phoenix Flames Sold',
      value: totalFlamesSold.toLocaleString(),
      trend: `+${flamesSoldLastThirty.toLocaleString()} flames in the last 30 days`,
    },
    {
      label: 'Total Candidates',
      value: totalCandidates.toLocaleString(),
      trend: `+${newCandidatesLastSeven.toLocaleString()} in the last 7 days`,
    },
    {
      label: 'Total Job Posts',
      value: totalJobs.toLocaleString(),
      trend: `+${newJobsLastSeven.toLocaleString()} in the last 7 days`,
    },
  ]

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40 lg:flex-row">
      <AdminSidebar currentPath="/admin" />

      <main className="w-full flex-1 px-4 py-6 md:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-6xl">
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
                  <p className="text-4xl font-bold text-foreground mt-3">{card.value}</p>
                  <p className="text-xs text-muted-foreground mt-2">{card.trend}</p>
                </div>
              ))}
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-card/80 rounded-xl border border-border p-6 shadow-sm">
                <h2 className="text-xl font-semibold text-foreground mb-4">Talent momentum</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-lg bg-muted border border-border p-4">
                    <p className="text-xs uppercase text-muted-foreground">New candidates</p>
                    <p className="text-2xl font-semibold text-foreground mt-2">
                      {newCandidatesLastSeven.toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">Joined in the last 7 days</p>
                    <p className="text-xs text-muted-foreground/80 mt-2">
                      {newCandidatesLastThirty.toLocaleString()} joined since {thirtyDaysAgo.toLocaleDateString()}
                    </p>
                  </div>
                  <div className="rounded-lg bg-muted border border-border p-4">
                    <p className="text-xs uppercase text-muted-foreground">New employers</p>
                    <p className="text-2xl font-semibold text-foreground mt-2">
                      {newEmployersLastThirty.toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">Approved in the last 30 days</p>
                    <p className="text-xs text-muted-foreground/80 mt-2">
                      {totalEmployers.toLocaleString()} total employer accounts
                    </p>
                  </div>
                  <div className="rounded-lg bg-muted border border-border p-4">
                    <p className="text-xs uppercase text-muted-foreground">Jobs posted</p>
                    <p className="text-2xl font-semibold text-foreground mt-2">{newJobsLastSeven.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground mt-1">Published in the last 7 days</p>
                    <p className="text-xs text-muted-foreground/80 mt-2">
                      {totalJobs.toLocaleString()} total listings
                    </p>
                  </div>
                  <div className="rounded-lg bg-muted border border-border p-4">
                    <p className="text-xs uppercase text-muted-foreground">Admin inbox</p>
                    <p className="text-2xl font-semibold text-foreground mt-2">{unreadAdminNotifications}</p>
                    <p className="text-xs text-muted-foreground mt-1">Unread notifications</p>
                    <p className="text-xs text-muted-foreground/80 mt-2">Keep up with support escalations</p>
                  </div>
                </div>
              </div>

              <div className="bg-card/80 rounded-xl border border-border p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-xl font-semibold text-foreground">Sales performance</h2>
                    <p className="text-xs text-muted-foreground mt-1">Completed Phoenix Flames purchases</p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {ordersLastThirty.toLocaleString()} orders in the last 30 days
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-lg border border-border bg-muted/60 p-4">
                    <p className="text-xs uppercase text-muted-foreground">Total revenue</p>
                    <p className="mt-2 text-xl font-semibold text-foreground">{formatCurrency(totalRevenue)}</p>
                    <p className="text-xs text-muted-foreground/80 mt-1">
                      Avg order {formatCurrency(averageOrderValue)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-muted/60 p-4">
                    <p className="text-xs uppercase text-muted-foreground">Revenue (30 days)</p>
                    <p className="mt-2 text-xl font-semibold text-foreground">{formatCurrency(revenueLastThirty)}</p>
                    <p className="text-xs text-muted-foreground/80 mt-1">
                      {ordersLastThirty.toLocaleString()} orders
                    </p>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-semibold text-foreground">Recent transactions</h3>
                    <span className="text-xs text-muted-foreground">{recentPayments.length} latest payments</span>
                  </div>
                  {recentPayments.length > 0 ? (
                    <ul className="space-y-3">
                      {recentPayments.map((payment) => (
                        <li
                          key={payment.id}
                          className="rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground"
                        >
                          <div className="flex items-center justify-between gap-4">
                            <div>
                              <p className="font-semibold text-foreground">
                                {payment.employer?.companyName ?? `Employer #${payment.employer?.id ?? payment.id}`}
                              </p>
                              <p className="text-xs text-muted-foreground/80">
                                {payment.packageType} • {payment.phoenixFlames} flames
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold text-foreground">{formatCurrency(payment.amount)}</p>
                              <p className="text-xs text-muted-foreground">
                                {formatDistanceToNow(payment.createdAt, { addSuffix: true })}
                              </p>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">No completed payments yet.</p>
                  )}
                </div>
              </div>
            </section>

            <section className="bg-card/80 rounded-xl border border-border p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-semibold text-foreground">Phoenix Flames usage</h2>
                  <p className="text-sm text-muted-foreground">
                    Track how purchased flames convert into job-posting activity.
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">
                  {flamesUsageRate}% utilization rate
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-lg border border-border bg-muted/60 p-4">
                  <p className="text-xs uppercase text-muted-foreground">Sold to date</p>
                  <p className="mt-2 text-2xl font-semibold text-foreground">{totalFlamesSold.toLocaleString()}</p>
                </div>
                <div className="rounded-lg border border-border bg-muted/60 p-4">
                  <p className="text-xs uppercase text-muted-foreground">Outstanding</p>
                  <p className="mt-2 text-2xl font-semibold text-foreground">
                    {totalOutstandingFlames.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-muted/60 p-4">
                  <p className="text-xs uppercase text-muted-foreground">Consumed</p>
                  <p className="mt-2 text-2xl font-semibold text-foreground">{flamesConsumed.toLocaleString()}</p>
                </div>
                <div className="rounded-lg border border-border bg-muted/60 p-4">
                  <p className="text-xs uppercase text-muted-foreground">Orders to date</p>
                  <p className="mt-2 text-2xl font-semibold text-foreground">{totalOrders.toLocaleString()}</p>
                </div>
              </div>

              <div className="mt-6">
                <div className="h-2 w-full rounded-full bg-muted">
                  <div
                    className="h-2 rounded-full bg-primary transition-all"
                    style={{ width: `${Math.min(flamesUsageRate, 100)}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {flamesConsumed.toLocaleString()} flames have been used from {totalFlamesSold.toLocaleString()} sold.
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  )
}
