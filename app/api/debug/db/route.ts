import { NextResponse } from 'next/server'
import { employerStorage, jobStorage, candidateStorage } from '../../../../lib/jsonStorage'

export async function GET() {
  try {
    const employers = await employerStorage.findAll()
    const jobs = await jobStorage.findAll()
    const candidates = await candidateStorage.findAll()
    
    return NextResponse.json({
      status: 'connected',
      storage: 'JSON File Storage',
      counts: {
        employers: employers.length,
        jobs: jobs.length,
        candidates: candidates.length
      }
    })
  } catch (error) {
    return NextResponse.json({
      status: 'error',
      error: error.message,
      storage: 'JSON File Storage'
    })
  }
}