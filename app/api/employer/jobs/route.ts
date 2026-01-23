import { NextResponse } from 'next/server'
import { jobStorage } from '../../../../lib/jsonStorage'
import { authMiddleware } from '../../../../lib/authMiddleware'
import { createSlug } from '../../../../lib/utils'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  try {
    const authResult = await authMiddleware(req as any)
    if ('status' in authResult && authResult.status === 401) return authResult
    if (authResult.type !== 'employer' || !authResult.employer) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const allJobs = await jobStorage.findAll()
    const employerJobs = allJobs.filter(job => job.employerId === authResult.employer.id)

    return NextResponse.json({ jobs: employerJobs })
  } catch (error) {
    console.error('Error fetching jobs:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: Request){
  try {
    const authResult = await authMiddleware(req as any)
    if ('status' in authResult && authResult.status === 401) return authResult
    if (authResult.type !== 'employer' || !authResult.employer) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const form = await req.formData()
    const title = form.get('title')?.toString()
    const description = form.get('description')?.toString()

    if (!title || !description) {
      return NextResponse.json({ error: 'Title and description are required' }, { status: 400 })
    }

    const slug = createSlug(title)
    const twoWeeksFromNow = new Date()
    twoWeeksFromNow.setDate(twoWeeksFromNow.getDate() + 14)

    const jobData = {
      title,
      slug: slug,
      description,
      jobIntro: form.get('jobIntro')?.toString() || '',
      keyResponsibilities: form.get('keyResponsibilities')?.toString() || '',
      requirements: form.get('requirements')?.toString() || '',
      location: form.get('location')?.toString() || '',
      jobType: form.get('jobType')?.toString() || 'FULL_TIME',
      salary: form.get('basicMonthlySalaryUSD') ? parseInt(form.get('basicMonthlySalaryUSD') as string) : 0,
      salaryType: 'MONTHLY',
      salaryRange: null,
      vacancies: form.get('vacancies') ? parseInt(form.get('vacancies') as string) : 1,
      experience: form.get('experience')?.toString() || 'ENTRY_LEVEL',
      applicantLimit: 100,
      applicationsCount: 0,
      endDate: twoWeeksFromNow.toISOString(),
      employerId: authResult.employer.id,
      hiringFrom: form.get('hiringFrom')?.toString() || '',
      basicMonthlySalaryUSD: form.get('basicMonthlySalaryUSD') ? parseInt(form.get('basicMonthlySalaryUSD') as string) : null,
      transportation: form.get('transportation')?.toString() === 'true',
      accommodation: form.get('accommodation')?.toString() === 'true',
      freeMeals: form.get('freeMeals')?.toString() === 'true',
      bonuses: form.get('bonuses')?.toString() === 'true',
      companyCar: form.get('companyCar')?.toString() === 'true',
      visaProvided: form.get('visaProvided')?.toString() === 'true',
      annualTicket: form.get('annualTicket')?.toString() === 'true',
      category: form.get('category')?.toString() || 'FOOD_RETAIL',
      requiredYearsExperience: form.get('requiredYearsExperience') ? parseInt(form.get('requiredYearsExperience') as string) : 0,
      requiredEducationLevel: form.get('requiredEducationLevel')?.toString() || 'HIGH_SCHOOL',
      requiredCareerLevel: form.get('requiredCareerLevel')?.toString() || 'ENTRY_LEVEL',
      status: 'ACTIVE',
      isHidden: false,
      isArchived: false,
      createdAt: new Date().toISOString(),
    }

    const job = await jobStorage.create(jobData)

    console.log('Title received:', title)
    console.log('Generated slug:', slug)
    return NextResponse.json({ job })
  } catch (error) {
    console.error('Error creating job:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}