import { NextRequest, NextResponse } from 'next/server'
import { getEntityFromToken } from '../../../../lib/auth'
import { prisma } from '../../../../lib/prismaClient'
import { cookies } from 'next/headers'

export async function GET(req: NextRequest) {
  try {
    const token = cookies().get('token')?.value
    const entity = await getEntityFromToken(token)

    if (!entity || entity.type !== 'admin') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const employers = await prisma.employer.findMany({
      select: {
        id: true,
        companyName: true,
        email: true,
        phoenixFlames: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(employers, { status: 200 })
  } catch (error) {
    console.error('Error fetching Phoenix Flames data:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}