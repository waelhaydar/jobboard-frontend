import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json({ notifications: [], unreadCount: 0 })
  } catch (error) {
    console.error('Error polling notifications:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}