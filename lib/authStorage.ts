import { JsonStorage } from './jsonStorage'

// Shared storage for auth-related temporary data
export const pendingCandidates = new JsonStorage<any>('pendingCandidates.json')
export const pendingEmployers = new JsonStorage<any>('pendingEmployers.json')

export const resetTokens = new Map<string, {
  email: string
  token: string
  expiry: number
  userType: 'admin' | 'employer' | 'candidate'
  userId: number
}>()