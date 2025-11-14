import Link from 'next/link'
import { redirect } from 'next/navigation'
import AdminSidebar from '../../../../components/AdminSidebar'
import { getEntityFromToken } from '../../../../lib/auth'
import { prisma } from '../../../../lib/prismaClient'
import { cookies } from 'next/headers'
import PhoenixFlamesManager from '../../../../components/PhoenixFlamesManager'

export const dynamic = 'force-dynamic'

export default async function AdminEmployerDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const token = cookies().get('token')?.value
  const entity = await getEntityFromToken(token)
  if (!entity || entity.type !== 'admin') {
    redirect('/auth/login')
  }

  const employerId = Number(params.id)
  if (!Number.isFinite(employerId)) {
    redirect('/admin/employers')
  }

  const employer = await prisma.employer.findUnique({
    where: { id: employerId },
    include: {
      jobs: {
        orderBy: { createdAt: 'desc' },
      },
      applications: {
        orderBy: { createdAt: 'desc' },
        include: {
          job: { select: { title: true } },
          candidate: { select: { name: true, email: true } },
        },
        take: 10,
      },
    },
  })

  if (!employer) {
    redirect('/admin/employers')
  }

  const stats = [
    { label: 'Status', value: employer.approved ? 'Approved' : 'Pending approval' },
    { label: 'Phoenix Flames', value: employer.phoenixFlames.toString() },
    { label: 'Industry', value: employer.industry ?? 'Not provided' },
    { label: 'Company size', value: employer.companySize ?? 'Not provided' },
    { label: 'Jobs posted', value: employer.jobs.length.toString() },
  ]

  return (
    <div className="flex min-h-screen w-full bg-muted/40">
      <AdminSidebar currentPath="/admin/employers" />
      <main className="flex-1 px-6 py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-border bg-background shadow-sm p-2 text-xl font-semibold text-primary">
                {employer.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={employer.imageUrl}
                    alt={`${employer.companyName} logo`}
                    className="h-full w-full rounded-lg object-contain"
                    loading="lazy"
                  />
                ) : (
                  employer.companyName?.charAt(0)?.toUpperCase() ?? 'E'
                )}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">{employer.companyName}</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Employer since {new Date(employer.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            <Link href="/admin/employers" className="btn btn-secondary btn-sm">
              Back to employers
            </Link>
          </div>
          <section className="rounded-xl border border-border bg-card/80 p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-foreground mb-4">Company overview</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-lg border border-border bg-muted/50 p-4">
                <p className="text-xs uppercase text-muted-foreground tracking-wide">{stat.label}</p>
                <p className="mt-2 text-sm font-semibold text-foreground">{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-lg border border-border bg-muted/40 p-4">
              <h3 className="text-sm font-semibold text-foreground">Contact details</h3>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li>
                  <span className="font-medium text-foreground">Email:</span> {employer.email}
                </li>
                <li>
                  <span className="font-medium text-foreground">Phone:</span>{' '}
                  {employer.phone ?? 'Not provided'}
                </li>
                <li>
                  <span className="font-medium text-foreground">Website:</span>{' '}
                  {employer.website ? (
                    <a
                      href={employer.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {employer.website}
                    </a>
                  ) : (
                    'Not provided'
                  )}
                </li>
                <li>
                  <span className="font-medium text-foreground">Address:</span>{' '}
                  {employer.address ?? 'Not provided'}
                </li>
              </ul>
            </div>

            <div className="rounded-lg border border-border bg-muted/40 p-4 space-y-3">
              <h3 className="text-sm font-semibold text-foreground">HR contact</h3>
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">Name:</span>{' '}
                {employer.hrName ?? 'Not provided'}
              </p>
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">Email:</span>{' '}
                {employer.hrEmail ?? 'Not provided'}
              </p>
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">WhatsApp:</span>{' '}
                {employer.hrWhatsPhone ?? 'Not provided'}
              </p>
            </div>
          </div>

          {employer.companyDescription && (
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-foreground mb-2">Company description</h3>
              <p className="rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
                {employer.companyDescription}
              </p>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-border bg-card/80 p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-foreground mb-4">Phoenix Flames Management</h2>
          <div className="flex items-center gap-4">
            <PhoenixFlamesManager employerId={employer.id} currentFlames={employer.phoenixFlames} />
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card/80 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-foreground">Recent job posts</h2>
            <span className="text-xs text-muted-foreground">
              Showing {employer.jobs.length} job{employer.jobs.length === 1 ? '' : 's'}
            </span>
          </div>
          {employer.jobs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No job posts from this employer yet.</p>
          ) : (
            <div className="space-y-3">
              {employer.jobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground"
                >
                  <p className="font-semibold text-foreground">{job.title}</p>
                  <p className="text-xs mt-1">
                    Posted {new Date(job.createdAt).toLocaleDateString()} • {job.location}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-border bg-card/80 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-foreground">Recent applications</h2>
            <span className="text-xs text-muted-foreground">
              Latest {Math.min(employer.applications.length, 10)} of {employer.applications.length}
            </span>
          </div>
          {employer.applications.length === 0 ? (
            <p className="text-sm text-muted-foreground">No applications yet.</p>
          ) : (
            <div className="space-y-3">
              {employer.applications.map((application) => (
                <div
                  key={application.id}
                  className="rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground"
                >
                  <p>
                    <span className="font-semibold text-foreground">
                      {application.candidate?.name ?? 'Unnamed candidate'}
                    </span>{' '}
                    applied for{' '}
                    <span className="font-semibold text-foreground">
                      {application.job?.title ?? 'Unknown role'}
                    </span>
                  </p>
                  <p className="text-xs mt-1">
                    Submitted {new Date(application.createdAt).toLocaleDateString()} •{' '}
                    {application.candidate?.email ?? 'no email on record'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
        </div>
      </main>
    </div>
  )
}
