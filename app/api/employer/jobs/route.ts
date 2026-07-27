import { NextResponse } from 'next/server'
import { jobStorage } from '../../../../lib/jsonStorage'
import { authMiddleware } from '../../../../lib/authMiddleware'
import { createSlug } from '../../../../lib/utils'
import { AuthResult } from '../../../../lib/types'

export const dynamic = 'force-dynamic'

function isAuthResult(obj: any): obj is AuthResult {
  return obj && typeof obj === 'object' && 'type' in obj && 'employer' in obj
}

export async function GET(req: Request) {
  try {
    const authResult = await authMiddleware(req as any)
    
    // Check if authMiddleware returned a NextResponse (error)
    if (authResult instanceof NextResponse) {
      return authResult
    }
    
    if (!isAuthResult(authResult) || authResult.type !== 'employer' || !authResult.employer) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const allJobs = await jobStorage.findAll()
    const employerJobs = (allJobs || []).filter(job => String(job.employerId) === String(authResult.employer!.id))

    return NextResponse.json({ jobs: employerJobs })
  } catch (error) {
    console.error('Error fetching jobs:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const authResult = await authMiddleware(req as any)
    
    // Check if authMiddleware returned a NextResponse (error)
    if (authResult instanceof NextResponse) {
      return authResult
    }
    
    if (!isAuthResult(authResult) || authResult.type !== 'employer' || !authResult.employer) {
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

    // Get employer ID as string for Appwrite compatibility
    const employerId = String(authResult.employer.id)

    // IMPORTANT: Appwrite "jobs" collection schema ONLY allows these attributes:
    //   title, description, location, salary, salaryType, jobType, category,
    //   experience, employerId, status, applicationsCount, slug, endDate, createdAt
    //
    // Sending ANY field not in this list will cause Appwrite to return 500.

    const jobData: Record<string, any> = {
      title,
      description,
      slug,
      location: form.get('location')?.toString() || '',
      salary: form.get('basicMonthlySalaryUSD') ? parseInt(form.get('basicMonthlySalaryUSD') as string) : 0,
      salaryType: 'MONTHLY',
      jobType: form.get('jobType')?.toString() || 'FULL_TIME',
      category: form.get('category')?.toString() || 'FOOD_RETAIL',
      experience: form.get('experience')?.toString() || 'ENTRY_LEVEL',
      employerId,
      status: 'ACTIVE',
      applicationsCount: 0,
      endDate: twoWeeksFromNow.toISOString(),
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
