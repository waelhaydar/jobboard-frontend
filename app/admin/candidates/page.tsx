import { prisma } from '../../../lib/prismaClient'
import { getEntityFromToken } from '../../../lib/auth'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import AdminSidebar from '../../../components/AdminSidebar'

export const dynamic = 'force-dynamic'

export default async function AdminCandidatesPage() {
  const token = cookies().get('token')?.value
  const entity = await getEntityFromToken(token)
  if (!entity || entity.type !== 'admin') {
    redirect('/auth/login')
  }

  const candidates = await prisma.candidate.findMany({
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40 lg:flex-row">
      <AdminSidebar currentPath="/admin/candidates" />

      <main className="w-full flex-1 px-4 py-6 md:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-6xl">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground">Candidates</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage candidate accounts, review resumes, and keep contact details up to date.
          </p>
        </div>

        <section className="rounded-xl border border-border bg-card/80 shadow-sm overflow-hidden">
          <div className="border-b border-border px-6 py-4">
            <h2 className="text-lg font-semibold text-foreground">All candidates</h2>
            <p className="text-xs text-muted-foreground mt-1">
              Total candidates: {candidates.length}
            </p>
          </div>
          {candidates.length === 0 ? (
            <p className="px-6 py-8 text-sm text-muted-foreground">No candidates found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-border text-sm">
                <thead className="bg-muted/80 text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-6 py-3 text-left font-semibold">ID</th>
                    <th className="px-6 py-3 text-left font-semibold">Name</th>
                    <th className="px-6 py-3 text-left font-semibold">Email</th>
                    <th className="px-6 py-3 text-left font-semibold">Resume</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-card/80">
                  {candidates.map((candidate) => (
                    <tr key={candidate.id} className="hover:bg-muted/60 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-foreground">{candidate.id}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {candidate.name ?? '—'}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {candidate.email ?? '—'}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {candidate.resumeUrl ? (
                          <a
                            href={candidate.resumeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline"
                          >
                            View resume
                          </a>
                        ) : (
                          <span className="text-muted-foreground">Not uploaded</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        </div>
      </main>
    </div>
  )
}
