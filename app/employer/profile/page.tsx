import EmployerProfileClient from './EmployerProfileClient'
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
  if ('status' in authResult || (authResult.type !== 'employer' && authResult.type !== 'employer_pending')) {
    redirect('/auth/login')
  }

  const employer = authResult.employer
  if (!employer) {
    redirect('/auth/login')
  }

  const needsCompletion =
    !employer.companyDescription ||
    !employer.website ||
    !employer.phone ||
    !employer.address ||
    !employer.industry ||
    !employer.companySize ||
    !employer.hrName ||
    !employer.hrEmail ||
    !employer.hrTitle ||
    !employer.hrWhatsPhone

  return (
    <div className="p-8">
      <EmployerProfileClient
        employer={employer}
        needsCompletion={needsCompletion}
        awaitingApproval={authResult.type === 'employer_pending'}
        approvalStatus={employer.approvalStatus}
        rejectionReason={employer.rejectionReason}
        rejectedAt={employer.rejectedAt}
      />
    </div>
  )
}