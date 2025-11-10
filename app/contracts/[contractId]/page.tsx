import { cookies } from 'next/headers'
import { redirect, notFound } from 'next/navigation'
import { prisma } from '../../../lib/prismaClient'
import { getEntityFromToken } from '../../../lib/auth'
import { ContractViewer, ContractViewData } from '../../../components/contracts/ContractViewer'

export const dynamic = 'force-dynamic'

export default async function ContractPage({ params }: { params: { contractId: string } }) {
  const token = cookies().get('token')?.value
  const entity = await getEntityFromToken(token)

  if (!entity || (entity.type !== 'employer' && entity.type !== 'candidate')) {
    redirect('/auth/login')
  }

  const contractId = Number(params.contractId)
  if (!contractId || Number.isNaN(contractId)) {
    notFound()
  }

  const contract = await prisma.hiringContract.findUnique({
    where: { id: contractId },
    include: {
      job: { select: { title: true, jobType: true, location: true } },
      employer: { select: { id: true, companyName: true, email: true } },
      candidate: { select: { id: true, name: true, email: true } },
    },
  })

  if (!contract) {
    notFound()
  }

  if (entity.type === 'employer' && contract.employerId !== entity.employer?.id) {
    redirect('/employer')
  }

  if (entity.type === 'candidate' && contract.candidateId !== entity.candidate?.id) {
    redirect('/candidate/profile')
  }

  const viewerRole: 'employer' | 'candidate' = entity.type === 'employer' ? 'employer' : 'candidate'

  const serializedContract: ContractViewData = {
    id: contract.id,
    status: contract.status,
    createdAt: contract.createdAt.toISOString(),
    updatedAt: contract.updatedAt.toISOString(),
    employerSignedAt: contract.employerSignedAt?.toISOString() ?? null,
    candidateSignedAt: contract.candidateSignedAt?.toISOString() ?? null,
    termsSnapshot: contract.termsSnapshot as any,
    job: contract.job,
    employer: contract.employer,
    candidate: contract.candidate,
  }

  return (
    <div className="agreement-print-root px-4 py-8 sm:px-8">
      <ContractViewer contract={serializedContract} viewerRole={viewerRole} />
    </div>
  )
}
