import { ReactNode } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { authMiddleware } from '../../lib/authMiddleware'
import { jobStorage } from '../../lib/jsonStorage'

import EmployerPageHero from '../../components/EmployerPageHero'
import Link from 'next/link'
import { Download, Building } from 'lucide-react'
import EmployerNav from '../../components/employer/EmployerNav'

export const dynamic = 'force-dynamic'

export default async function EmployerLayout({ children }: { children: ReactNode }) {
  const token = cookies().get('token')?.value
  if (!token) {
    redirect('/auth/login')
  }

  const authResult = await authMiddleware({ headers: { get: () => `token=${token}` } } as any)
  if ('status' in authResult) {
    redirect('/auth/login')
  }

  if (authResult.type === 'employer_pending') {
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

  if (authResult.type !== 'employer') {
    redirect('/auth/login')
  }

  const allJobs = await jobStorage.findAll()
  const employerJobs = allJobs.filter(job => job.employerId === authResult.employer.id)
  
  const jobCounts = {
    active: employerJobs.length,
    hidden: 0,
    archived: 0,
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
      <div className="py-10">
        <div className="container-responsive space-y-10">

          <EmployerPageHero
            title={
              <span>
                Welcome back,{' '}
                <span className="gradient-text">
                  {authResult.employer.companyName || 'Company'}
                </span>
              </span>
            }
            subtitle="Manage your job postings and review applications"
            actions={
              <Link href="/employer/create-job" className="btn btn-primary btn-md">
              <Building className="w-4 h-4" />
              Post New Job
              </Link>
            }
            bottomSlot={<EmployerNav jobCounts={jobCounts} />}
          />

          {children}

        </div>
      </div>
    </div>
  )
}
