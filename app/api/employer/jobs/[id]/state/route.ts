import { NextResponse } from 'next/server'
import { prisma } from '../../../../../../lib/prismaClient'
import { authMiddleware } from '../../../../../../lib/authMiddleware'
import { JobStatus } from '@prisma/client'

export const dynamic = 'force-dynamic'

const allowedActions = new Set(['hide', 'unhide', 'archive', 'unarchive'])

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const authResult = await authMiddleware(req as any)
  if (authResult instanceof NextResponse) return authResult

  if (authResult.type !== 'employer' || !authResult.employer) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const jobId = params.id
  if (!jobId) {
    return NextResponse.json({ error: 'Missing job id' }, { status: 400 })
  }

  const body = await req.json().catch(() => null)
  const action = body?.action as string | undefined

  if (!action || !allowedActions.has(action)) {
    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  }

  const job = await prisma.job.findUnique({
    where: { id: jobId },
    select: {
      id: true,
      employerId: true,
      status: true,
      isHidden: true,
      isArchived: true,
      hiddenAt: true,
    },
  })

  if (!job || job.employerId !== authResult.employer.id) {
    return NextResponse.json({ error: 'Job not found or unauthorized' }, { status: 404 })
  }

  const now = new Date()
  let data: Record<string, any> = {}

  switch (action) {
    case 'hide':
      if (job.isHidden) {
        return NextResponse.json({ error: 'Job is already hidden.' }, { status: 400 })
      }
      data = { isHidden: true, hiddenAt: now }
      break
    case 'unhide':
      if (!job.isHidden) {
        return NextResponse.json({ error: 'Job is not hidden.' }, { status: 400 })
      }
      data = { isHidden: false, hiddenAt: null }
      break
    case 'archive':
      if (job.isArchived) {
        return NextResponse.json({ error: 'Job is already archived.' }, { status: 400 })
      }
      data = {
        isArchived: true,
        archivedAt: now,
        status: JobStatus.FILLED,
        isHidden: true,
        hiddenAt: job.hiddenAt ?? now,
      }
      break
    case 'unarchive':
      if (!job.isArchived) {
        return NextResponse.json({ error: 'Job is not archived.' }, { status: 400 })
      }
      data = {
        isArchived: false,
        archivedAt: null,
        status: job.status === JobStatus.FILLED ? JobStatus.ACTIVE : job.status,
        isHidden: false,
        hiddenAt: null,
      }
      break
    default:
      return NextResponse.json({ error: 'Unsupported action' }, { status: 400 })
  }

  const updatedJob = await prisma.job.update({
    where: { id: jobId },
    data,
    select: {
      id: true,
      title: true,
      isHidden: true,
      isArchived: true,
      status: true,
      archivedAt: true,
      hiddenAt: true,
    },
  })

  return NextResponse.json({ job: updatedJob })
}
