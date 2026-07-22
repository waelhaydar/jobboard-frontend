import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { pendingCandidates } from '../../../../lib/authStorage'

const SECRET = process.env.JWT_SECRET || 'devsecret'
export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  try {
    const { email, code } = await req.json()

    if (!email || !code) {
      return NextResponse.json({ error: 'Email and code are required' }, { status: 400 })
    }

    const normalizedEmail = String(email).toLowerCase().trim()
    const pending = await pendingCandidates.findById(normalizedEmail)

    if (!pending) {
      return NextResponse.json({ error: 'No pending verification found for this email' }, { status: 400 })
    }

    if (new Date(pending.verificationExpiresAt) < new Date()) {
      await pendingCandidates.delete(normalizedEmail)
      return NextResponse.json({ error: 'Verification code expired. Please register again.' }, { status: 400 })
    }

    if (pending.attempts >= 5) {
      return NextResponse.json({ error: 'Too many attempts. Please request a new code.' }, { status: 429 })
    }

    const codeMatches = await bcrypt.compare(code.trim(), pending.verificationCodeHash)
    if (!codeMatches) {
      pending.attempts += 1
      return NextResponse.json({ error: 'Invalid verification code' }, { status: 400 })
    }

    await pendingCandidates.delete(normalizedEmail)

    const token = jwt.sign({ email: normalizedEmail, type: 'candidate_pending' }, SECRET, { expiresIn: '7d' })
    const res = NextResponse.json({
      success: true,
      message: 'Email verified successfully.',
    })
    res.cookies.set('token', token, { httpOnly: true, path: '/', maxAge: 60 * 60 * 24 * 7 })
    return res
  } catch (error) {
    console.error('Email verification error:', error)
    return NextResponse.json({ error: 'Unable to verify code at this time' }, { status: 500 })
  }
}
