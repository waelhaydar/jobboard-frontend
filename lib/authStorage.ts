// Shared storage for auth-related temporary data
export const pendingCandidates = new Map<string, {
  email: string
  verificationCodeHash: string
  verificationExpiresAt: Date
  attempts: number
}>()

export const resetTokens = new Map<string, {
  email: string
  token: string
  expiry: number
  userType: 'admin' | 'employer' | 'candidate'
  userId: number
}>()