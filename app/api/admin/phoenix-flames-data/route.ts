import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '../../../../lib/auth'
import { employerStorage } from '../../../../lib/jsonStorage'
import { cookies } from 'next/headers'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const token = cookies().get('token')?.value
    const data = verifyToken(token)

    if (!data || data.type !== 'admin') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const employers = await employerStorage.findAll()
    const phoenixFlamesData = employers.map(employer => ({
      id: employer.id,
      companyName: employer.companyName,
      email: employer.email,
      phoenixFlames: employer.phoenixFlames,
      createdAt: employer.createdAt,
    })).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    return NextResponse.json(phoenixFlamesData, { status: 200 })
  } catch (error) {
    console.error('Error fetching Phoenix Flames data:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}