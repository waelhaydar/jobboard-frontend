'use server'

import { cookies } from 'next/headers'
import { getEntityFromToken } from './auth'
import { logger } from './logger'

type ServerUserType = 'employer' | 'employer_pending' | 'candidate' | 'admin' | null

interface ServerAuthContext {
  token?: string
  entity: Awaited<ReturnType<typeof getEntityFromToken>> | null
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

    const entity = await getEntityFromToken(token)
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
