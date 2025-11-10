import type { ApplicationStatus } from '@prisma/client'
import type { InterviewRecord } from '@/types/interview'

export interface DashboardJob {
  id: string
  title: string
  description: string
  location: string
  slug: string
  status?: string
  createdAt?: string | Date
  isHidden?: boolean
  hiddenAt?: string | Date | null
  isArchived?: boolean
  archivedAt?: string | Date | null
  applicationsCount?: number
}

export interface DashboardCandidate {
  id: number
  name: string | null
  email: string | null
  mobileNumber: string | null
}

export interface DashboardApplication {
  id: number
  status: ApplicationStatus
  createdAt: string
  extractedName: string | null
  extractedEmail: string | null
  extractedPhone: string | null
  extractedSkills: string | null
  score: number | null
  jobId: string
  job: {
    title: string
  }
  candidate: DashboardCandidate | null
  interview?: InterviewRecord | null
}

export interface DashboardEmployer {
  id: number
  companyName: string
  email: string
  approved: boolean
}
