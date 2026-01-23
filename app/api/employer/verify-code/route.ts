import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    return NextResponse.json({ error: 'Verification not implemented' }, { status: 501 })
  } catch (error) {
    console.error('Error in verification:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}