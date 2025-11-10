import { NextResponse } from 'next/server'
import { ContractStatus } from '@prisma/client'
import { prisma } from '../../../../../lib/prismaClient'
import { authMiddleware } from '../../../../../lib/authMiddleware'

export const dynamic = 'force-dynamic'

export async function POST(req: Request, { params }: { params: { contractId: string } }) {
  const authResult = await authMiddleware(req as any)
  if (authResult instanceof NextResponse) return authResult

  const contractId = Number(params.contractId)
  if (!contractId || Number.isNaN(contractId)) {
    return NextResponse.json({ error: 'Invalid agreement id' }, { status: 400 })
  }

  const contract = await prisma.hiringContract.findUnique({
    where: { id: contractId },
    include: {
      job: { select: { id: true, title: true } },
      employer: { select: { id: true, companyName: true } },
      candidate: { select: { id: true, name: true } },
    },
  })

  if (!contract) {
    return NextResponse.json({ error: 'Agreement not found' }, { status: 404 })
  }

  const isEmployer = authResult.type === 'employer' && authResult.employer?.id === contract.employerId
  const isCandidate = authResult.type === 'candidate' && authResult.user?.id === contract.candidateId

  if (!isEmployer && !isCandidate) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (contract.status === ContractStatus.FULLY_SIGNED) {
    return NextResponse.json({ error: 'Agreement already fully signed.' }, { status: 400 })
  }

  const updateData: Record<string, any> = {}
  const now = new Date()

  if (isEmployer) {
    if (contract.employerSignedAt) {
      return NextResponse.json({ error: 'Employer already signed this agreement.' }, { status: 400 })
    }
    updateData.employerSignedAt = now
    updateData.status = contract.candidateSignedAt ? ContractStatus.FULLY_SIGNED : ContractStatus.PENDING_CANDIDATE
  } else if (isCandidate) {
    if (contract.candidateSignedAt) {
      return NextResponse.json({ error: 'You already signed this agreement.' }, { status: 400 })
    }
    updateData.candidateSignedAt = now
    updateData.status = contract.employerSignedAt ? ContractStatus.FULLY_SIGNED : ContractStatus.PENDING_EMPLOYER
  }

  const updatedContract = await prisma.hiringContract.update({
    where: { id: contract.id },
    data: updateData,
  })

  if (updatedContract.status === ContractStatus.FULLY_SIGNED) {
    await prisma.notification.createMany({
      data: [
        {
          title: 'Agreement fully signed',
          body: `Both parties have signed the agreement for ${contract.job?.title}.`,
          employerId: contract.employerId,
          jobId: contract.jobId,
          actionUrl: `/contracts/${contract.id}`,
        },
        {
          title: 'Agreement fully signed',
          body: `You and ${contract.employer.companyName} have signed the agreement for ${contract.job?.title}.`,
          candidateId: contract.candidateId,
          jobId: contract.jobId,
          actionUrl: `/contracts/${contract.id}`,
        },
      ],
    })
  }

  return NextResponse.json({ contract: updatedContract })
}
