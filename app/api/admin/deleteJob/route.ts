import { NextResponse } from 'next/server'
import { jobStorage, notificationStorage } from '../../../../lib/jsonStorage'
import { authMiddleware } from '../../../../lib/authMiddleware'

export const dynamic = 'force-dynamic'

export async function DELETE(req: Request) {
  try {
    const authResult = await authMiddleware(req as any)
    if ('status' in authResult && authResult.status === 401) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    if (authResult.type !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const url = new URL(req.url)
    const id = url.searchParams.get('id')
    if (!id) {
      return NextResponse.json({ error: 'Missing job id' }, { status: 400 })
    }

    const job = await jobStorage.findById(id)
    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 })
    }

    const success = await jobStorage.delete(id)
    if (!success) {
      return NextResponse.json({ error: 'Failed to delete job' }, { status: 500 })
    }

    await notificationStorage.create({
      title: 'Job Deleted',
      body: `Your job "${job.title}" was deleted by an administrator`,
      employerId: job.employerId,
      admin: false,
      actionUrl: '/employer',
      createdAt: new Date().toISOString(),
    })

    return NextResponse.json({ message: 'Job deleted successfully' })
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
