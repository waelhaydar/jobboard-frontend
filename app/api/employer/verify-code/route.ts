import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { prisma } from '../../../../lib/prismaClient'

const SECRET = process.env.JWT_SECRET || 'devsecret'
export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  try {
    const { email, code } = await req.json()

    if (!email || !code) {
      return NextResponse.json({ error: 'Email and code are required' }, { status: 400 })
    }

    const normalizedEmail = String(email).trim().toLowerCase()
    const pending = await prisma.pendingEmployer.findUnique({
      where: { email: normalizedEmail },
    })

    if (!pending) {
      return NextResponse.json({ error: 'No pending verification found for this email' }, { status: 400 })
    }

    if (pending.verificationExpiresAt < new Date()) {
      await prisma.pendingEmployer.delete({ where: { email: normalizedEmail } })
      return NextResponse.json({ error: 'Verification code expired. Please register again.' }, { status: 400 })
    }

    if (pending.attempts >= 5) {
      return NextResponse.json({ error: 'Too many attempts. Please request a new code.' }, { status: 429 })
    }

    const matches = await bcrypt.compare(String(code).trim(), pending.verificationCodeHash)
    if (!matches) {
      await prisma.pendingEmployer.update({
        where: { email: normalizedEmail },
        data: { attempts: { increment: 1 } },
      })
      return NextResponse.json({ error: 'Invalid verification code' }, { status: 400 })
    }

    const existingEmployer = await prisma.employer.findUnique({ where: { email: normalizedEmail } })
    if (existingEmployer) {
      await prisma.pendingEmployer.delete({ where: { email: normalizedEmail } })
      return NextResponse.json({ error: 'Employer already registered. Please sign in.' }, { status: 400 })
    }

    const employer = await prisma.employer.create({
      data: {
        companyName: pending.companyName,
        email: normalizedEmail,
        password: pending.passwordHash,
        type: pending.employerType,
        phoenixFlames: 5,
      },
    })

    await prisma.pendingEmployer.delete({ where: { email: normalizedEmail } })

    await prisma.notification.createMany({
      data: [
        {
          title: 'New employer signup',
          body: `Employer ${employer.companyName} awaiting approval`,
          admin: true,
          employerId: employer.id,
          actionUrl: `/admin/employers/${employer.id}`,
        },
        {
          title: 'Registration received',
          body: 'Thanks for joining PhoenixHired! Complete your profile while we review your application.',
          employerId: employer.id,
          admin: false,
          actionUrl: '/employer/profile',
        },
      ],
    })

    const token = jwt.sign({ id: employer.id, type: 'employer_pending' }, SECRET, { expiresIn: '7d' })
    const res = NextResponse.json({
      success: true,
      message: 'Email verified successfully. Please complete your profile.',
    })
    res.cookies.set('token', token, { httpOnly: true, path: '/', maxAge: 60 * 60 * 24 * 7 })
    return res
  } catch (error) {
    console.error('Employer verification error:', error)
    return NextResponse.json({ error: 'Unable to verify code at this time' }, { status: 500 })
  }
}
