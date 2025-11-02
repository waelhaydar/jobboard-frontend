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
    const reason = form.get('reason')?.toString().trim()

    if (!id) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 })
    }
    if (!reason) {
      return NextResponse.json({ error: 'Rejection reason is required' }, { status: 400 })
    }
    if (reason.length > 1000) {
      return NextResponse.json({ error: 'Rejection reason must be 1000 characters or fewer' }, { status: 400 })
    }

    const employer = await prisma.employer.findUnique({ where: { id } })
    if (!employer) {
      return NextResponse.json({ error: 'Employer not found' }, { status: 404 })
    }

    await prisma.employer.update({
      where: { id },
      data: {
        approved: false,
        approvalStatus: 'rejected',
        rejectionReason: reason,
        rejectedAt: new Date(),
      },
    })

    await prisma.notification.createMany({
      data: [
        {
          title: 'Employer application rejected',
          body: `Employer "${employer.companyName}" (${employer.email}) was rejected by an administrator.`,
          admin: true,
          actionUrl: `/admin/employers/${employer.id}`,
        },
        {
          title: 'Application update',
          body: `Your employer account was rejected. Reason: ${reason}`,
          employerId: employer.id,
          admin: false,
          actionUrl: '/employer/profile',
        },
      ],
    })

    return NextResponse.redirect(
      new URL('/admin', process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'),
    )
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
