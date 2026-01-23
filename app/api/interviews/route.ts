import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json({ error: 'Interviews not implemented' }, { status: 501 })
  } catch (error) {
    console.error('Error in interviews:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    return NextResponse.json({ error: 'Interviews not implemented' }, { status: 501 })
  } catch (error) {
    console.error('Error in interviews:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}