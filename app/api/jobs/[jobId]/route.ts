import { NextRequest, NextResponse } from 'next/server'
import { jobStorage, employerStorage } from '../../../../lib/jsonStorage'

export async function GET(
  request: NextRequest,
  { params }: { params: { jobId: string } }
) {
  try {
    const jobId = params.jobId

    if (!jobId) {
      return NextResponse.json(
        { error: 'Job ID is required' },
        { status: 400 }
      )
    }

    // Try to find job by ID first, then by slug
    let job = await jobStorage.findById(jobId)
    
    if (!job) {
      // If not found by ID, try to find by slug
      const allJobs = await jobStorage.findAll()
      job = allJobs.find(j => j.slug === jobId)
    }
    
    if (!job) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      )
    }

    const employer = await employerStorage.findById(job.employerId)
    const jobData = {
      ...job,
      employer: employer ? {
        companyName: employer.companyName,
        imageUrl: employer.imageUrl,
        website: employer.website,
        hrName: employer.hrName,
        hrEmail: employer.hrEmail,
        hrTitle: employer.hrTitle,
        hrWhatsPhone: employer.hrWhatsPhone
      } : null,
      applicationCount: 0
    }

    return NextResponse.json(jobData)
  } catch (error) {
    console.error('Error fetching job:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
