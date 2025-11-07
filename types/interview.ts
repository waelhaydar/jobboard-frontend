export type InterviewMeetingType = 'TEAMS' | 'PHOENIX_CALL'
export type InterviewStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED'

export interface InterviewRecord {
  id: number
  applicationId: number
  employerId: number
  candidateId: number | null
  jobId: string
  scheduledFor: string
  durationMinutes: number | null
  meetingType: InterviewMeetingType
  meetingLink: string
  agenda: string | null
  status: InterviewStatus
  createdAt?: string
  updatedAt?: string
}
