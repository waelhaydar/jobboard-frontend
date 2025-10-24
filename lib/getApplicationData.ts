import { prisma } from './prismaClient'
import { getEntityFromToken } from './auth'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export async function getApplicationData(jobtitle: string, candidatename: string) {
  const token = cookies().get('token')?.value
  const entity = await getEntityFromToken(token)

  // Check if user is logged in and is an approved employer
  if (!entity || entity.type !== 'employer') {
    redirect('/auth/login')
  }

  if (!entity.employer?.approved) {
    redirect('/employer/join?status=pending')
  }

  const decodedJobTitle = decodeURIComponent(jobtitle)
  const decodedCandidateName = decodeURIComponent(candidatename)

  const application = await prisma.application.findFirst({
    where: {
      job: {
        title: decodedJobTitle,
        employerId: entity.employer?.id, // Ensure the employer owns the job
      },
      candidate: {
        name: decodedCandidateName,
      },
    },
    select: {
      id: true,
      status: true,
      createdAt: true,
      score: true,
      extractedText: true,
      extractedEmail: true,
      extractedPhone: true,
      extractedSkills: true,
      resumePath: true, // Add resumePath to select
      job: {
        include: {
          employer: true,
        },
      },
      candidate: {
        select: {
          name: true,
          email: true,
        },
      },
    },
  });

  return application
}
