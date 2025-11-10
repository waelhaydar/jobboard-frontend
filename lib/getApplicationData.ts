import { ApplicationStatus } from '@prisma/client'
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

  const applicationSelect: any = {
    id: true,
    status: true,
    createdAt: true,
    score: true,
    resumePath: true,
    experienceRelatedToJob: true,
    extractedName: true,
    extractedEmail: true,
    extractedPhone: true,
    extractedLinkedIn: true,
    extractedSkills: true,
    extractedText: true,
    textPreview: true,
    yearsExperience: true,
    careerLevel: true,
    educationLevel: true,
    last3Positions: true,
    totalSkills: true,
    hardSkills: true,
    softSkills: true,
    topKeywords: true,
    semanticMatch: true,
    semanticScore: true,
    semanticNotes: true,
    accomplishmentScore: true,
    accomplishmentsData: true,
    taxonomyHits: true,
    taxonomyAlignment: true,
    recommendationsData: true,
    roleAlignment: true,
    job: {
      select: {
        id: true,
        title: true,
        description: true,
        salary: true,
        salaryType: true,
        salaryRange: true,
        jobIntro: true,
        keyResponsibilities: true,
        requirements: true,
        location: true,
        jobType: true,
        category: true,
        hiringForCompany: true,
        hiringFrom: true,
        basicMonthlySalaryUSD: true,
        transportation: true,
        accommodation: true,
        freeMeals: true,
        bonuses: true,
        companyCar: true,
        visaProvided: true,
        annualTicket: true,
        status: true,
        requiredYearsExperience: true,
        requiredEducationLevel: true,
        requiredCareerLevel: true,
        employerId: true,
        employer: {
          select: {
            id: true,
            companyName: true,
            type: true,
          },
        },
      },
    },
    contract: {
      select: {
        id: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        employerSignedAt: true,
        candidateSignedAt: true,
        termsSnapshot: true,
      },
    },
    candidate: {
      select: {
        id: true,
        name: true,
        email: true,
        mobileNumber: true,
        address: true,
        lastJobPosition: true,
        lastJobLocation: true,
      },
    },
  }

  let application = await prisma.application.findFirst({
    where: {
      job: {
        title: {
          equals: decodedJobTitle,
          mode: 'insensitive',
        },
        employerId: entity.employer?.id,
      },
      OR: [
        {
          candidate: {
            name: {
              equals: decodedCandidateName,
              mode: 'insensitive',
            },
          },
        },
        {
          extractedName: {
            equals: decodedCandidateName,
            mode: 'insensitive',
          },
        },
      ],
    },
    select: applicationSelect,
  })

  if (application && application.status === ApplicationStatus.PENDING) {
    application = await prisma.application.update({
      where: { id: application.id },
      data: { status: ApplicationStatus.VIEWED },
      select: applicationSelect,
    })
  }

  return application
}
