import { NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { prisma } from '../../../../lib/prismaClient'
import { authMiddleware } from '../../../../lib/authMiddleware'
import { AuthResult } from '../../../../lib/types'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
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
    const takeParam = Number(url.searchParams.get('take') ?? '50')
    const take = Number.isFinite(takeParam) ? Math.min(Math.max(Math.trunc(takeParam), 1), 200) : 50

    const cursorParam = url.searchParams.get('cursor')
    const cursor = cursorParam ? Number(cursorParam) : undefined

    const queryArgs: Prisma.NotificationFindManyArgs = {
      orderBy: { createdAt: 'desc' },
      take
    }

    if (Number.isFinite(cursor)) {
      queryArgs.skip = 1
      queryArgs.cursor = { id: Math.trunc(cursor as number) }
    }

    const notifications = await prisma.notification.findMany(queryArgs)

    const nextCursor =
      notifications.length === take ? notifications[notifications.length - 1]?.id ?? null : null

    const response = NextResponse.json(notifications)
    if (nextCursor) {
      response.headers.set('x-next-cursor', String(nextCursor))
    }
    return response
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
