import { NextResponse } from 'next/server'
import { prisma } from '../../../../lib/prismaClient'
import { authMiddleware } from '../../../../lib/authMiddleware'
import { AuthResult } from '../../../../lib/types'

export const dynamic = 'force-dynamic'

export async function DELETE(req: Request) {
  try {
    const authResult = await authMiddleware(req as any)
    if (authResult instanceof NextResponse) {
      return authResult
    }
    const { type } = authResult as AuthResult
    if (type !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const url = new URL(req.url)
    const idParam = url.searchParams.get('id')
    if (!idParam) {
      return NextResponse.json({ error: 'Missing notification id' }, { status: 400 })
    }
    const id = Number(idParam)
    if (!Number.isFinite(id)) {
      return NextResponse.json({ error: 'Invalid notification id' }, { status: 400 })
    }

    await prisma.notification.delete({ where: { id: Math.trunc(id) } })

    return NextResponse.json({ message: 'Notification deleted successfully' })
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
