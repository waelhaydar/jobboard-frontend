import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '../../../lib/prismaClient'

export const dynamic = 'force-dynamic'

const MAX_ITEMS = 10

const normalizeAudience = (value: string | null): 'ALL' | 'CANDIDATES' | 'EMPLOYERS' => {
  if (!value) return 'ALL'
  const upper = value.toUpperCase()
  return upper === 'EMPLOYERS' || upper === 'CANDIDATES' ? (upper as any) : 'ALL'
}

export async function GET(req: NextRequest) {
  try {
    const audience = normalizeAudience(req.nextUrl.searchParams.get('audience'))
    const displayPosition = req.nextUrl.searchParams.get('displayPosition')
    const audienceFilter =
      audience === 'ALL'
        ? (['ALL'] as const)
        : ([audience, 'ALL'] as const)

    const whereClause: any = {
      active: true,
      targetAudience: { in: [...audienceFilter] },
    }

    if (displayPosition) {
      whereClause.displayPosition = displayPosition
    }

    const newsItems = await prisma.newsItem.findMany({
      where: whereClause,
      orderBy: [{ priority: 'asc' }, { createdAt: 'desc' }],
      take: MAX_ITEMS,
    })
    return NextResponse.json(newsItems)
  } catch (error) {
    console.error('[news] Failed to load news items', error)
    return NextResponse.json([], { status: 200 })
  }
}
