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
    if (!idValue) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

    const emp = await employerStorage.findById(idValue)
    if (!emp) return NextResponse.json({ error: 'Employer not found' }, { status: 404 })

    const updatedEmp = {
      ...emp,
      approved: true,
      approvalStatus: 'approved',
      rejectionReason: null,
      rejectedAt: null,
    }
    
    await employerStorage.update(idValue, updatedEmp)

    await notificationStorage.create({
      title: 'Account approved',
      body: 'Congratulations! Your employer account is now approved.',
      employerId: emp.id,
      admin: false,
      actionUrl: '/employer/profile',
      createdAt: new Date().toISOString(),
    })
    
    return NextResponse.json({
      success: true,
      employerId: emp.id,
      approvalStatus: updatedEmp.approvalStatus,
    })
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
