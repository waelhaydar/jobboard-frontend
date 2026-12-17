import { headers } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { employerStorage } from '../../../../lib/jsonStorage'
import { sendEmail } from '../../../../lib/mailer'
import { verifyRecaptchaToken } from '../../../../lib/recaptcha'
import { pendingEmployers } from '../../../../lib/authStorage'

export async function POST(request: NextRequest) {
  try {
    console.log('Employer registration started');
    const { companyName, email, password, hrName, phone, website, industry, companySize, captchaToken } = await request.json()
    console.log('Registration data:', { companyName, email: email ? 'provided' : 'missing' });

    if (!companyName || !email || !password) {
      console.log('Missing required fields');
      return NextResponse.json({ error: 'Company name, email and password are required' }, { status: 400 })
    }

    const normalizedEmail = String(email).toLowerCase().trim()
    if (!captchaToken) {
      return NextResponse.json({ error: 'CAPTCHA verification is required' }, { status: 400 })
    }

    const headerList = headers()
    const remoteIp =
      headerList.get('cf-connecting-ip') ||
      headerList.get('x-real-ip') ||
      headerList.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      undefined

    const captchaValid = await verifyRecaptchaToken(
      captchaToken,
      'employer_register',
      remoteIp,
      headerList.get('user-agent'),
    )
    if (!captchaValid) {
      return NextResponse.json({ error: 'CAPTCHA verification failed. Please try again.' }, { status: 400 })
    }

    console.log('Checking existing employers');
    const employers = await employerStorage.findAll()
    const existingEmployer = employers.find(e => e.email === normalizedEmail)
    if (existingEmployer) {
      console.log('Employer already exists');
      return NextResponse.json({ error: 'Company already registered' }, { status: 400 })
    }

    // Check for existing pending registration by email instead of using email as document ID
    const existingPendings = await pendingEmployers.findMany({ email: normalizedEmail })
    for (const pending of existingPendings) {
      if (pending?.id) {
        await pendingEmployers.delete(pending.id)
      }
    }

    console.log('Creating verification code');
    const code = Math.floor(100000 + Math.random() * 900000).toString()
    const codeHash = await bcrypt.hash(code, 10)
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000)

    console.log('Saving pending employer data');
    await pendingEmployers.create({
      companyName,
      email: normalizedEmail,
      password,
      hrName: hrName || 'HR Representative',
      phone: phone || '',
      website: website || '',
      industry: industry || '',
      companySize: companySize || '',
      verificationCodeHash: codeHash,
      verificationExpiresAt: expiresAt.toISOString(),
      attempts: 0,
      createdAt: new Date().toISOString(),
    })
    console.log('Pending employer data saved');

    try {
      console.log('Sending verification email');
      await sendEmail(
        normalizedEmail,
        'Verify your PhoenixHired employer account',
        `
          <p>Hi there,</p>
          <p>Use the verification code below to complete your employer registration:</p>
          <p style="font-size: 28px; letter-spacing: 6px; font-weight: bold; margin: 16px 0;">${code}</p>
          <p>This code expires in <strong>15 minutes</strong>.</p>
          <p>— The PhoenixHired Team</p>
        `
      )
      console.log('Verification email sent');
    } catch (emailError) {
      console.error('Verification email error:', emailError)
      return NextResponse.json({ error: 'Unable to send verification email' }, { status: 500 })
    }

    console.log('Registration successful, returning response');
    return NextResponse.json({
      success: true,
      requiresVerification: true,
      message: 'We sent you a verification code. Enter it to complete registration.'
    })
  } catch (error) {
    console.error('Error in employer registration:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}