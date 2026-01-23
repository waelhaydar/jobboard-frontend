import { authMiddleware } from '../../lib/authMiddleware'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function DataPage() {
  const token = cookies().get('token')?.value
  if (!token) {
    redirect('/auth/login')
  }

  const authResult = await authMiddleware({ headers: { get: () => `token=${token}` } } as any)
  if ('status' in authResult || authResult.type !== 'admin') {
    redirect('/auth/login')
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Data Management</h1>
      <div className="bg-white p-6 rounded-lg shadow">
        <p className="text-gray-500">Data management features not implemented with JSON storage.</p>
      </div>
    </div>
  )
}