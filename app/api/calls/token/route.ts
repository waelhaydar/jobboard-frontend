import { NextResponse } from 'next/server'
import { AccessToken } from 'livekit-server-sdk'
import { authMiddleware } from '@/lib/authMiddleware'
import { prisma } from '@/lib/prismaClient'

export const dynamic = 'force-dynamic'

const sanitizeCallId = (value: string) => value.replace(/[^a-zA-Z0-9-_]/g, '')

export async function POST(req: Request) {
  try {
    const authResult = await authMiddleware(req as any)
    if (authResult instanceof NextResponse) return authResult

    const authData = authResult
    if (!['candidate', 'employer', 'employer_pending', 'admin'].includes(authData.type)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json().catch(() => ({}))
    const rawCallId = typeof body.callId === 'string' ? body.callId.trim() : ''
    if (!rawCallId) {
      return NextResponse.json({ error: 'callId is required' }, { status: 400 })
    }

    const callId = sanitizeCallId(rawCallId)
    const interview = await prisma.interview.findFirst({
      where: {
        meetingLink: {
          endsWith: callId,
        },
      },
      include: {
        job: { select: { title: true } },
        employer: { select: { id: true, companyName: true } },
        candidate: { select: { id: true, name: true } },
      },
    })

    if (!interview || interview.meetingType !== 'PHOENIX_CALL') {
      return NextResponse.json({ error: 'Phoenix call not found' }, { status: 404 })
    }

    const candidateAllowed =
      authData.type === 'candidate' && interview.candidateId && authData.user?.id === interview.candidateId
    const employerAllowed =
      ['employer', 'employer_pending'].includes(authData.type) &&
      authData.employer?.id === interview.employerId
    const adminAllowed = authData.type === 'admin'

    if (!candidateAllowed && !employerAllowed && !adminAllowed) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const apiKey = process.env.LIVEKIT_API_KEY
    const apiSecret = process.env.LIVEKIT_API_SECRET
    const livekitUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL

    if (!apiKey || !apiSecret || !livekitUrl) {
      return NextResponse.json(
        { error: 'LiveKit environment variables are not configured' },
        { status: 500 }
      )
    }

    const identityBase =
      authData.type === 'candidate'
        ? `candidate-${authData.user?.id}`
        : authData.type === 'employer' || authData.type === 'employer_pending'
        ? `employer-${authData.employer?.id}`
        : `admin-${authData.admin?.id ?? 'phoenix'}`

    const participantName =
      authData.type === 'candidate'
        ? authData.user?.name || interview.candidate?.name || 'Candidate'
        : authData.type === 'employer' || authData.type === 'employer_pending'
        ? authData.employer?.companyName || interview.employer.companyName || 'Employer'
        : 'Phoenix Moderator'

    const roomName = `phoenix-${callId}`
    const token = new AccessToken(apiKey, apiSecret, {
      identity: `${identityBase}-${callId}`,
      name: participantName,
    })

    token.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    })

    const jwt = await token.toJwt()

    return NextResponse.json({
      token: jwt,
      roomName,
    })
  } catch (error) {
    console.error('Error creating LiveKit token:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
