import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '../../../../lib/prismaClient'
import jwt from 'jsonwebtoken';
import { verifyRecaptchaToken } from '../../../../lib/recaptcha'
export const dynamic = 'force-dynamic'
const SECRET = process.env.JWT_SECRET || 'devsecret'

export async function POST(req: Request){
  const { email, password, captchaToken } = await req.json()
  if(!email || !password) return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
  if(process.env.NODE_ENV === 'production' && !captchaToken) return NextResponse.json({ error: 'CAPTCHA verification is required' }, { status: 400 })

  const headerList = headers()
  const remoteIp =
    headerList.get('cf-connecting-ip') ||
    headerList.get('x-real-ip') ||
    headerList.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    undefined

  if(process.env.NODE_ENV === 'production') {
    const captchaValid = await verifyRecaptchaToken(captchaToken, remoteIp)
    if (!captchaValid) {
      return NextResponse.json({ error: 'CAPTCHA verification failed. Please try again.' }, { status: 400 })
    }
  }

  const normalizedEmail = String(email).toLowerCase().trim()

  const admin = await prisma.admin.findUnique({ where: { email: normalizedEmail } })
  if(admin){
    if(await bcrypt.compare(password, admin.password)){
      const token = jwt.sign({ id: admin.id, type: 'admin' }, SECRET, { expiresIn: '7d' })
      const res = NextResponse.json({ success: true, userType: 'admin' })
      res.cookies.set('token', token, { httpOnly: true, path: '/', maxAge: 60*60*24*7 })
      return res
    } else {
      return NextResponse.json({ error: 'Wrong password' }, { status: 401 })
    }
  }

  const candidate = await prisma.candidate.findUnique({ where: { email: normalizedEmail } })
  if(candidate){
    if(await bcrypt.compare(password, candidate.password)){
      const token = jwt.sign({ id: candidate.id, type: 'candidate' }, SECRET, { expiresIn: '7d' })
      const res = NextResponse.json({ success: true, userType: 'candidate' })
      res.cookies.set('token', token, { httpOnly: true, path: '/', maxAge: 60*60*24*7 })
      return res
    } else {
      return NextResponse.json({ error: 'Wrong password' }, { status: 401 })
    }
  }

  const emp = await prisma.employer.findUnique({ where: { email: normalizedEmail } })
  if(emp){
    if(await bcrypt.compare(password, emp.password)){
      if (!emp.approved) {
        const pendingToken = jwt.sign({ id: emp.id, type: 'employer_pending' }, SECRET, { expiresIn: '7d' })
        const pendingRes = NextResponse.json({
          success: true,
          userType: 'employer_pending',
          pending: true,
          approvalStatus: emp.approvalStatus,
          rejectionReason: emp.rejectionReason,
        })
        pendingRes.cookies.set('token', pendingToken, { httpOnly: true, path: '/', maxAge: 60*60*24*7 })
        return pendingRes
      }

      const token = jwt.sign({ id: emp.id, type: 'employer' }, SECRET, { expiresIn: '7d' })
      const res = NextResponse.json({ success: true, userType: 'employer' })
      res.cookies.set('token', token, { httpOnly: true, path: '/', maxAge: 60*60*24*7 })
      return res
    } else {
      return NextResponse.json({ error: 'Wrong password' }, { status: 401 })
    }
  }

  return NextResponse.json({ error: 'User not found' }, { status: 401 })
}
