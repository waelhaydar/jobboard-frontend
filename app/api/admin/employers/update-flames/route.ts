import { NextRequest, NextResponse } from 'next/server'
import { getEntityFromToken } from '../../../../../lib/auth'
import { prisma } from '../../../../../lib/prismaClient'
import { cookies } from 'next/headers'

export async function POST(req: NextRequest) {
  try {
    const token = cookies().get('token')?.value
    const entity = await getEntityFromToken(token)

    if (!entity || entity.type !== 'admin') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const { employerId, flames } = await req.json()

    if (typeof employerId !== 'number' || typeof flames !== 'number') {
      return NextResponse.json({ message: 'Invalid request data' }, { status: 400 })
    }

    const employer = await prisma.employer.findUnique({
      where: { id: employerId },
    })

    if (!employer) {
      return NextResponse.json({ message: 'Employer not found' }, { status: 404 })
    }

    const newFlames = employer.phoenixFlames + flames
    if (newFlames < 0) {
      return NextResponse.json({ message: 'Phoenix Flames cannot be negative' }, { status: 400 })
    }

    await prisma.employer.update({
      where: { id: employerId },
      data: { phoenixFlames: newFlames },
    })

    return NextResponse.json(
      { message: `Phoenix Flames updated successfully. New count: ${newFlames}` },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error updating Phoenix Flames:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}