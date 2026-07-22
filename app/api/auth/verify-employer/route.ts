import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { employerStorage } from '../../../../lib/jsonStorage'
import { pendingEmployers } from '../../../../lib/authStorage'

export async function POST(request: NextRequest) {
  try {
    const { email, code } = await request.json()

    if (!email || !code) {
      return NextResponse.json({ error: 'Email and code required' }, { status: 400 })
    }

    const pending = await pendingEmployers.findById(email)
    if (!pending) {
      return NextResponse.json({ error: 'No pending registration found' }, { status: 400 })
    }

    if (new Date() > new Date(pending.verificationExpiresAt)) {
      await pendingEmployers.delete(email)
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
      type: 'COMPANY',
      approved: false,
      approvalStatus: 'pending',
      createdAt: new Date().toISOString(),
      imageUrl: '/default-company-logo.png',
      companyDescription: '',
      website: pending.website,
      phone: pending.phone,
      address: '',
      industry: pending.industry,
      companySize: pending.companySize,
      hrName: pending.hrName,
      hrEmail: pending.email,
      hrTitle: 'HR Representative',
      phoenixFlames: 0,
      featured: false
    })

    await pendingEmployers.delete(email)

    return NextResponse.json({
      success: true,
      message: 'Registration complete. Pending admin approval.',
      employerId: employer.id
    })
  } catch (error) {
    console.error('Verification error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}