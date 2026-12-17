import { NextRequest, NextResponse } from 'next/server'
import { jobStorage, applicationStorage, notificationStorage } from '../../../../../lib/jsonStorage'
import { authMiddleware } from '../../../../../lib/authMiddleware'
import { AuthResult } from '../../../../../lib/types'

export const dynamic = 'force-dynamic'

function isAuthResult(obj: any): obj is AuthResult {
  return obj && typeof obj === 'object' && 'type' in obj && 'employer' in obj
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const authResult = await authMiddleware(request)
    if (authResult instanceof NextResponse) return authResult
    if (!isAuthResult(authResult) || authResult.type !== 'employer' || !authResult.employer) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const employerId = String(authResult.employer.id)
    const jobId = params.id
    if (!jobId) {
      return NextResponse.json({ error: 'Invalid job ID' }, { status: 400 })
    }

    const job = await jobStorage.findById(jobId)
    if (!job || String(job.employerId) !== employerId) {
      return NextResponse.json({ error: 'Job not found or unauthorized' }, { status: 404 })
    }

    const formData = await request.formData()
    const title = formData.get('title') as string
    const description = formData.get('description') as string

    if (!title || !description) {
      return NextResponse.json({ error: 'Title and description are required' }, { status: 400 })
    }

    const updatedJob: Record<string, any> = {
      ...job,
      title,
      description,
      jobIntro: formData.get('jobIntro')?.toString() ?? job.jobIntro ?? '',
      keyResponsibilities: formData.get('keyResponsibilities')?.toString() ?? job.keyResponsibilities ?? '',
      requirements: formData.get('requirements')?.toString() ?? job.requirements ?? '',
      location: (formData.get('location') as string) || job.location || '',
      jobType: (formData.get('jobType') as string) || job.jobType || 'FULL_TIME',
      category: (formData.get('category') as string) || job.category || 'FOOD_RETAIL',
      basicMonthlySalaryUSD: formData.get('basicMonthlySalaryUSD') ? parseInt(formData.get('basicMonthlySalaryUSD') as string) : (job.basicMonthlySalaryUSD || 0),
      salary: formData.get('basicMonthlySalaryUSD') ? parseInt(formData.get('basicMonthlySalaryUSD') as string) : (job.salary || 0),
      transportation: formData.get('transportation') === 'true',
      accommodation: formData.get('accommodation') === 'true',
      freeMeals: formData.get('freeMeals') === 'true',
      bonuses: formData.get('bonuses') === 'true',
      companyCar: formData.get('companyCar') === 'true',
      visaProvided: formData.get('visaProvided') === 'true',
      annualTicket: formData.get('annualTicket') === 'true',
    }

    await jobStorage.update(jobId, updatedJob)

    return NextResponse.json({ message: 'Job updated successfully', job: updatedJob })
  } catch (error) {
    console.error('Error updating job:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const authResult = await authMiddleware(request)
    if (authResult instanceof NextResponse) return authResult
    if (!isAuthResult(authResult) || authResult.type !== 'employer' || !authResult.employer) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const employerId = String(authResult.employer.id)
    const jobId = params.id
    if (!jobId) {
      return NextResponse.json({ error: 'Invalid job ID' }, { status: 400 })
    }

    const job = await jobStorage.findById(jobId)
    if (!job || String(job.employerId) !== employerId) {
      return NextResponse.json({ error: 'Job not found or unauthorized' }, { status: 404 })
    }

    // Delete related applications first
    const allApplications = await applicationStorage.findAll()
    const jobApplications = (allApplications || []).filter((app: any) => app.jobId === jobId)
    for (const app of jobApplications) {
      await applicationStorage.delete(app.id)
    }

    // Delete related notifications
    const allNotifications = await notificationStorage.findAll()
    const jobNotifications = (allNotifications || []).filter((notif: any) => notif.jobId === jobId)
    for (const notif of jobNotifications) {
      await notificationStorage.delete(notif.id)
    }

    // Delete the job
    await jobStorage.delete(jobId)

    return NextResponse.json({ message: 'Job deleted successfully' })
  } catch (error) {
    console.error('Error deleting job:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
