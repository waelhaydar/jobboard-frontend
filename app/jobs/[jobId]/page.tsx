import { prisma } from '../../../lib/prismaClient'
import { getEntityFromToken } from '../../../lib/auth'
import { cookies, headers } from 'next/headers'
import { notFound } from 'next/navigation'
import JobPageClient from './JobPageClient'
import { Job, Application, Employer, Candidate } from '../../../lib/types'

interface JobPageProps {
  params: {
    jobId: string // This will now be the slug
  }
}

export default async function JobPage({ params }: JobPageProps) {
  try {
    console.log(`Fetching job for slug: ${params.jobId}`)
    
    const job = await prisma.job.findFirst({
      where: { slug: params.jobId }, // Query by slug
      include: { 
        employer: {
          select: {
            id: true,
            companyName: true,
            email: true,
            imageUrl: true,
            about: true,
            approved: true
          }
        }
      } 
    })

    if (!job) {
      console.log(`Job not found for jobId: ${params.jobId}`)
      notFound()
    }

    console.log(`Job found: ${job.title}`)

    const token = cookies().get('token')?.value
    const entity = await getEntityFromToken(token)
    const isLoggedIn = !!entity
    const isEmployer = entity && entity.type === 'employer' && entity.employer?.id === job.employerId
    
    let applications = []
    if (isEmployer) {
      applications = await prisma.application.findMany({ 
        where: { jobId: job.id }, 
        include: { 
          candidate: {
            select: {
              id: true,
              email: true,
              name: true,
              mobileNumber: true,
              resumeUrl: true,
              createdAt: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      }) as Application[]
    }

    // Clean the job data for client component
    const cleanJob: Job = {
      ...job,
      createdAt: job.createdAt,
      // updatedAt: job.updatedAt?.toISOString() || null, // Removed as updatedAt is not in Job model
      employer: job.employer ? {
        ...job.employer,
        // Ensure employer data is safe to pass
      } as Employer : null
    }

    return (
      <JobPageClient
        job={cleanJob}
        isLoggedIn={isLoggedIn}
        entity={entity}
        isEmployer={isEmployer}
        applications={applications}
      />
    )
  } catch (error) {
    console.error('Error loading job page:', error)
    notFound()
  }
}