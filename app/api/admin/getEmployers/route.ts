import { NextResponse } from 'next/server'
import { employerStorage } from '../../../../lib/jsonStorage'
import { authMiddleware } from '../../../../lib/authMiddleware'
export const dynamic = 'force-dynamic'
export async function GET(req: Request) {
  try {
    // Extract token from cookies manually since req might not have cookies method
    const cookieHeader = req.headers.get('cookie')
    let token = null
    if (cookieHeader) {
      const cookies = cookieHeader.split(';').map(c => c.trim())
      const tokenCookie = cookies.find(c => c.startsWith('token='))
      if (tokenCookie) {
        token = tokenCookie.split('=')[1]
      }
    }

    if (!token) {
      return NextResponse.json({ error: 'No token found' }, { status: 401 })
    }

    const authResult = await authMiddleware(req as any)
    if ('status' in authResult && authResult.status === 401) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    if (authResult.type !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const employers = await employerStorage.findAll()
    return NextResponse.json(employers)
  } catch (error) {
    console.error('Error in getEmployers:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
