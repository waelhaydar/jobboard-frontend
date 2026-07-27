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
      return NextResponse.json({ error: 'Email and code required' }, { status: 400 })
    }

    const pendingList = await pendingEmployers.findMany({ email: String(email).toLowerCase().trim() })
    const pending = pendingList[0]
    if (!pending) {
      return NextResponse.json({ error: 'No pending registration found' }, { status: 400 })
    }

    if (new Date() > new Date(pending.verificationExpiresAt)) {
      if (pending.id) await pendingEmployers.delete(pending.id)
      return NextResponse.json({ error: 'Code expired' }, { status: 400 })
    }

    const isValid = await bcrypt.compare(code, pending.verificationCodeHash)
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid code' }, { status: 400 })
    }

    const hashedPassword = await bcrypt.hash(pending.password, 10)
    const employer = await employerStorage.create({
      companyName: pending.companyName,
      email: pending.email,
      password: hashedPassword,
      approved: false,
      approvalStatus: 'pending',
      createdAt: new Date().toISOString(),
      companyDescription: '',
      website: pending.website,
      industry: pending.industry,
      companySize: pending.companySize,
      hrName: pending.hrName,
      hrEmail: pending.email,
      hrTitle: 'HR Representative',
      phoenixFlames: 0,
      featured: false
    })

    if (pending.id) await pendingEmployers.delete(pending.id)

    const token = jwt.sign({ id: employer.id, type: 'employer_pending' }, SECRET, { expiresIn: '7d' })
    const res = NextResponse.json({
      success: true,
      message: 'Registration complete. Pending admin approval.',
      employerId: employer.id
    })
    res.cookies.set('token', token, { httpOnly: true, path: '/', maxAge: 60 * 60 * 24 * 7 })
    return res
  } catch (error) {
    console.error('Verification error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}