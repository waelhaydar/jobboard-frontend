import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '../../../../lib/prismaClient'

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

    // First try to find by ID
    let job = await prisma.job.findUnique({
      where: {
        id: jobId
      },
      include: {
        employer: {
          select: {
            companyName: true,
            imageUrl: true,
            website: true,
            hrName: true,
            hrEmail: true,
            hrTitle: true,
            hrWhatsPhone: true
          }
        },
        applications: {
          select: {
            id: true
          }
        }
      }
    })

    // If not found by ID, try to find by slug
    if (!job) {
      job = await prisma.job.findFirst({
        where: {
          slug: jobId
        },
        include: {
          employer: {
            select: {
              companyName: true,
              imageUrl: true,
              website: true,
              hrName: true,
              hrEmail: true,
              hrTitle: true,
              hrWhatsPhone: true
            }
          },
          applications: {
            select: {
              id: true
            }
          }
        }
      })
    }

    if (!job) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      )
    }

    // Convert the job data to a plain object and format dates
    const jobData = {
      ...job,
      createdAt: job.createdAt.toISOString(),
      applicationCount: job.applications.length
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
