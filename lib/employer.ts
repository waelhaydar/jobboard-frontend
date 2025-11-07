import { prisma } from './prismaClient'
import { getEntityFromToken } from './auth'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export async function getEmployer() {
  const token = cookies().get('token')?.value
  const entity = await getEntityFromToken(token)

  if (!entity || entity.type !== 'employer') {
    redirect('/auth/login')
  }

  const employer = await prisma.employer.findUnique({
    where: { id: entity.employer.id },
    select: {
      id: true,
      companyName: true,
      email: true,
      approved: true,
      type: true,
      approvalStatus: true,
      rejectionReason: true,
      rejectedAt: true,
      imageUrl: true,
      companyDescription: true,
      website: true,
      phone: true,
      address: true,
      industry: true,
      companySize: true,
      createdAt: true,
      hrName: true,
      hrEmail: true,
      hrTitle: true,
      hrWhatsPhone: true,
      phoenixFlames: true,
    },
  })

  if (!employer) {
    redirect('/auth/login')
  }

  return employer
}