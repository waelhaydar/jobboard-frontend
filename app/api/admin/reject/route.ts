import { NextResponse } from 'next/server'
import { employerStorage, notificationStorage } from '../../../../lib/jsonStorage'
import { authMiddleware } from '../../../../lib/authMiddleware'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  try {
    const authResult = await authMiddleware(req as any)
    if (authResult instanceof NextResponse) return authResult
    if (authResult.type !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const form = await req.formData()
    const idValue = form.get('id')?.toString().trim()
    const reason = form.get('reason')?.toString().trim()

    if (!idValue) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 })
    }
    if (!reason) {
      return NextResponse.json({ error: 'Rejection reason is required' }, { status: 400 })
    }
    if (reason.length > 1000) {
      return NextResponse.json({ error: 'Rejection reason must be 1000 characters or fewer' }, { status: 400 })
    }

    const employer = await employerStorage.findById(idValue)
    if (!employer) {
      return NextResponse.json({ error: 'Employer not found' }, { status: 404 })
    }

    const updatedEmployer = {
      ...employer,
      approved: false,
      approvalStatus: 'rejected',
      rejectionReason: reason,
      rejectedAt: new Date().toISOString(),
    }
    
    await employerStorage.update(idValue, updatedEmployer)

    await notificationStorage.create({
      title: 'Employer application rejected',
      body: `Employer "${employer.companyName}" (${employer.email}) was rejected by an administrator.`,
      admin: true,
      actionUrl: `/admin/employers/${employer.id}`,
      createdAt: new Date().toISOString(),
    })
    
    await notificationStorage.create({
      title: 'Application update',
      body: `Your employer account was rejected. Reason: ${reason}`,
      employerId: employer.id,
      admin: false,
      actionUrl: '/employer/profile',
      createdAt: new Date().toISOString(),
    })

    return NextResponse.redirect(
      new URL('/admin', process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'),
    )
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
