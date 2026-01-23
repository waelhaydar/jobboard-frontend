import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '../../../../../lib/auth'
import { employerStorage } from '../../../../../lib/jsonStorage'
import { cookies } from 'next/headers'

export async function POST(req: NextRequest) {
  try {
    const token = cookies().get('token')?.value
    const data = verifyToken(token)

    if (!data || data.type !== 'admin') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const { employerId, flames } = await req.json()

    if (typeof employerId !== 'number' || typeof flames !== 'number') {
      return NextResponse.json({ message: 'Invalid request data' }, { status: 400 })
    }

    const employer = await employerStorage.findById(employerId)
    if (!employer) {
      return NextResponse.json({ message: 'Employer not found' }, { status: 404 })
    }

    const newFlames = employer.phoenixFlames + flames
    if (newFlames < 0) {
      return NextResponse.json({ message: 'Phoenix Flames cannot be negative' }, { status: 400 })
    }

    const updatedEmployer = { ...employer, phoenixFlames: newFlames }
    await employerStorage.update(employerId, updatedEmployer)

    return NextResponse.json(
      { message: `Phoenix Flames updated successfully. New count: ${newFlames}` },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error updating Phoenix Flames:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}