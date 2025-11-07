import { notFound, redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prismaClient'
import { getEntityFromToken } from '@/lib/auth'
import PhoenixCallClient from './PhoenixCallClient'

interface PhoenixCallPageProps {
  params: {
    callId: string
  }
}

export const dynamic = 'force-dynamic'

const sanitizeCallId = (value: string) => value.replace(/[^a-zA-Z0-9-_]/g, '')

export default async function PhoenixCallPage({ params }: PhoenixCallPageProps) {
  const callParam = sanitizeCallId(params.callId)
  if (!callParam) {
    notFound()
  }

  const interview = await prisma.interview.findFirst({
    where: {
      meetingLink: {
        endsWith: callParam,
      },
    },
    include: {
      job: { select: { title: true } },
      employer: { select: { id: true, companyName: true } },
      candidate: { select: { id: true, name: true } },
    },
  })

  if (!interview) {
    notFound()
  }

  if (interview.meetingType !== 'PHOENIX_CALL') {
    redirect(interview.meetingLink)
  }

  const token = cookies().get('token')?.value
  const entity = await getEntityFromToken(token)

  if (!entity) {
    redirect(`/auth/login?redirect=/calls/${callParam}`)
  }

  const candidateAllowed =
    entity.type === 'candidate' && interview.candidateId && entity.candidate?.id === interview.candidateId
  const employerAllowed =
    (entity.type === 'employer' || entity.type === 'employer_pending') &&
    entity.employer?.id === interview.employerId
  const adminAllowed = entity.type === 'admin'

  if (!candidateAllowed && !employerAllowed && !adminAllowed) {
    redirect('/employer')
  }

  const participantName =
    entity.type === 'candidate'
      ? entity.candidate?.name || interview.candidate?.name || 'Candidate'
      : entity.type === 'employer' || entity.type === 'employer_pending'
      ? entity.employer?.companyName || interview.employer.companyName || 'Employer'
      : 'Phoenix Moderator'

  return (
    <PhoenixCallClient
      callId={callParam}
      participantName={participantName}
      jobTitle={interview.job.title}
      companyName={interview.employer.companyName}
      scheduledFor={interview.scheduledFor.toISOString()}
    />
  )
}
