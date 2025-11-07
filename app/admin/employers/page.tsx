export const dynamic = 'force-dynamic'

import { prisma } from '../../../lib/prismaClient'
import { getEntityFromToken } from '../../../lib/auth'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import AdminSidebar from '../../../components/AdminSidebar'

export default async function AdminEmployersPage() {
  const token = cookies().get('token')?.value
  const entity = await getEntityFromToken(token)
  if (!entity || entity.type !== 'admin') {
    redirect('/auth/login')
  }

  const employers = await prisma.employer.findMany({
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40 lg:flex-row">
      <AdminSidebar currentPath="/admin/employers" />

      <main className="w-full flex-1 px-4 py-6 md:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground">Employers</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Overview of every employer account currently registered on the platform.
          </p>
        </div>

        {employers.length === 0 ? (
          <p className="rounded-xl border border-border bg-card px-4 py-6 text-sm text-muted-foreground shadow-sm">
            No employers found.
          </p>
        ) : (
          <div className="rounded-xl border border-border bg-card shadow-sm">
            <table className="min-w-full divide-y divide-border text-sm">
              <thead className="bg-muted/80 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">Company</th>
                  <th className="px-4 py-3 text-left font-semibold">Industry</th>
                  <th className="px-4 py-3 text-left font-semibold">Email</th>
                  <th className="px-4 py-3 text-left font-semibold">Phoenix Flames</th>
                  <th className="px-4 py-3 text-left font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-card">
                {employers.map((employer) => {
                  const initial = employer.companyName?.charAt(0)?.toUpperCase() ?? 'E'
                  return (
                  <tr key={employer.id} className="hover:bg-muted/60 transition-colors">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 overflow-hidden rounded-full border border-border bg-muted/60 text-sm font-semibold text-muted-foreground flex items-center justify-center">
                          {employer.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={employer.imageUrl}
                              alt={`${employer.companyName} logo`}
                              className="h-full w-full object-cover"
                              loading="lazy"
                            />
                          ) : (
                            <span>{initial}</span>
                          )}
                        </div>
                        <div>
                          <a
                            href={`/admin/employers/${employer.id}`}
                            className="font-semibold text-primary hover:underline"
                          >
                            {employer.companyName}
                          </a>
                          <p className="text-xs text-muted-foreground">
                            Joined {new Date(employer.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">
                      {employer.industry ?? '—'}
                    </td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">{employer.email}</td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">{employer.phoenixFlames}</td>
                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          employer.approved
                            ? 'bg-green-100 text-green-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {employer.approved ? 'Approved' : 'Pending'}
                      </span>
                    </td>
                  </tr>
                )})}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}
