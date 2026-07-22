// Shared storage for auth-related temporary data
export { pendingCandidates, pendingEmployers } from './appwriteStorage';

// We'll keep resetTokens in memory for now
export const resetTokens = new Map<string, {
  email: string
  token: string
  expiresAt: Date
}>();
