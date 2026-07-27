import JobPostForm from '../JobPostForm'
import { authMiddleware } from '../../../lib/authMiddleware'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function CreateJobPage() {
  const token = cookies().get('token')?.value
  if (!token) {
    redirect('/auth/login')
  }

  const authResult = await authMiddleware({ headers: { get: () => `token=${token}` } } as any)
  if ('status' in authResult || authResult.type !== 'employer' || !authResult.employer) {
    redirect('/auth/login')
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Create Job</h1>
      <p className="text-muted-foreground mb-6">
        Post your job for free. A hiring fee applies when you hire someone locally or from outside Lebanon.
      </p>
      <JobPostForm
        employerId={authResult.employer.id}
        employerType={authResult.employer.type}
      />
    </div>
  )
}