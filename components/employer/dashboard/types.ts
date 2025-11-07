export interface DashboardJob {
  id: string
  title: string
  description: string
  location: string
  slug: string
}

export interface DashboardCandidate {
  id: number
  name: string | null
  email: string | null
  mobileNumber: string | null
}

export interface DashboardApplication {
  id: number
  status: string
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
  interview?: DashboardInterview | null
}

export interface DashboardEmployer {
  id: number
  companyName: string
  email: string
  approved: boolean
}

export interface DashboardInterview {
  id: number
  scheduledFor: string
  durationMinutes: number | null
  meetingType: 'TEAMS' | 'PHOENIX_CALL'
  meetingLink: string
  agenda: string | null
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED'
}
