import { NextResponse } from 'next/server'
import { prisma } from '../../../../lib/prismaClient'
import { authMiddleware } from '../../../../lib/authMiddleware'
import { createSlug } from '../../../../lib/utils'
import { JobType, JobCategory, EducationLevel, CareerLevel, Experience, EmployerType } from '@prisma/client'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  try {
    const authResult = await authMiddleware(req as any)
    if ('status' in authResult && authResult.status === 401) return authResult
    if (authResult.type !== 'employer' || !authResult.employer || !authResult.employer.approved) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const jobs = await prisma.job.findMany({
      where: { employerId: authResult.employer.id },
      select: {
        id: true,
        title: true,
        description: true,
        jobIntro: true,
        keyResponsibilities: true,
        requirements: true,
        location: true,
        slug: true,
        requiredYearsExperience: true,
        requiredEducationLevel: true,
        requiredCareerLevel: true,
        experience: true,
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
        vacancies: true,
        status: true,
      }
    })

    return NextResponse.json({ jobs })
  } catch (error) {
    console.error('Error fetching jobs:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: Request){
  try {
    const authResult = await authMiddleware(req as any)
    if ('status' in authResult && authResult.status === 401) return authResult
    if (authResult.type !== 'employer' || !authResult.employer || !authResult.employer.approved) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const form = await req.formData()
    const title = form.get('title')?.toString()
    const description = form.get('description')?.toString()
    const jobIntro = form.get('jobIntro')?.toString()
    const keyResponsibilities = form.get('keyResponsibilities')?.toString()
    const requirements = form.get('requirements')?.toString()
    const location = form.get('location')?.toString()
    const jobType = form.get('jobType')?.toString()
    const category = form.get('category')?.toString()
    const experienceRaw = form.get('experience')?.toString()
    const hiringFrom = form.get('hiringFrom')?.toString()
    const hiringForCompanyRaw = form.get('hiringForCompany')?.toString()?.trim()
    const basicMonthlySalaryUSD = form.get('basicMonthlySalaryUSD')?.toString()
    const transportation = form.get('transportation')?.toString() === 'true'
    const accommodation = form.get('accommodation')?.toString() === 'true'
    const freeMeals = form.get('freeMeals')?.toString() === 'true'
    const bonuses = form.get('bonuses')?.toString() === 'true'
    const companyCar = form.get('companyCar')?.toString() === 'true'
    const visaProvided = form.get('visaProvided')?.toString() === 'true'
    const annualTicket = form.get('annualTicket')?.toString() === 'true'
    const requiredYearsExperienceRaw = form.get('requiredYearsExperience')?.toString().trim()
    const requiredEducationLevelRaw = form.get('requiredEducationLevel')?.toString()
    const requiredCareerLevelRaw = form.get('requiredCareerLevel')?.toString()
    const vacanciesRaw = form.get('vacancies')?.toString()

    const validJobTypes = Object.values(JobType)
    const jobTypeValue = jobType && validJobTypes.includes(jobType as JobType) ? (jobType as JobType) : JobType.FULL_TIME
    const validJobCategories = Object.values(JobCategory)
    const validatedCategory = category && validJobCategories.includes(category as JobCategory) ? (category as JobCategory) : JobCategory.FOOD_RETAIL
    const validEducationLevels = Object.values(EducationLevel)
    const validCareerLevels = Object.values(CareerLevel)
    const validExperiences = Object.values(Experience)

    if (!title || !description) {
      return NextResponse.json({ error: 'Title and description are required' }, { status: 400 })
    }

    if (!requiredYearsExperienceRaw?.length) {
      return NextResponse.json({ error: 'Required years of experience is mandatory' }, { status: 400 })
    }
    const parsedRequiredYears = Number(requiredYearsExperienceRaw)
    if (!Number.isFinite(parsedRequiredYears) || parsedRequiredYears < 0) {
      return NextResponse.json({ error: 'Required years of experience must be a non-negative number' }, { status: 400 })
    }
    const normalizedRequiredYears = Math.floor(parsedRequiredYears)

    if (!requiredEducationLevelRaw || !validEducationLevels.includes(requiredEducationLevelRaw as EducationLevel)) {
      return NextResponse.json({ error: 'Required education level is invalid' }, { status: 400 })
    }

    if (!requiredCareerLevelRaw || !validCareerLevels.includes(requiredCareerLevelRaw as CareerLevel)) {
      return NextResponse.json({ error: 'Required career level is invalid' }, { status: 400 })
    }

    const slug = createSlug(title)
    const twoWeeksFromNow = new Date()
    twoWeeksFromNow.setDate(twoWeeksFromNow.getDate() + 14)

    const experienceValue = experienceRaw && validExperiences.includes(experienceRaw as Experience)
      ? (experienceRaw as Experience)
      : Experience.ENTRY_LEVEL

    const parsedVacancies = vacanciesRaw ? Number(vacanciesRaw) : 1
    if (!Number.isFinite(parsedVacancies) || parsedVacancies < 1) {
      return NextResponse.json({ error: 'Number of vacancies must be at least 1' }, { status: 400 })
    }
    const normalizedVacancies = Math.floor(parsedVacancies)

    const createData: any = {
      title,
      slug: slug,
      description,
      jobIntro,
      keyResponsibilities,
      requirements,
      location,
      jobType: jobTypeValue,
      salary: basicMonthlySalaryUSD ? parseInt(basicMonthlySalaryUSD) : 0,
      salaryType: 'MONTHLY',
      salaryRange: null,
      vacancies: normalizedVacancies,
      experience: experienceValue,
      applicantLimit: 100,
      applicationsCount: 0,
      endDate: twoWeeksFromNow,
      employerId: authResult.employer.id,
      hiringFrom,
      hiringForCompany: authResult.employer.type === EmployerType.AGENCY ? hiringForCompanyRaw || null : null,
      basicMonthlySalaryUSD: basicMonthlySalaryUSD ? parseInt(basicMonthlySalaryUSD) : null,
      transportation,
      accommodation,
      freeMeals,
      bonuses,
      companyCar,
      visaProvided,
      annualTicket,
      category: validatedCategory,
      requiredYearsExperience: normalizedRequiredYears,
      requiredEducationLevel: requiredEducationLevelRaw as EducationLevel,
      requiredCareerLevel: requiredCareerLevelRaw as CareerLevel,
    }

    // Removed conditional category assignment as it's now handled by validation
    // if (category) {
    //   createData.category = category
    // }

    const job = await prisma.job.create({
      data: createData
    })

    // Removed notification for admins when employer creates a job as approval is not required
    // await prisma.notification.create({
    //   data: {
    //     title: 'New Job Posted',
    //     body: `${authResult.employer.companyName} posted a new job: "${title}"`,
    //     admin: true
    //   }
    // })

      console.log('Title received:', title)
      console.log('Generated slug:', slug)
     return NextResponse.json({ job })
  } catch (error) {
    console.error('Error creating job:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
