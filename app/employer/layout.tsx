import { ReactNode } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { getEntityFromToken } from '../../lib/auth'

export const dynamic = 'force-dynamic'

export default async function EmployerLayout({ children }: { children: ReactNode }) {
  const token = cookies().get('token')?.value
  const entity = await getEntityFromToken(token)

  if (!entity || entity.type !== 'employer') {
    redirect('/auth/login')
  }

  if (!entity.employer?.approved) {
    redirect('/employer/join?status=pending')
  }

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
