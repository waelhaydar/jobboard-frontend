import { employerStorage } from './jsonStorage'
import { verifyToken } from './auth'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export async function getEmployer() {
  const token = cookies().get('token')?.value
  if (!token) {
    redirect('/auth/login')
  }

  const data = verifyToken(token)
  if (!data || (data.type !== 'employer' && data.type !== 'employer_pending')) {
    redirect('/auth/login')
  }

  const employer = await employerStorage.findById(data.id)
  if (!employer) {
    redirect('/auth/login')
  }

  return employer
}
