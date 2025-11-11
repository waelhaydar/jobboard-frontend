import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '../../../../lib/prismaClient'
import { sendEmail } from '../../../../lib/mailer'
import { verifyRecaptchaToken } from '../../../../lib/recaptcha'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const { email, password, captchaToken } = await req.json()

  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
  }

  const normalizedEmail = String(email).toLowerCase().trim()

  if (process.env.NODE_ENV === 'production' && !captchaToken) {
    return NextResponse.json({ error: 'CAPTCHA verification is required' }, { status: 400 })
  }

  const headerList = headers()
  const remoteIp =
    headerList.get('cf-connecting-ip') ||
    headerList.get('x-real-ip') ||
    headerList.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    undefined

  if (process.env.NODE_ENV === 'production') {
    const captchaValid = await verifyRecaptchaToken(captchaToken, remoteIp)
    if (!captchaValid) {
      return NextResponse.json({ error: 'CAPTCHA verification failed. Please try again.' }, { status: 400 })
    }
  }

  const existingCandidate = await prisma.candidate.findUnique({ where: { email: normalizedEmail } })
  if (existingCandidate) {
    return NextResponse.json({ error: 'User already exists' }, { status: 400 })
  }

  const code = generateVerificationCode()
  const codeHash = await bcrypt.hash(code, 10)
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000) // 15 minutes

  await prisma.pendingCandidate.upsert({
    where: { email: normalizedEmail },
    update: {
      verificationCodeHash: codeHash,
      verificationExpiresAt: expiresAt,
      attempts: 0,
    },
    create: {
      email: normalizedEmail,
      verificationCodeHash: codeHash,
      verificationExpiresAt: expiresAt,
    },
  })

  try {
    await sendEmail(
      normalizedEmail,
      'Verify your PhoenixHired account',
      `
        <p>Hi there,</p>
        <p>Use the verification code below to continue creating your PhoenixHired account:</p>
        <p style="font-size: 28px; letter-spacing: 6px; font-weight: bold; margin: 16px 0;">${code}</p>
        <p>This code expires in <strong>15 minutes</strong>. If you did not request this, you can safely ignore the email.</p>
        <p>— The PhoenixHired Team</p>
      `,
    )
  } catch (emailError) {
    console.error('Verification email error:', emailError)
    return NextResponse.json(
      { error: 'Unable to send verification email. Please try again in a moment.' },
      { status: 500 },
    )
  }

  return NextResponse.json({
    success: true,
    requiresVerification: true,
    message: 'We sent you a verification code. Enter it to keep going.',
  })
}

function generateVerificationCode() {
  return Math.floor(100000 + Math.random() * 900000).toString()
}
