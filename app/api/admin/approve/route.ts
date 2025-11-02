import { NextResponse } from 'next/server'
import { prisma } from '../../../../lib/prismaClient'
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
    const id = Number(form.get('id')?.toString())
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

    const emp = await prisma.employer.update({
      where: { id },
      data: {
        approved: true,
        approvalStatus: 'approved',
        rejectionReason: null,
        rejectedAt: null,
      },
    })

    await prisma.notification.create({
      data: {
        title: 'Account approved',
        body: 'Congratulations! Your employer account is now approved.',
        employerId: emp.id,
        admin: false,
        actionUrl: '/employer/profile',
      },
    })
    return NextResponse.json({
      success: true,
      employerId: emp.id,
      approvalStatus: emp.approvalStatus,
    })
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
