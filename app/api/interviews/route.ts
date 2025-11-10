import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prismaClient'
import { authMiddleware } from '@/lib/authMiddleware'
import { InterviewStatus, InterviewType } from '@prisma/client'
import { randomUUID } from 'crypto'

export const dynamic = 'force-dynamic'

const buildPhoenixLink = (slug: string) => {
  const base =
    process.env.NEXT_PUBLIC_SCREENING_BASE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    'https://phoenixhired.com'

  const normalizedBase = base.endsWith('/') ? base.slice(0, -1) : base
  return `${normalizedBase}/calls/${slug}`
}

const extractCallId = (link?: string | null) => {
  if (!link) return null
  try {
    const url = new URL(link)
    const parts = url.pathname.split('/').filter(Boolean)
    return parts[1] || parts[0] || null
  } catch {
    const segments = link.split('/').filter(Boolean)
    return segments.at(-1) ?? null
  }
}

const serializeInterview = (interview: any) => ({
  id: interview.id,
  applicationId: interview.applicationId,
  employerId: interview.employerId,
  candidateId: interview.candidateId,
  jobId: interview.jobId,
  scheduledFor: interview.scheduledFor,
  durationMinutes: interview.durationMinutes,
  meetingType: interview.meetingType,
  meetingLink: interview.meetingLink,
  agenda: interview.agenda,
  status: interview.status,
  createdAt: interview.createdAt,
  updatedAt: interview.updatedAt,
})

export async function GET(req: Request) {
  try {
    const authResult = await authMiddleware(req as any)
    if (authResult instanceof NextResponse) return authResult
    const authData = authResult

    if (authData.type !== 'employer') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const applicationId = searchParams.get('applicationId')

    if (!applicationId) {
      return NextResponse.json({ error: 'Missing applicationId' }, { status: 400 })
    }

    const parsedApplicationId = Number(applicationId)
    if (Number.isNaN(parsedApplicationId)) {
      return NextResponse.json({ error: 'Invalid applicationId' }, { status: 400 })
    }

    const application = await prisma.application.findUnique({
      where: { id: parsedApplicationId },
    })

    if (!application || application.employerId !== authData.employer.id) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 })
    }

    const interview = await prisma.interview.findUnique({
      where: { applicationId: application.id },
    })

    if (!interview) {
      return NextResponse.json({ interview: null })
    }

    return NextResponse.json({ interview: serializeInterview(interview) })
  } catch (error) {
    console.error('Error fetching interview:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const authResult = await authMiddleware(req as any)
    if (authResult instanceof NextResponse) return authResult
    const authData = authResult

    if (authData.type !== 'employer') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const {
      applicationId,
      scheduledFor,
      durationMinutes,
      meetingType = InterviewType.TEAMS,
      meetingLink,
      agenda,
    } = body

    if (!applicationId || !scheduledFor) {
      return NextResponse.json(
        { error: 'applicationId and scheduledFor are required' },
        { status: 400 }
      )
    }

    const parsedDate = new Date(scheduledFor)
    if (Number.isNaN(parsedDate.getTime())) {
      return NextResponse.json({ error: 'Invalid scheduledFor date' }, { status: 400 })
    }

    const normalizedDuration =
      typeof durationMinutes === 'number' && durationMinutes > 0 ? durationMinutes : 30

    const incomingType =
      typeof meetingType === 'string'
        ? (meetingType.toUpperCase() as InterviewType)
        : InterviewType.TEAMS

    const normalizedType = Object.values(InterviewType).includes(incomingType)
      ? incomingType
      : InterviewType.TEAMS

    const parsedApplicationId = Number(applicationId)
    if (Number.isNaN(parsedApplicationId)) {
      return NextResponse.json({ error: 'Invalid applicationId' }, { status: 400 })
    }

    const application = await prisma.application.findUnique({
      where: { id: parsedApplicationId },
      include: { candidate: true, job: true },
    })

    if (!application || application.employerId !== authData.employer.id) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 })
    }

    if (application.status !== 'ACCEPTED') {
      return NextResponse.json(
        { error: 'Only shortlisted applications can be scheduled' },
        { status: 400 }
      )
    }

    const existingInterview = await prisma.interview.findUnique({
      where: { applicationId: application.id },
    })

    let normalizedLink = typeof meetingLink === 'string' ? meetingLink.trim() : ''
    let finalLink = normalizedLink
    let phoenixCallId = extractCallId(existingInterview?.meetingLink)

    if (normalizedType === InterviewType.TEAMS) {
      if (!normalizedLink) {
        return NextResponse.json(
          { error: 'Microsoft Teams meetings require a meeting link' },
          { status: 400 }
        )
      }
      finalLink = normalizedLink
      phoenixCallId = null
    } else {
      const callId = phoenixCallId ?? randomUUID()
      finalLink = buildPhoenixLink(callId)
      phoenixCallId = callId
    }

    const interview = await prisma.interview.upsert({
      where: { applicationId: application.id },
      update: {
        scheduledFor: parsedDate,
        durationMinutes: normalizedDuration,
        meetingType: normalizedType,
        meetingLink: finalLink,
        agenda: agenda?.trim() || null,
        status: InterviewStatus.SCHEDULED,
      },
      create: {
        applicationId: application.id,
        employerId: authData.employer.id,
        candidateId: application.candidateId,
        jobId: application.jobId,
        scheduledFor: parsedDate,
        durationMinutes: normalizedDuration,
        meetingType: normalizedType,
        meetingLink: finalLink,
        agenda: agenda?.trim() || null,
        status: InterviewStatus.SCHEDULED,
      },
    })

    const notifications = []
    const candidateActionUrl =
      normalizedType === InterviewType.PHOENIX_CALL ? finalLink : '/candidate/profile'

    if (application.candidateId) {
      notifications.push({
        title: 'Interview Scheduled',
        body: `Your interview for ${application.job.title} is scheduled on ${parsedDate.toLocaleString()}.`,
        candidateId: application.candidateId,
        jobId: application.jobId,
        actionUrl: candidateActionUrl,
      })
    }

    notifications.push({
      title: 'Interview Scheduled',
      body: `Interview for ${application.job.title} locked in on ${parsedDate.toLocaleString()}.`,
      employerId: authData.employer.id,
      jobId: application.jobId,
      actionUrl: `/employer/${encodeURIComponent(application.job.title)}`,
    })

    await prisma.notification.createMany({
      data: notifications,
    })

    return NextResponse.json({ interview: serializeInterview(interview) })
  } catch (error) {
    console.error('Error scheduling interview:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
