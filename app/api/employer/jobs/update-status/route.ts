import { NextRequest, NextResponse } from 'next/server'
import { jobStorage } from '../../../../../lib/jsonStorage'
export const dynamic = 'force-dynamic'
export async function PATCH(request: NextRequest) {
  try {
    return NextResponse.json({ error: 'Not implemented' }, { status: 501 })
  } catch (error) {
    console.error('Error updating job status:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
