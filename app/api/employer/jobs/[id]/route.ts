import { NextRequest, NextResponse } from 'next/server'
import { jobStorage, applicationStorage, notificationStorage } from '../../../../../lib/jsonStorage'
import { verifyToken } from '../../../../../lib/auth'

export const dynamic = 'force-dynamic'

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.cookies.get('token')?.value
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const data = verifyToken(token)
    if (!data || data.type !== 'employer') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const jobId = params.id
    if (!jobId) {
      return NextResponse.json({ error: 'Invalid job ID' }, { status: 400 })
    }

    const job = await jobStorage.findById(jobId)
    if (!job || job.employerId !== data.id) {
      return NextResponse.json({ error: 'Job not found or unauthorized' }, { status: 404 })
    }

    const formData = await request.formData()
    const title = formData.get('title') as string
    const description = formData.get('description') as string

    if (!title || !description) {
      return NextResponse.json({ error: 'Title and description are required' }, { status: 400 })
    }

    // Update job with basic fields
    const updatedJob = {
      ...job,
      title,
      description,
      jobIntro: formData.get('jobIntro') as string || job.jobIntro,
      keyResponsibilities: formData.get('keyResponsibilities') as string || job.keyResponsibilities,
      requirements: formData.get('requirements') as string || job.requirements,
      location: formData.get('location') as string || job.location,
      jobType: formData.get('jobType') as string || job.jobType,
      category: formData.get('category') as string || job.category,
      basicMonthlySalaryUSD: formData.get('basicMonthlySalaryUSD') ? parseInt(formData.get('basicMonthlySalaryUSD') as string) : job.basicMonthlySalaryUSD,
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
    const token = request.cookies.get('token')?.value
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const data = verifyToken(token)
    if (!data || data.type !== 'employer') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const jobId = params.id
    if (!jobId) {
      return NextResponse.json({ error: 'Invalid job ID' }, { status: 400 })
    }

    const job = await jobStorage.findById(jobId)
    if (!job || job.employerId !== data.id) {
      return NextResponse.json({ error: 'Job not found or unauthorized' }, { status: 404 })
    }

    // Delete related applications first
    const allApplications = await applicationStorage.findAll()
    const jobApplications = allApplications.filter(app => app.jobId === jobId)
    for (const app of jobApplications) {
      await applicationStorage.delete(app.id)
    }

    // Delete related notifications
    const allNotifications = await notificationStorage.findAll()
    const jobNotifications = allNotifications.filter(notif => notif.jobId === jobId)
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