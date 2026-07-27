import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { employerStorage } from '../../../../lib/jsonStorage'
import { pendingEmployers } from '../../../../lib/authStorage'

const SECRET = process.env.JWT_SECRET || 'devsecret'

export async function POST(request: NextRequest) {
  try {
    const { email, code } = await request.json()

    if (!email || !code) {
      return NextResponse.json({ error: 'Email and code are required' }, { status: 400 })
    }

    const normalizedEmail = String(email).toLowerCase().trim()
    const pendingList = await pendingEmployers.findMany({ email: normalizedEmail })
    const pending = pendingList[0]

    if (!pending) {
      return NextResponse.json({ error: 'No pending registration found' }, { status: 400 })
    }

    if (new Date() > new Date(pending.verificationExpiresAt)) {
      if (pending.id) await pendingEmployers.delete(pending.id)
      return NextResponse.json({ error: 'Verification code expired. Please register again.' }, { status: 400 })
    }

    const isValid = await bcrypt.compare(code.trim(), pending.verificationCodeHash)
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid verification code' }, { status: 400 })
    }

    const hashedPassword = await bcrypt.hash(pending.password, 10)
    const employer = await employerStorage.create({
      companyName: pending.companyName,
      email: pending.email,
      password: hashedPassword,
      approved: false,
      approvalStatus: 'pending',
      createdAt: new Date().toISOString(),
      companyDescription: pending.companyDescription || '',
      website: pending.website || '',
      industry: pending.industry || '',
      companySize: pending.companySize || '',
      hrName: pending.hrName || 'HR Representative',
      hrEmail: pending.email,
      hrTitle: pending.hrTitle || 'HR Representative',
      phoenixFlames: 0,
      featured: false,
    })

    if (pending.id) {
      await pendingEmployers.delete(pending.id)
    }

    const token = jwt.sign({ id: employer.id, type: 'employer_pending' }, SECRET, { expiresIn: '7d' })
    const res = NextResponse.json({
      success: true,
      message: 'Email verified successfully. Redirecting to dashboard.',
      employerId: employer.id,
    })
    res.cookies.set('token', token, { httpOnly: true, path: '/', maxAge: 60 * 60 * 24 * 7 })
    return res
  } catch (error) {
    console.error('Employer verification error:', error)
    return NextResponse.json({ error: 'Unable to verify code at this time' }, { status: 500 })
  }
}
