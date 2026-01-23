import { authMiddleware } from '../../../lib/authMiddleware'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function EmployerProfilePage() {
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
      <h1 className="text-2xl font-bold mb-4">Employer Profile</h1>
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-lg font-semibold mb-4">Company Information</h2>
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700">Company Name</label>
            <p className="mt-1 text-sm text-gray-900">{authResult.employer.companyName}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <p className="mt-1 text-sm text-gray-900">{authResult.employer.email}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Phoenix Flames</label>
            <p className="mt-1 text-sm text-gray-900">{authResult.employer.phoenixFlames || 0}</p>
          </div>
        </div>
      </div>
    </div>
  )
}