import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '../../../../../lib/prismaClient'
import { EducationLevel, CareerLevel, EmployerType } from '@prisma/client'
import { getEntityFromToken } from '../../../../../lib/auth'

export const dynamic = 'force-dynamic'
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.cookies.get('token')?.value
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const entity = await getEntityFromToken(token)
    if (!entity || entity.type !== 'employer' || !entity.employer || !entity.employer.approved) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const jobId = params.id
    if (!jobId) {
      return NextResponse.json({ error: 'Invalid job ID' }, { status: 400 })
    }

    const job = await prisma.job.findUnique({
      where: { id: jobId },
      select: {
        employerId: true,
        contracts: { select: { id: true } },
      },
    })

    if (!job || job.employerId !== entity.employer.id) {
      return NextResponse.json({ error: 'Job not found or unauthorized' }, { status: 404 })
    }

    if (job.contracts && job.contracts.length > 0) {
      return NextResponse.json(
        { error: 'This job cannot be edited because a hiring agreement is in progress.' },
        { status: 400 },
      )
    }

    const formData = await request.formData()
    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const jobIntro = formData.get('jobIntro') as string
    const keyResponsibilities = formData.get('keyResponsibilities') as string
    const requirements = formData.get('requirements') as string
    const location = formData.get('location') as string
    const jobType = formData.get('jobType') as string
    const category = formData.get('category') as string
    const hiringFrom = formData.get('hiringFrom') as string
    const hiringForCompanyRaw = (formData.get('hiringForCompany') as string | null)?.trim()
    const basicMonthlySalaryUSD = formData.get('basicMonthlySalaryUSD') as string
    const transportation = formData.get('transportation') as string === 'true'
    const accommodation = formData.get('accommodation') as string === 'true'
    const freeMeals = formData.get('freeMeals') as string === 'true'
    const bonuses = formData.get('bonuses') as string === 'true'
    const companyCar = formData.get('companyCar') as string === 'true'
    const visaProvided = formData.get('visaProvided') as string === 'true'
    const annualTicket = formData.get('annualTicket') as string === 'true'
    const experience = formData.get('experience') as string
    const requiredYearsExperience = formData.get('requiredYearsExperience') as string | null
    const requiredEducationLevel = formData.get('requiredEducationLevel') as string | null
    const requiredCareerLevel = formData.get('requiredCareerLevel') as string | null
    const reopen = formData.get('reopen') as string === 'true'
    const vacanciesRaw = formData.get('vacancies') as string | null

    if (!title || !description) {
      return NextResponse.json({ error: 'Title and description are required' }, { status: 400 })
    }

    const status = formData.get('status') as string | null

    const validEducationLevels = Object.values(EducationLevel)
    const validCareerLevels = Object.values(CareerLevel)

    const updateData: any = {
      title,
      description,
      jobIntro,
      keyResponsibilities,
      requirements,
      location,
      jobType: jobType as any,
      hiringFrom,
      hiringForCompany: entity.employer.type === EmployerType.AGENCY ? hiringForCompanyRaw || null : null,
      basicMonthlySalaryUSD: basicMonthlySalaryUSD ? parseInt(basicMonthlySalaryUSD) : null,
      transportation,
      accommodation,
      freeMeals,
      bonuses,
      companyCar,
      visaProvided,
      annualTicket,
    }

    if (category) {
      updateData.category = category
    }

    if (experience) {
      updateData.experience = experience
    }

    if (status) {
      updateData.status = status as any
    }

    if (!requiredYearsExperience || !requiredYearsExperience.toString().trim().length) {
      return NextResponse.json({ error: 'Required years of experience is mandatory' }, { status: 400 })
    }
    const parsedRequiredYears = Number(requiredYearsExperience)
    if (!Number.isFinite(parsedRequiredYears) || parsedRequiredYears < 0) {
      return NextResponse.json({ error: 'Required years of experience must be a non-negative number' }, { status: 400 })
    }
    updateData.requiredYearsExperience = Math.floor(parsedRequiredYears)

    if (!requiredEducationLevel || !validEducationLevels.includes(requiredEducationLevel as EducationLevel)) {
      return NextResponse.json({ error: 'Required education level is invalid' }, { status: 400 })
    }
    updateData.requiredEducationLevel = requiredEducationLevel as EducationLevel

    if (!requiredCareerLevel || !validCareerLevels.includes(requiredCareerLevel as CareerLevel)) {
      return NextResponse.json({ error: 'Required career level is invalid' }, { status: 400 })
    }
    updateData.requiredCareerLevel = requiredCareerLevel as CareerLevel

    if (!vacanciesRaw || !vacanciesRaw.toString().trim().length) {
      return NextResponse.json({ error: 'Number of vacancies is required' }, { status: 400 })
    }
    const parsedVacancies = Number(vacanciesRaw)
    if (!Number.isFinite(parsedVacancies) || parsedVacancies < 1) {
      return NextResponse.json({ error: 'Number of vacancies must be at least 1' }, { status: 400 })
    }
    updateData.vacancies = Math.floor(parsedVacancies)

    if (reopen) {
      updateData.applicationsCount = 0;
      updateData.jobStatus = 'ACTIVE';
      const twoWeeksFromNow = new Date();
      twoWeeksFromNow.setDate(twoWeeksFromNow.getDate() + 14);
      updateData.endDate = twoWeeksFromNow;
    }

    const updatedJob = await prisma.job.update({
      where: { id: jobId },
      data: updateData
    })

    return NextResponse.json({ message: 'Job updated successfully', job: updatedJob })
  } catch (error) {
    console.error('Error updating job:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.cookies.get('token')?.value
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const entity = await getEntityFromToken(token)
    if (!entity || entity.type !== 'employer' || !entity.employer || !entity.employer.approved) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const jobId = params.id
    if (!jobId) {
      return NextResponse.json({ error: 'Invalid job ID' }, { status: 400 })
    }

    const job = await prisma.job.findUnique({
      where: { id: jobId },
      select: {
        employerId: true,
        contracts: { select: { id: true } },
      },
    })

    if (!job || job.employerId !== entity.employer.id) {
      return NextResponse.json({ error: 'Job not found or unauthorized' }, { status: 404 })
    }

    if (job.contracts && job.contracts.length > 0) {
      return NextResponse.json(
        { error: 'This job cannot be deleted because a hiring agreement is in progress.' },
        { status: 400 },
      )
    }

    // Delete related applications first
    await prisma.application.deleteMany({
      where: { jobId: jobId }
    })

    // Delete related notifications
    await prisma.notification.deleteMany({
      where: { jobId: jobId }
    })

    // Delete the job
    await prisma.job.delete({
      where: { id: jobId }
    })

    return NextResponse.json({ message: 'Job deleted successfully' })
  } catch (error) {
    console.error('Error deleting job:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
