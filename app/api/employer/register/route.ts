import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '../../../../lib/prismaClient'
import jwt from 'jsonwebtoken'
import { EmployerType } from '@prisma/client'
export const dynamic = 'force-dynamic'
const SECRET = process.env.JWT_SECRET || 'devsecret'
export async function POST(req: Request){
  try {
    const { companyName, email, password, employerType } = await req.json()
    if(!companyName || !email || !password) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

    const existingEmployer = await prisma.employer.findUnique({ where: { email } })
    if (existingEmployer) {
      return NextResponse.json({ error: 'Employer already exists' }, { status: 400 })
    }

    const normalizedType = typeof employerType === 'string' && employerType.toUpperCase() in EmployerType
      ? (employerType.toUpperCase() as keyof typeof EmployerType)
      : 'COMPANY'

    const hashed = await bcrypt.hash(password, 10)
    const employer = await prisma.employer.create({
      data: {
        companyName,
        email,
        password: hashed,
        type: EmployerType[normalizedType],
        phoenixFlames: 5, // Grant 5 free flames on signup
      }
    })
    await prisma.notification.createMany({
      data: [
        {
          title: 'New employer signup',
          body: `Employer ${companyName} awaiting approval`,
          admin: true,
          employerId: employer.id,
          actionUrl: `/admin/employers/${employer.id}`
        },
        {
          title: 'Registration received',
          body: 'Thanks for joining PhoenixHired! Complete your profile while we review your application.',
          employerId: employer.id,
          admin: false,
          actionUrl: '/employer/profile'
        }
      ]
    })
    const token = jwt.sign({ id: employer.id, type: 'employer_pending' }, SECRET, { expiresIn: '7d' })
    const res = NextResponse.json({ message: 'Registration successful', pending: true })
    res.cookies.set('token', token, { httpOnly: true, path: '/', maxAge: 60 * 60 * 24 * 7 })
    return res
  } catch (error: any) {
    console.error('Registration error:', error)
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 })
  }
}
