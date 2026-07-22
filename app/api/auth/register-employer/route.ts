import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { employerStorage } from '../../../../lib/jsonStorage'
import { sendEmail } from '../../../../lib/mailer'

export async function POST(req: Request) {
  const { companyName, email, password, hrName, phone, website, industry, companySize } = await req.json()

  if (!companyName || !email || !password || !hrName) {
    return NextResponse.json({ error: 'Required fields missing' }, { status: 400 })
  }

  const normalizedEmail = String(email).toLowerCase().trim()

  const employers = await employerStorage.findAll()
  const existingEmployer = employers.find(e => e.email === normalizedEmail)
  if (existingEmployer) {
    return NextResponse.json({ error: 'Company already registered' }, { status: 400 })
  }

  const hashedPassword = await bcrypt.hash(password, 10)

  const employer = await employerStorage.create({
    companyName,
    email: normalizedEmail,
    password: hashedPassword,
    type: 'COMPANY',
    approved: false,
    approvalStatus: 'pending',
    createdAt: new Date().toISOString(),
    imageUrl: '/default-company-logo.png',
    companyDescription: '',
    website: website || '',
    phone: phone || '',
    address: '',
    industry: industry || '',
    companySize: companySize || '',
    hrName,
    hrEmail: normalizedEmail,
    hrTitle: 'HR Representative',
    phoenixFlames: 0,
    featured: false
  })

  try {
    await sendEmail(
      normalizedEmail,
      'PhoenixHired - Registration Pending Approval',
      `
        <p>Hi ${hrName},</p>
        <p>Thank you for registering ${companyName} with PhoenixHired.</p>
        <p>Your account is pending admin approval. You will receive an email once approved.</p>
        <p>— The PhoenixHired Team</p>
      `
    )
  } catch (emailError) {
    console.error('Registration email error:', emailError)
  }

  return NextResponse.json({
    success: true,
    message: 'Registration successful. Pending admin approval.',
    employerId: employer.id
  })
}