import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '../../../../../lib/prismaClient'
import { getEntityFromToken } from '../../../../../lib/auth'
import { cookies } from 'next/headers'
import { headers } from 'next/headers'

export async function POST(
  request: NextRequest,
  { params }: { params: { jobId: string } }
) {
  try {
    const token = cookies().get('token')?.value
    const entity = await getEntityFromToken(token)
    const isLoggedIn = !!entity

    // Only increment views for not logged-in users
    if (!isLoggedIn) {
      // Get IP address from headers
      const headersList = headers()
      const forwardedFor = headersList.get('x-forwarded-for')
      const realIp = headersList.get('x-real-ip')
      const clientIp = headersList.get('x-client-ip')
      const cfConnectingIp = headersList.get('cf-connecting-ip')

      // Use the first available IP address
      const ipAddress = forwardedFor?.split(',')[0]?.trim() ||
                       realIp ||
                       clientIp ||
                       cfConnectingIp ||
                       request.ip ||
                       'unknown'

      // Get user agent
      const userAgent = headersList.get('user-agent') || 'unknown'

      // Find job by slug first to get ID
      const job = await prisma.job.findFirst({
        where: { slug: params.jobId },
        select: { id: true }
      })

      if (job) {
        // Check if this IP has already viewed this job
        const existingView = await prisma.jobView.findUnique({
          where: {
            jobId_ipAddress: {
              jobId: job.id,
              ipAddress: ipAddress
            }
          }
        })

        if (!existingView) {
          // Create new view record
          await prisma.jobView.create({
            data: {
              jobId: job.id,
              ipAddress: ipAddress,
              userAgent: userAgent
            }
          })

          // Increment views in database
          await prisma.job.update({
            where: { id: job.id },
            data: { views: { increment: 1 } }
          })
        }
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error incrementing views:', error)
    return NextResponse.json({ error: 'Failed to increment views' }, { status: 500 })
  }
}
