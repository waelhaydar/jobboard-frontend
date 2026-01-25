import { NextResponse } from 'next/server'
import { candidateStorage, applicationStorage, jobStorage } from '../../../../lib/jsonStorage'
import { authMiddleware } from 'lib/authMiddleware'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
export const dynamic = 'force-dynamic'
const SECRET = process.env.JWT_SECRET || 'devsecret'

export const runtime = 'nodejs'

export async function GET(req: Request) {
  try {
    const authResult = await authMiddleware(req as any)
    if ('status' in authResult) return authResult
    if (!['candidate', 'candidate_pending'].includes((authResult as any).type)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const candidateId = (authResult as any).user?.id
    const email = (authResult as any).email

    let candidate
    if (candidateId) {
      candidate = await candidateStorage.findById(candidateId)
    } else if (email) {
      const candidates = await candidateStorage.findAll()
      candidate = candidates.find(c => c.email === email)
    }

    // Get applications for this candidate
    if (candidate) {
      const allApplications = await applicationStorage.findAll()
      const allJobs = await jobStorage.findAll()
      const candidateApplications = allApplications.filter(app => app.candidateId == candidate.id) // Use == for loose comparison
        .map(app => {
          const job = allJobs.find(j => j.id == app.jobId) // Use == for loose comparison
          return { ...app, job }
        })
      candidate.applications = candidateApplications
    }

    // For pending candidates, return success with null candidate
    // This allows the frontend to show the registration form
    if (!candidate && (authResult as any).type === 'candidate_pending') {
      return NextResponse.json({
        candidate: null,
        isPending: true,
        email: email
      })
    }

    if (!candidate) {
      return NextResponse.json({ error: 'Candidate not found' }, { status: 404 })
    }

    return NextResponse.json({ candidate })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  try {
    const authResult = await authMiddleware(req as any)
    if ('status' in authResult) return authResult
    if (!['candidate', 'candidate_pending'].includes((authResult as any).type)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()

    if ((authResult as any).type === 'candidate_pending') {
      // Create candidate record on first save
      const candidates = await candidateStorage.findAll()
      const existingCandidate = candidates.find(c => c.email === (authResult as any).email)
      if (existingCandidate) {
        return NextResponse.json({ error: 'User already exists' }, { status: 400 })
      }
      if (!body.password) {
        return NextResponse.json({ error: 'Password is required for registration' }, { status: 400 })
      }
      const hashed = await bcrypt.hash(body.password, 10)
      const newCandidate = await candidateStorage.create({
        email: (authResult as any).email,
        password: hashed,
        name: body.name,
        dob: body.dob,
        address: body.address,
        lastJobPosition: body.lastJobPosition,
        lastJobLocation: body.lastJobLocation,
        mobileNumber: body.mobileNumber,
        createdAt: new Date().toISOString(),
      })
      // Issue new token with candidate id
      const token = jwt.sign({ id: newCandidate.id, type: 'candidate' }, SECRET, { expiresIn: '7d' })
      const res = NextResponse.json({ candidate: newCandidate })
      res.cookies.set('token', token, { httpOnly: true, path: '/', maxAge: 60 * 60 * 24 * 7 })
      return res
    } else {
      // Update existing candidate
      const candidateId = (authResult as any).user.id
      const candidate = await candidateStorage.findById(candidateId)
      if (!candidate) {
        return NextResponse.json({ error: 'Candidate not found' }, { status: 404 })
      }
      const updatedCandidate = {
        ...candidate,
        name: body.name,
        dob: body.dob,
        address: body.address,
        lastJobPosition: body.lastJobPosition,
        lastJobLocation: body.lastJobLocation,
        mobileNumber: body.mobileNumber,
      }
      await candidateStorage.update(candidateId, updatedCandidate)
      return NextResponse.json({ candidate: updatedCandidate })
    }
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 })
  }
}
