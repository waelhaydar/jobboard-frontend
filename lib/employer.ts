import { employerStorage } from './jsonStorage'
import { authMiddleware } from './authMiddleware'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export async function getEmployer() {
  const token = cookies().get('token')?.value
  if (!token) {
    redirect('/auth/login')
  }

  const authResult = await authMiddleware({ headers: { get: () => `token=${token}` } } as any)
  if ('status' in authResult || authResult.type !== 'employer') {
    redirect('/auth/login')
  }

  return authResult.employer
}