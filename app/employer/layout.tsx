import { ReactNode } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { getEntityFromToken } from '../../lib/auth'
import { prisma } from '../../lib/prismaClient'

import EmployerPageHero from '../../components/EmployerPageHero'
import Link from 'next/link'
import { Download, Building } from 'lucide-react'
import EmployerNav from '../../components/employer/EmployerNav'

export const dynamic = 'force-dynamic'

export default async function EmployerLayout({ children }: { children: ReactNode }) {
  const token = cookies().get('token')?.value
  const entity = await getEntityFromToken(token)

  if (!entity || (entity.type !== 'employer' && entity.type !== 'employer_pending')) {
    redirect('/auth/login')
  }

  // Pending employer – no header, simple container
  if (entity.type === 'employer_pending') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
        <div className="py-10">
          <div className="container-responsive space-y-10">
            {children}
          </div>
        </div>
      </div>
    )
  }

  if (!entity.employer?.approved) {
    redirect('/employer/profile?complete=true')
  }

  const [activeJobsCount, hiddenJobsCount, archivedJobsCount] = await prisma.$transaction([
    prisma.job.count({
      where: {
        employerId: entity.employer.id,
        isHidden: false,
        isArchived: false,
      },
    }),
    prisma.job.count({
      where: {
        employerId: entity.employer.id,
        isHidden: true,
        isArchived: false,
      },
    }),
    prisma.job.count({
      where: {
        employerId: entity.employer.id,
        isArchived: true,
      },
    }),
  ])

  const jobCounts = {
    active: activeJobsCount,
    hidden: hiddenJobsCount,
    archived: archivedJobsCount,
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
      <div className="py-10">
        <div className="container-responsive space-y-10">

          {/* ⭐ SAME HEADER AS EMPLOYER DASHBOARD ⭐ */}
          <EmployerPageHero
            title={
              <span>
                Welcome back,{' '}
                <span className="gradient-text">
                  {entity.employer.companyName || 'Company'}
                </span>
              </span>
            }
            subtitle="Manage your job postings and review applications"
            actions={
              <>
                <button className="btn btn-outline btn-md">
                  <Download className="w-4 h-4" />
                  Export
                </button>

                <Link href="/employer/create-job" className="btn btn-primary btn-md">
                  <Building className="w-4 h-4" />
                  Post New Job
                </Link>
              </>
            }
            bottomSlot={<EmployerNav jobCounts={jobCounts} />}
          />

          {/* ⭐ CHILD PAGE CONTENT BELOW HEADER ⭐ */}
          {children}

        </div>
      </div>
    </div>
  )
}
