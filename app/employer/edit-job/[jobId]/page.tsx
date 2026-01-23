import { authMiddleware } from '../../../../lib/authMiddleware'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function EditJobPage({ params }: { params: { jobId: string } }) {
  const token = cookies().get('token')?.value
  if (!token) {
    redirect('/auth/login')
  }

  const authResult = await authMiddleware({ headers: { get: () => `token=${token}` } } as any)
  if ('status' in authResult || authResult.type !== 'employer') {
    redirect('/auth/login')
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Edit Job</h1>
      <p>Job editing feature not implemented with JSON storage.</p>
    </div>
  )
}