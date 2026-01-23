import { NextResponse } from 'next/server'
import { authMiddleware } from '../../../../../lib/authMiddleware'

export const dynamic = 'force-dynamic'

export async function POST(req: Request, { params }: { params: { contractId: string } }) {
  const authResult = await authMiddleware(req as any)
  if (authResult instanceof NextResponse) return authResult

  const contractId = Number(params.contractId)
  if (!contractId || Number.isNaN(contractId)) {
    return NextResponse.json({ error: 'Invalid agreement id' }, { status: 400 })
  }

  // Since contracts are not implemented in JSON storage, return not implemented
  return NextResponse.json({ error: 'Contract signing not implemented in current storage system' }, { status: 501 })
}