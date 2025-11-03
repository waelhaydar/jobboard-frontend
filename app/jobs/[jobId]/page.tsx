import { prisma } from '../../../lib/prismaClient'
import { getEntityFromToken } from '../../../lib/auth'
import { cookies } from 'next/headers'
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
      select: {
        id: true,
        title: true,
        description: true,
        jobIntro: true,
        keyResponsibilities: true,
        requirements: true,
        location: true,
        jobType: true,
        experience: true,
        category: true,
        requiredYearsExperience: true,
        requiredEducationLevel: true,
        requiredCareerLevel: true,
        hiringFrom: true,
        hiringForCompany: true,
        basicMonthlySalaryUSD: true,
        transportation: true,
        accommodation: true,
        freeMeals: true,
        bonuses: true,
        companyCar: true,
        status: true,
        slug: true,
        createdAt: true,
        endDate: true,
        views: true,
        employerId: true,
        employer: {
          select: {
            id: true,
            companyName: true,
            email: true,
            imageUrl: true,
                        companyDescription: true,
            approved: true,
            type: true
          }
        }
      }
    })

    if (!job) {
      console.log(`Job not found for jobId: ${params.jobId}`)
      notFound()
    }

    console.log(`Job found: ${job.title}`)

    // Check if job has expired and update status if needed
    let finalJob = job
    if (job.endDate && new Date(job.endDate) < new Date() && job.status === 'ACTIVE') {
      await prisma.job.update({
        where: { id: job.id },
        data: { status: 'CLOSED' }
      })
      // Re-fetch job with updated status
      const updatedJob = await prisma.job.findFirst({
        where: { slug: params.jobId },
        select: {
          id: true,
          title: true,
          description: true,
          jobIntro: true,
          keyResponsibilities: true,
          requirements: true,
          location: true,
          jobType: true,
          experience: true,
          category: true,
          requiredYearsExperience: true,
          requiredEducationLevel: true,
          requiredCareerLevel: true,
          hiringFrom: true,
          hiringForCompany: true,
          basicMonthlySalaryUSD: true,
          transportation: true,
          accommodation: true,
          freeMeals: true,
          bonuses: true,
          companyCar: true,
          status: true,
          slug: true,
          createdAt: true,
          endDate: true,
          views: true,
          employerId: true,
          employer: {
            select: {
              id: true,
            companyName: true,
            email: true,
            imageUrl: true,
                            companyDescription: true,
            approved: true,
            type: true
            }
          }
        }
      })
      if (updatedJob) {
        finalJob = updatedJob
      }
    }

    const token = cookies().get('token')?.value
    const entity = await getEntityFromToken(token)
    const isLoggedIn = !!entity

    // Increment job views only for not logged-in users and only once per visit
    let updatedJob = finalJob
    if (!isLoggedIn) {
      const cookieName = `viewed_job_${job.id}`
      const viewedCookie = cookies().get(cookieName)?.value
      if (!viewedCookie) {
        // Call API route to increment views
        try {
          await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/jobs/${params.jobId}/increment-views`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
          })
          // Re-fetch job to get updated views
          updatedJob = await prisma.job.findFirst({
            where: { slug: params.jobId },
            select: {
              id: true,
              title: true,
              description: true,
              jobIntro: true,
              keyResponsibilities: true,
              requirements: true,
              location: true,
              jobType: true,
              experience: true,
              category: true,
              requiredYearsExperience: true,
              requiredEducationLevel: true,
              requiredCareerLevel: true,
              hiringFrom: true,
              hiringForCompany: true,
              basicMonthlySalaryUSD: true,
              transportation: true,
              accommodation: true,
              freeMeals: true,
              bonuses: true,
              companyCar: true,
              status: true,
              slug: true,
              createdAt: true,
              endDate: true,
              views: true,
              employerId: true,
              employer: {
                select: {
                  id: true,
                companyName: true,
                email: true,
                imageUrl: true,
                                    companyDescription: true,
                approved: true,
                type: true
                }
              }
            }
          }) as typeof job
        } catch (error) {
          console.error('Error incrementing views:', error)
        }
      }
    }

    const isEmployer = entity && entity.type === 'employer' && entity.employer?.id === updatedJob.employerId

    // Always fetch application count for statistics
    const applicationCount = await prisma.application.count({
      where: { jobId: updatedJob.id }
    })

    let applications = []
    if (isEmployer) {
      applications = await prisma.application.findMany({
        where: { jobId: updatedJob.id },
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
    const cleanJob: Job = updatedJob as Job

    // Fetch related jobs from the same category, excluding the current job
    const relatedJobs = await prisma.job.findMany({
      where: {
        category: updatedJob.category,
        id: { not: updatedJob.id }, // Exclude the current job
        status: 'ACTIVE', // Only show active jobs
      },
      select: {
        id: true,
        title: true,
        slug: true,
        location: true,
        jobType: true,
        basicMonthlySalaryUSD: true,
        createdAt: true,
        employer: {
          select: {
            companyName: true,
            imageUrl: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 3, // limit to three related jobs
    }) as Job[]

    return (
      <JobPageClient
        job={{ ...cleanJob, applicationsCount: applicationCount }}
        isLoggedIn={isLoggedIn}
        entity={entity}
        isEmployer={isEmployer}
        applications={applications}
        relatedJobs={relatedJobs}
      />
    )
  } catch (error) {
    console.error('Error loading job page:', error)
    notFound()
  }
}
