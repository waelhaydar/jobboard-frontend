import { NextResponse } from 'next/server'
import { ApplicationStatus, ContractStatus, JobStatus } from '@prisma/client'
import { prisma } from '../../../../../lib/prismaClient'
import { authMiddleware } from '../../../../../lib/authMiddleware'

export const dynamic = 'force-dynamic'

export async function POST(req: Request, { params }: { params: { applicationId: string } }) {
  const authResult = await authMiddleware(req as any)
  if (authResult instanceof NextResponse) return authResult

  if (!authResult?.employer || authResult.type !== 'employer') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const applicationId = Number(params.applicationId)
  if (!applicationId || Number.isNaN(applicationId)) {
    return NextResponse.json({ error: 'Invalid application id' }, { status: 400 })
  }

  try {
    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: {
        contract: true,
        candidate: { select: { id: true, name: true, email: true } },
        job: {
          select: {
            id: true,
            title: true,
            description: true,
            keyResponsibilities: true,
            requirements: true,
            location: true,
            jobType: true,
            salary: true,
            salaryType: true,
            salaryRange: true,
            basicMonthlySalaryUSD: true,
            transportation: true,
            accommodation: true,
            freeMeals: true,
            bonuses: true,
            companyCar: true,
            visaProvided: true,
            annualTicket: true,
            employerId: true,
            vacancies: true,
            status: true,
            isArchived: true,
            archivedAt: true,
            isHidden: true,
            hiddenAt: true,
          },
        },
      },
    })

    if (!application || application.employerId !== authResult.employer.id) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 })
    }

    if (!application.candidateId || !application.candidate) {
      return NextResponse.json({ error: 'Candidate profile required before hiring.' }, { status: 400 })
    }

    if (application.status !== ApplicationStatus.ACCEPTED && application.status !== ApplicationStatus.HIRED) {
      return NextResponse.json({ error: 'Only shortlisted candidates can be hired.' }, { status: 400 })
    }

    if (!application.job) {
      return NextResponse.json({ error: 'Job details unavailable for this application.' }, { status: 400 })
    }

    const maybeAutoArchiveJob = async () => {
      if (!application.job) return null
      const vacancyLimit = application.job.vacancies ?? 1
      if (!vacancyLimit || vacancyLimit <= 0) return null

      const hiredCount = await prisma.application.count({
        where: { jobId: application.job.id, status: ApplicationStatus.HIRED },
      })

      if (hiredCount < vacancyLimit) {
        return null
      }

      const now = new Date()
      const updateData: Record<string, any> = {}

      if (application.job.status !== JobStatus.FILLED) {
        updateData.status = JobStatus.FILLED
      }

      if (!application.job.isArchived) {
        updateData.isArchived = true
        updateData.archivedAt = application.job.archivedAt ?? now
      } else if (!application.job.archivedAt) {
        updateData.archivedAt = now
      }

      if (!application.job.isHidden) {
        updateData.isHidden = true
        updateData.hiddenAt = application.job.hiddenAt ?? now
      } else if (!application.job.hiddenAt) {
        updateData.hiddenAt = now
      }

      if (Object.keys(updateData).length === 0) {
        return null
      }

      return prisma.job.update({
        where: { id: application.job.id },
        data: updateData,
        select: { id: true, status: true, isArchived: true },
      })
    }

    if (application.contract) {
      if (application.status !== ApplicationStatus.HIRED) {
        await prisma.application.update({
          where: { id: application.id },
          data: { status: ApplicationStatus.HIRED },
        })
      }
      const archivedJob = await maybeAutoArchiveJob()
      return NextResponse.json({
        contract: application.contract,
        application: { id: application.id, status: ApplicationStatus.HIRED },
        jobAutoArchived: Boolean(archivedJob),
      })
    }

    const termsSnapshot = {
      jobTitle: application.job.title,
      jobType: application.job.jobType,
      salary: application.job.basicMonthlySalaryUSD ?? application.job.salary,
      salaryType: application.job.salaryType,
      salaryRange: application.job.salaryRange,
      location: application.job.location,
      responsibilities: application.job.keyResponsibilities,
      requirements: application.job.requirements,
      description: application.job.description,
      perks: {
        transportation: application.job.transportation,
        accommodation: application.job.accommodation,
        freeMeals: application.job.freeMeals,
        bonuses: application.job.bonuses,
        companyCar: application.job.companyCar,
        visaProvided: application.job.visaProvided,
        annualTicket: application.job.annualTicket,
      },
    }

    const contract = await prisma.hiringContract.create({
      data: {
        applicationId: application.id,
        jobId: application.job.id,
        employerId: authResult.employer.id,
        candidateId: application.candidateId,
        status: ContractStatus.PENDING_CANDIDATE,
        employerSignedAt: new Date(),
        termsSnapshot,
      },
    })

    await prisma.application.update({
      where: { id: application.id },
      data: { status: ApplicationStatus.HIRED },
    })

    const notificationsPayload = [
      {
        title: 'Agreement sent to candidate',
        body: `You initiated a hire for ${application.candidate.name || 'a candidate'} on ${application.job.title}.`,
        employerId: authResult.employer.id,
        jobId: application.job.id,
        actionUrl: `/contracts/${contract.id}`,
      },
      {
        title: 'You have been hired!',
        body: `${authResult.employer.companyName} would like to hire you for ${application.job.title}. Please review and sign the agreement.`,
        candidateId: application.candidateId,
        jobId: application.job.id,
        actionUrl: `/contracts/${contract.id}`,
      },
    ].filter((payload) => payload.employerId || payload.candidateId)

    if (notificationsPayload.length) {
      await prisma.notification.createMany({ data: notificationsPayload })
    }

    const archivedJob = await maybeAutoArchiveJob()

    return NextResponse.json({
      contract,
      application: { id: application.id, status: ApplicationStatus.HIRED },
      jobAutoArchived: Boolean(archivedJob),
    })
  } catch (error) {
    console.error('Failed to create hiring agreement', error)
    return NextResponse.json({ error: 'Unable to create agreement' }, { status: 500 })
  }
}
