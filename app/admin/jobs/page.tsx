export const dynamic = 'force-dynamic'

import { jobStorage, employerStorage } from '../../../lib/jsonStorage'
import { getServerAuthContext } from '../../../lib/serverAuth'
import { redirect } from 'next/navigation'
import AdminSidebar from '../../../components/AdminSidebar'

export default async function AdminJobsPage() {
  const { entity } = await getServerAuthContext()
  if (!entity || entity.type !== 'admin') {
    redirect('/auth/login')
  }

  const [jobs, employers] = await Promise.all([
    jobStorage.findAll(),
    employerStorage.findAll()
  ])

  const jobsWithEmployers = jobs
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map(job => ({
      ...job,
      employer: employers.find(emp => emp.id === job.employerId)
    }))

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40 lg:flex-row">
      <AdminSidebar currentPath="/admin/jobs" />

      <main className="w-full flex-1 px-4 py-6 md:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-6xl">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground">Job posts</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track every job listing across employers and monitor fresh postings.
          </p>
        </div>

        {jobsWithEmployers.length === 0 ? (
          <p className="rounded-xl border border-border bg-card/80 px-4 py-6 text-sm text-muted-foreground shadow-sm">
            No job posts found.
          </p>
        ) : (
          <div className="rounded-xl border border-border bg-card/80 shadow-sm">
            <ul className="divide-y divide-border">
              {jobsWithEmployers.map((job) => (
                <li key={job.id} className="p-6 hover:bg-muted/60 transition-colors">
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-lg font-semibold text-foreground">{job.title}</span>
                      <span className="text-sm text-muted-foreground">
                        • {job.location} • posted {new Date(job.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Employer:{' '}
                      <span className="text-foreground font-medium">
                        {job.employer?.companyName ?? 'Unknown employer'}
                      </span>
                    </p>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {job.description.split('\n\n')[0]}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
        </div>
      </main>
    </div>
  )
}