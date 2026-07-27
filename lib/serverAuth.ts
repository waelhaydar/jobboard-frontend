'use server'

import { cookies } from 'next/headers'
import { verifyToken } from './auth'
import { adminStorage, candidateStorage, employerStorage } from './jsonStorage'
import { logger } from './logger'

type ServerUserType = 'employer' | 'employer_pending' | 'candidate' | 'admin' | null

interface ServerAuthContext {
  token?: string
  entity: any | null
  isSignedIn: boolean
  userType: ServerUserType
  employerApproved: boolean | null
  isPending: boolean
}

const defaultContext: ServerAuthContext = {
  token: undefined,
  entity: null,
  isSignedIn: false,
  userType: null,
  employerApproved: null,
  isPending: false,
}

export async function getServerAuthContext(): Promise<ServerAuthContext> {
  try {
    const token = cookies().get('token')?.value
    if (!token) {
      return { ...defaultContext }
    }

    const data = verifyToken(token)
    if (!data) {
      return { ...defaultContext, token }
    }

    let entity = null
    const id = String(data.id)
    if (data.type === 'admin') {
      const admin = await adminStorage.findById(id)
      entity = { type: 'admin', admin }
    } else if (data.type === 'candidate') {
      const candidate = await candidateStorage.findById(id)
      entity = { type: 'candidate', candidate }
    } else if (data.type === 'employer' || data.type === 'employer_pending') {
      const employer = await employerStorage.findById(id)
      entity = { type: data.type, employer }
    }

    if (!entity) {
      return { ...defaultContext, token }
    }

    const entityType = entity.type as string | undefined
    let userType: ServerUserType = null
    let employerApproved: boolean | null = null
    const isPending = entityType === 'candidate_pending' || entityType === 'employer_pending'

    if (entityType === 'candidate' || entityType === 'candidate_pending') {
      userType = 'candidate'
    } else if (entityType === 'employer_pending') {
      userType = 'employer_pending'
    } else if (entityType === 'employer') {
      userType = 'employer'
      employerApproved = entity.employer?.approved ?? null
    } else if (entityType === 'admin') {
      userType = 'admin'
    }

    return {
      token,
      entity,
      isSignedIn: true,
      userType,
      employerApproved,
      isPending,
    }
  } catch (error) {
    logger.error('Failed to resolve server auth context', { error })
    return { ...defaultContext }
  }
}
