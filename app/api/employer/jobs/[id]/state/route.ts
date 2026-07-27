import { NextResponse } from 'next/server'
import { jobStorage } from '../../../../../../lib/jsonStorage'
import { authMiddleware } from '../../../../../../lib/authMiddleware'
import { AuthResult } from '../../../../../../lib/types'

export const dynamic = 'force-dynamic'

const allowedActions = new Set(['hide', 'unhide', 'archive', 'unarchive'])

function isAuthResult(obj: any): obj is AuthResult {
  return obj && typeof obj === 'object' && 'type' in obj && 'employer' in obj
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const authResult = await authMiddleware(req as any)
    if (authResult instanceof NextResponse) return authResult
    if (!isAuthResult(authResult) || authResult.type !== 'employer' || !authResult.employer) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const employerId = String(authResult.employer.id)
    const jobId = params.id
    if (!jobId) {
      return NextResponse.json({ error: 'Missing job id' }, { status: 400 })
    }

    const body = await req.json().catch(() => null)
    const action = body?.action as string | undefined

    if (!action || !allowedActions.has(action)) {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    }

    const job = await jobStorage.findById(jobId)
    if (!job || String(job.employerId) !== employerId) {
      return NextResponse.json({ error: 'Job not found or unauthorized' }, { status: 404 })
    }

    // Appwrite jobs schema only allows: status as a string field
    // isHidden, isArchived, hiddenAt, archivedAt are NOT in the schema
    let newStatus = (job.status || 'ACTIVE').toString()

    switch (action) {
      case 'hide':
        if (job.isHidden) {
          return NextResponse.json({ error: 'Job is already hidden.' }, { status: 400 })
        }
        newStatus = 'HIDDEN'
        break
      case 'unhide':
        if (!job.isHidden) {
          return NextResponse.json({ error: 'Job is not hidden.' }, { status: 400 })
        }
        newStatus = 'ACTIVE'
        break
      case 'archive':
        if (job.isArchived) {
          return NextResponse.json({ error: 'Job is already archived.' }, { status: 400 })
        }
        newStatus = 'FILLED'
        break
      case 'unarchive':
        if (!job.isArchived) {
          return NextResponse.json({ error: 'Job is not archived.' }, { status: 400 })
        }
        newStatus = 'ACTIVE'
        break
      default:
        return NextResponse.json({ error: 'Unsupported action' }, { status: 400 })
    }

    // Only update Appwrite-compatible fields
    await jobStorage.update(jobId, { status: newStatus })

    return NextResponse.json({ 
      job: {
        id: job.id,
        title: job.title,
        status: newStatus,
      }
    })
  } catch (error) {
    console.error('Error updating job state:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
