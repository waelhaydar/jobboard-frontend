import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '../../../../lib/prismaClient'
import { sendEmail } from '../../../../lib/mailer'
import { EmployerType } from '@prisma/client'

export const dynamic = 'force-dynamic'

function generateVerificationCode() {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

export async function POST(req: Request) {
  try {
    const { companyName, email, password, employerType } = await req.json()
    if (!companyName || !email || !password) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }

    const normalizedEmail = String(email).trim().toLowerCase()
    const normalizedCompanyName = String(companyName).trim()

    const existingEmployer = await prisma.employer.findUnique({ where: { email: normalizedEmail } })
    if (existingEmployer) {
      return NextResponse.json({ error: 'Employer already exists' }, { status: 400 })
    }

    const normalizedType =
      typeof employerType === 'string' && employerType.toUpperCase() in EmployerType
        ? (employerType.toUpperCase() as keyof typeof EmployerType)
        : 'COMPANY'

    const code = generateVerificationCode()
    const codeHash = await bcrypt.hash(code, 10)
    const passwordHash = await bcrypt.hash(password, 10)
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000)

    await prisma.pendingEmployer.upsert({
      where: { email: normalizedEmail },
      update: {
        companyName: normalizedCompanyName,
        passwordHash,
        employerType: EmployerType[normalizedType],
        verificationCodeHash: codeHash,
        verificationExpiresAt: expiresAt,
        attempts: 0,
      },
      create: {
        companyName: normalizedCompanyName,
        email: normalizedEmail,
        passwordHash,
        employerType: EmployerType[normalizedType],
        verificationCodeHash: codeHash,
        verificationExpiresAt: expiresAt,
      },
    })

    try {
      await sendEmail(
        normalizedEmail,
        'Verify your PhoenixHired employer account',
        `
          <p>Hello ${normalizedCompanyName},</p>
          <p>Thanks for starting your PhoenixHired employer account. Use the verification code below to continue:</p>
          <p style="font-size: 28px; letter-spacing: 6px; font-weight: bold; margin: 16px 0;">${code}</p>
          <p>This code expires in <strong>15 minutes</strong>. If you did not request this, you can ignore the email.</p>
          <p>— The PhoenixHired Team</p>
        `,
      )
    } catch (emailError) {
      console.error('Employer verification email error:', emailError)
      return NextResponse.json(
        { error: 'Unable to send verification email. Please try again shortly.' },
        { status: 500 },
      )
    }

    return NextResponse.json({
      success: true,
      requiresVerification: true,
      message: 'We sent a verification code to your email. Enter it to continue.',
    })
  } catch (error: any) {
    console.error('Registration error:', error)
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 })
  }
}
