import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '../../../../lib/auth'
export const dynamic = 'force-dynamic'
export async function GET() {
  try {
    // Return default settings since we don't have a settings storage
    const settings = {
      id: 1,
      cryptoCurrenciesCount: 10
    }
    return NextResponse.json(settings)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value
    const data = verifyToken(token)
    if (!data || data.type !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { cryptoCurrenciesCount } = body
    if (typeof cryptoCurrenciesCount !== 'number' || cryptoCurrenciesCount < 1 || cryptoCurrenciesCount > 100) {
      return NextResponse.json({ error: 'Invalid cryptoCurrenciesCount' }, { status: 400 })
    }

    // Return updated settings (in a real app, you'd store this)
    const settings = {
      id: 1,
      cryptoCurrenciesCount
    }

    return NextResponse.json(settings)
  } catch (error) {
    console.error('Error in POST /api/admin/settings:', error)
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 })
  }
}
