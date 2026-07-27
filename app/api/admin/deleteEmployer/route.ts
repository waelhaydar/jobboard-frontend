import { NextResponse } from 'next/server'
import { employerStorage, notificationStorage } from '../../../../lib/jsonStorage'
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
    const idParam = url.searchParams.get('id')
    if (!idParam) {
      return NextResponse.json({ error: 'Missing employer id' }, { status: 400 })
    }
    const employerIdValue = idParam.trim()

    if (!employerIdValue) {
      return NextResponse.json({ error: 'Invalid employer id' }, { status: 400 })
    }

    const employer = await employerStorage.findById(employerIdValue)
    if (!employer) {
      return NextResponse.json({ error: 'Employer not found' }, { status: 404 })
    }

    const success = await employerStorage.delete(employerIdValue)
    if (!success) {
      return NextResponse.json({ error: 'Failed to delete employer' }, { status: 500 })
    }

    await notificationStorage.create({
      title: 'Employer Deleted',
      body: `Employer "${employer.companyName}" was deleted by an administrator`,
      admin: true,
      actionUrl: '/admin/employers',
      createdAt: new Date().toISOString(),
    })

    return NextResponse.json({ message: 'Employer deleted successfully' })
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
