import { NextResponse } from 'next/server'
import { prisma } from '../../../../lib/prismaClient'
import { authMiddleware } from '../../../../lib/authMiddleware'
export const dynamic = 'force-dynamic'
export async function POST(req: Request){
  try {
    const authResult = await authMiddleware(req as any)
    if (authResult instanceof NextResponse) return authResult
    if (authResult.type !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const form = await req.formData()
    const id = Number(form.get('id')?.toString())
    if(!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })
    const employer = await prisma.employer.findUnique({ where: { id } })
    if(!employer){
      return NextResponse.json({ error: 'Employer not found' }, { status: 404 })
    }

    await prisma.employer.delete({ where: { id } })

    await prisma.notification.create({
      data: {
        title: 'Employer application rejected',
        body: `Employer "${employer.companyName}" (${employer.email}) was rejected and removed.`,
        admin: true
      }
    })
    return NextResponse.redirect(new URL('/admin', process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'))
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
