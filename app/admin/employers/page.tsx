export const dynamic = 'force-dynamic'

import { prisma } from '../../../lib/prismaClient'
import { getEntityFromToken } from '../../../lib/auth'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import AdminSidebar from '../../../components/AdminSidebar'
import { EmployerTable } from '../../../components/admin/EmployerTable'

export default async function AdminEmployersPage() {
  const token = cookies().get('token')?.value
  const entity = await getEntityFromToken(token)
  if (!entity || entity.type !== 'admin') {
    redirect('/auth/login')
  }

  const employers = await prisma.employer.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      companyName: true,
      email: true,
      imageUrl: true,
      industry: true,
      createdAt: true,
      approved: true,
      phoenixFlames: true,
      featured: true,
    },
  })

  const serializedEmployers = employers.map((employer) => ({
    ...employer,
    createdAt: employer.createdAt.toISOString(),
  }))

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

        {serializedEmployers.length === 0 ? (
          <p className="rounded-xl border border-border bg-card/80 px-4 py-6 text-sm text-muted-foreground shadow-sm">
            No employers found.
          </p>
        ) : (
          <EmployerTable employers={serializedEmployers} />
        )}
      </main>
    </div>
  )
}
