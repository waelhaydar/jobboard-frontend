export const dynamic = 'force-dynamic'

import { employerStorage } from '../../../lib/jsonStorage'
import { getServerAuthContext } from '../../../lib/serverAuth'
import { redirect } from 'next/navigation'
import AdminSidebar from '../../../components/AdminSidebar'
import { EmployerTable } from '../../../components/admin/EmployerTable'
import PendingEmployersTable from '../../../components/admin/PendingEmployersTable'

export default async function AdminEmployersPage() {
  const { entity } = await getServerAuthContext()
  if (!entity || entity.type !== 'admin') {
    redirect('/auth/login')
  }

  const allEmployers = await employerStorage.findAll()

  const employers = allEmployers.map(employer => ({
    id: employer.id,
    companyName: employer.companyName,
    email: employer.email,
    imageUrl: employer.imageUrl,
    industry: employer.industry,
    createdAt: employer.createdAt,
    approved: employer.approved,
    phoenixFlames: employer.phoenixFlames || 0,
    featured: employer.featured || false,
  }))

  const pendingEmployers = allEmployers
    .filter(employer => !employer.approved && employer.approvalStatus === 'pending')
    .map(employer => ({
      id: employer.id,
      companyName: employer.companyName,
      email: employer.email,
      createdAt: employer.createdAt,
      industry: employer.industry,
      companySize: employer.companySize,
      hrName: employer.hrName,
      hrEmail: employer.hrEmail,
      hrWhatsPhone: employer.hrWhatsPhone,
      approvalStatus: employer.approvalStatus,
      rejectionReason: employer.rejectionReason,
    }))

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40 lg:flex-row">
      <AdminSidebar currentPath="/admin/employers" />

      <main className="w-full flex-1 px-4 py-6 md:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-6xl">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground">Employers</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Overview of every employer account currently registered on the platform.
          </p>
        </div>

        {pendingEmployers.length > 0 && (
          <section className="rounded-xl border border-border bg-card/80 p-6 shadow-sm mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-semibold text-foreground">Pending employer approvals</h2>
                <p className="text-sm text-muted-foreground">
                  Review, filter, and action companies waiting to onboard to the platform.
                </p>
              </div>
              <span className="text-xs text-muted-foreground">
                {pendingEmployers.length} awaiting review
              </span>
            </div>
            <PendingEmployersTable employers={pendingEmployers} />
          </section>
        )}

        {employers.length === 0 ? (
          <p className="rounded-xl border border-border bg-card/80 px-4 py-6 text-sm text-muted-foreground shadow-sm">
            No employers found.
          </p>
        ) : (
          <EmployerTable employers={employers} />
        )}
        </div>
      </main>
    </div>
  )
}