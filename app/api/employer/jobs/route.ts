import { NextResponse } from 'next/server'
import { prisma } from '../../../../lib/prismaClient'
import { authMiddleware } from '../../../../lib/authMiddleware'
import { createSlug } from '../../../../lib/utils'
import { JobType, JobCategory } from '@prisma/client'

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
        slug: true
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
    const hiringFrom = form.get('hiringFrom')?.toString()
    const basicMonthlySalaryUSD = form.get('basicMonthlySalaryUSD')?.toString()
    const transportation = form.get('transportation')?.toString() === 'true'
    const accommodation = form.get('accommodation')?.toString() === 'true'
    const freeMeals = form.get('freeMeals')?.toString() === 'true'
    const bonuses = form.get('bonuses')?.toString() === 'true'
    const companyCar = form.get('companyCar')?.toString() === 'true'

    const validJobCategories = Object.values(JobCategory);
    const validatedCategory = category && validJobCategories.includes(category as JobCategory) ? category as JobCategory : JobCategory.FOOD_RETAIL;

    if (!title || !description) {
      return NextResponse.json({ error: 'Title and description are required' }, { status: 400 })
    }

    const slug = createSlug(title)
    const twoWeeksFromNow = new Date()
    twoWeeksFromNow.setDate(twoWeeksFromNow.getDate() + 14)

    const createData: any = {
      title,
      slug: slug,
      description,
      jobIntro,
      keyResponsibilities,
      requirements,
      location,
      jobType: jobType as JobType,
      salary: basicMonthlySalaryUSD ? parseInt(basicMonthlySalaryUSD) : 0,
      salaryType: 'MONTHLY',
      salaryRange: null,
      vacancies: 1,
      experience: 'ENTRY_LEVEL',
      applicantLimit: 100,
      applicationsCount: 0,
      endDate: twoWeeksFromNow,
      employerId: authResult.employer.id,
      hiringFrom,
      basicMonthlySalaryUSD: basicMonthlySalaryUSD ? parseInt(basicMonthlySalaryUSD) : null,
      transportation,
      accommodation,
      freeMeals,
      bonuses,
      companyCar,
      category: validatedCategory || JobCategory.FOOD_RETAIL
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
