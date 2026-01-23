// Local type definitions replacing Prisma types
export type JobType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP'
export type SalaryType = 'MONTHLY' | 'YEARLY' | 'HOURLY'
export type Experience = 'ENTRY_LEVEL' | 'MID_LEVEL' | 'SENIOR_LEVEL' | 'EXECUTIVE'
export type JobStatus = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED' | 'LIMIT_REACHED'
export type JobCategory = 'TECHNOLOGY' | 'MARKETING' | 'SALES' | 'FINANCE' | 'HR' | 'OTHER'
export type ApplicationStatus = 'PENDING' | 'VIEWED' | 'ACCEPTED' | 'REJECTED' | 'HIRED'
export type EmployerType = 'STARTUP' | 'COMPANY' | 'AGENCY'

export interface Job {
  id: string
  title: string
  description: string
  location: string
  jobType: JobType
  salaryType: SalaryType
  salary: number
  salaryRange?: string
  vacancies: number
  experience: Experience
  category: JobCategory
  applicantLimit: number
  applicationsCount: number
  endDate: string
  employerId: number
  status: JobStatus
  createdAt: string
  slug: string
  hiringFrom?: string
  hiringForCompany?: string
  basicMonthlySalaryUSD?: number
  transportation: boolean
  accommodation: boolean
  freeMeals: boolean
  bonuses: boolean
  companyCar: boolean
  visaProvided: boolean
  annualTicket: boolean
  employer?: Employer
}

export interface Employer {
  id: number
  email: string
  companyName: string
  type: EmployerType
  approved: boolean
  approvalStatus: string
  rejectionReason?: string
  rejectedAt?: string
  imageUrl?: string
  companyDescription?: string
  website?: string
  phone?: string
  address?: string
  industry?: string
  companySize?: string
  createdAt: string
  hrName?: string
  hrEmail?: string
  hrTitle?: string
  hrWhatsPhone?: string
  phoenixFlames: number
  password?: string
  jobs?: Job[]
  applications?: Application[]
}

export interface Candidate {
  id: number
  email: string
  name: string
  password?: string
  mobileNumber?: string
  address?: string
  lastJobPosition?: string
  lastJobLocation?: string
  resumeUrl?: string
  createdAt: string
  applications?: Application[]
}

export interface Application {
  id: number
  jobId: string
  candidateId?: number
  employerId: number
  status: ApplicationStatus
  score?: number
  resumePath?: string
  experienceRelatedToJob?: string
  extractedName?: string
  extractedEmail?: string
  extractedPhone?: string
  extractedLinkedIn?: string
  extractedSkills?: string
  extractedText?: string
  textPreview?: string
  yearsExperience?: number
  careerLevel?: string
  educationLevel?: string
  createdAt: string
  job?: Job
  candidate?: Candidate
}

export interface Admin {
  id: number
  email: string
  name?: string
  password?: string
  createdAt?: string
  resetToken?: string
  resetTokenExpiry?: string
}

export type AuthResult = {
  type: string
  user: Candidate | null
  admin: Admin | null
  employer: Employer | null
  email?: string
}

export interface Notification {
  id: number
  title: string
  body: string
  read: boolean
  createdAt: string
  employerId?: number
  candidateId?: number
  admin: boolean
  jobId?: string
  actionUrl?: string | null
}

export interface NotificationWithJob extends Notification {
  Job?: Job | null
}

export type NotificationWithJobPayload = Notification & {
  Job?: Job | null
}