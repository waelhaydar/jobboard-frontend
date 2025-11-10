import {
  Job as PrismaJob,
  Employer as PrismaEmployer,
  Candidate as PrismaCandidate,
  Application as PrismaApplication,
  HiringContract as PrismaHiringContract,
  JobType,
  SalaryType,
  Experience,
  JobStatus,
  JobCategory,
  ApplicationStatus,
  EmployerType,
} from '@prisma/client';

export interface Job extends PrismaJob {
  employer: Employer;
  contracts?: PrismaHiringContract[];
}

export interface Employer extends PrismaEmployer {
  jobs?: Job[];
  applications?: Application[];
  phoenixFlames: number;
}

export interface Candidate extends PrismaCandidate {
  applications?: Application[];
}

export interface Application extends PrismaApplication {
  job?: Job;
  candidate?: Candidate;
}

export { JobType, SalaryType, Experience, JobStatus, JobCategory, ApplicationStatus, EmployerType };

// Existing types from the file, merged and updated if necessary
export interface Admin {
  id: number;
  email: string;
  name?: string;
  password?: string;
  createdAt?: Date;
  resetToken?: string;
  resetTokenExpiry?: Date;
}

export type AuthResult = {
  type: string;
  user: Candidate | null;
  admin: Admin | null;
  employer: Employer | null;
  email?: string;
}

export interface Notification {
  id: number;
  title: string;
  body: string;
  read: boolean;
  createdAt: Date;
  employerId?: number;
  candidateId?: number;
  admin: boolean;
  jobId?: string;
  actionUrl?: string | null;
}

export interface NotificationWithJob extends Notification {
  Job?: {
    id: string;
    createdAt: Date;
    employerId: number;
    status: JobStatus;
    title: string;
    slug: string;
    description: string;
    location: string;
    jobType: JobType;
    salaryType: SalaryType;
    salary: number;
    salaryRange?: string | null;
    vacancies: number;
    experience: Experience;
    category: JobCategory;
    applicantLimit: number;
    applicationsCount: number;
    endDate: Date;
    hiringFrom?: string | null;
    hiringForCompany?: string | null;
    basicMonthlySalaryUSD?: number | null;
    transportation: boolean;
    accommodation: boolean;
    freeMeals: boolean;
    bonuses: boolean;
    companyCar: boolean;
    visaProvided: boolean;
    annualTicket: boolean;
  } | null;
}

export type NotificationWithJobPayload = Notification & {
  Job?: {
    id: string;
    createdAt: Date;
    employerId: number;
    status: JobStatus;
    title: string;
    slug: string;
    description: string;
    location: string;
    jobType: JobType;
    salaryType: SalaryType;
    salary: number;
    salaryRange?: string | null;
    vacancies: number;
    experience: Experience;
    category: JobCategory;
    applicantLimit: number;
    applicationsCount: number;
    endDate: Date;
    hiringFrom?: string | null;
    hiringForCompany?: string | null;
    basicMonthlySalaryUSD?: number | null;
    transportation: boolean;
    accommodation: boolean;
    freeMeals: boolean;
    bonuses: boolean;
    companyCar: boolean;
    visaProvided: boolean;
    annualTicket: boolean;
  } | null;
};
