import { jobStorage, employerStorage, applicationStorage } from '../../../lib/jsonStorage'
import { verifyToken } from '../../../lib/auth'
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import JobPageClient from './JobPageClient'
import { Job, Application, Employer, Candidate } from '../../../lib/types'

interface JobPageProps {
  params: {
    jobId: string
  }
}

export default async function JobPage({ params }: JobPageProps) {
  try {
    console.log(`Fetching job for slug: ${params.jobId}`)

    const [jobs, employers, applications] = await Promise.all([
      jobStorage.findAll(),
      employerStorage.findAll(),
      applicationStorage.findAll()
    ])

    const job = jobs.find(j => j.slug === params.jobId || j.id === params.jobId)

    if (!job) {
      console.log(`Job not found for jobId: ${params.jobId}`)
      notFound()
    }

    console.log(`Job found: ${job.title}`)

    const token = cookies().get('token')?.value
    const data = verifyToken(token)
    let entity = null

    if (data) {
      if (data.type === 'admin') {
        entity = { type: 'admin', admin: { id: String(data.id) } }
      } else if (data.type === 'employer') {
        // Appwrite IDs are strings, so compare as strings
        const employer = employers.find(e => String(e.id) === String(data.id))
        entity = { type: 'employer', employer }
      } else if (data.type === 'candidate') {
        entity = { type: 'candidate', candidate: { id: String(data.id) } }
      }
    }

    const isLoggedIn = !!entity

    // Compare employer IDs as strings (Appwrite stores IDs as strings)
    const employerIdFromToken = entity?.employer?.id
    const isOwner = entity && entity.type === 'employer' && String(employerIdFromToken) === String(job.employerId)
    const isAdmin = entity?.type === 'admin'
    const canViewRestrictedJob = isOwner || isAdmin

    if ((job.isHidden || job.isArchived) && !canViewRestrictedJob) {
      notFound()
    }

    const isEmployer = Boolean(isOwner)
    const canViewApplications = isOwner || isAdmin

    // Get application count
    const jobApplications = applications.filter(app => String(app.jobId) === String(job.id))
    const applicationCount = jobApplications.length

    let jobApplicationsWithCandidates = []
    if (canViewApplications) {
      jobApplicationsWithCandidates = jobApplications.map(app => ({
        ...app,
        candidate: {
          id: app.candidateId,
          email: app.extractedEmail || 'candidate@email.com',
          name: app.extractedName || 'Candidate Name',
          mobileNumber: app.extractedPhone || '+1-555-0000',
          resumeUrl: app.resumePath,
          createdAt: app.createdAt
        }
      }))
    }

    // Get employer info (compare as strings)
    const employer = employers.find(e => String(e.id) === String(job.employerId))
    const jobWithEmployer = {
      ...job,
      employer: employer || { companyName: 'Unknown Company', imageUrl: null }
    }

    // Get related jobs
    const relatedJobs = jobs
      .filter(j =>
        j.category === job.category &&
        String(j.id) !== String(job.id) &&
        j.status === 'ACTIVE' &&
        !j.isHidden &&
        !j.isArchived
      )
      .slice(0, 3)
      .map(j => ({
        ...j,
        employer: employers.find(e => String(e.id) === String(j.employerId)) || { companyName: 'Unknown Company', imageUrl: null }
      }))

    return (
      <JobPageClient
        job={{ ...jobWithEmployer, applicationsCount: applicationCount }}
        isLoggedIn={isLoggedIn}
        entity={entity}
        isEmployer={isEmployer}
        applications={jobApplicationsWithCandidates}
        relatedJobs={relatedJobs}
      />
    )
  } catch (error) {
    console.error('Error loading job page:', error)
    notFound()
  }
}
