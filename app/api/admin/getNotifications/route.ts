import { NextResponse } from 'next/server'
import { notificationStorage } from '../../../../lib/jsonStorage'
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

    const notifications = await notificationStorage.findAll()
    const sortedNotifications = notifications
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, take)

    const response = NextResponse.json(sortedNotifications)
    return response
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
