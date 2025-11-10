// app/jobs/page.tsx
export const dynamic = 'force-dynamic'
import { prisma } from '../../lib/prismaClient'
import JobsPageClient from './JobsPageClient'
import { JobCategory, JobStatus } from '@prisma/client'

// In your types file
export interface Job {
  id: string;
  slug: string;
  title: string;
  description: string;
  location: string;
  salary: string;
  employmentType: string;
  jobType: string;
  experience: string;
  category: string;
  basicMonthlySalaryUSD: number;
  createdAt: string;
  applicationsCount: number;
  employerId: string;
  employer: {
    id: string;
    companyName: string; // Change from 'name' to 'companyName'
    imageUrl: string | null;
    approved?: boolean;
  };
}

const CATEGORY_LABELS: Record<string, string> = {
  FOOD_RETAIL: 'Food Retail',
  FASHION_RETAIL: 'Fashion Retail',
  AUTOMOTIVE_RETAIL: 'Automotive Retail',
  RESTAURANTS: 'Restaurants',
  HOTELS: 'Hotels',
  ELECTRONICS: 'Electronics',
  HOME_DIY: 'Home Diy',
  SCHOOLS: 'Schools',
}

const CATEGORY_ICONS: Record<string, string> = {
  FOOD_RETAIL: 'UtensilsCrossed',
  FASHION_RETAIL: 'Shirt',
  AUTOMOTIVE_RETAIL: 'Car',
  RESTAURANTS: 'ChefHat',
  HOTELS: 'Hotel',
  ELECTRONICS: 'Monitor',
  HOME_DIY: 'Hammer',
  SCHOOLS: 'GraduationCap',
}
export default async function JobsPage() {
  try {
    console.log('Fetching jobs from database...')
    
    const jobs = await prisma.job.findMany({
      where: {
        status: JobStatus.ACTIVE,
        isHidden: false,
        isArchived: false,
      },
      orderBy: { createdAt: 'desc' },
      include: {
        employer: true,
        _count: { select: { applications: true } },
      },
    })

    console.log('Jobs found:', jobs.length)

    // Transform the jobs to match the expected Job type
    const transformedJobs = jobs.map(job => ({
      ...job,
      id: job.id.toString(), // Ensure id is string if Job type expects string
      slug: job.slug,
      salary: job.salary?.toLocaleString() || '0',
      employmentType: job.jobType?.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()) || 'Not specified',
      jobType: job.jobType?.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()) || 'Not specified',
      experience: job.experience?.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()) || 'Not specified',
      category: job.category?.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()) || 'Not specified',
      basicMonthlySalaryUSD: job.basicMonthlySalaryUSD || 0,
      createdAt: job.createdAt.toISOString(),
      applicationsCount: job._count?.applications ?? 0,
      employerId: String(job.employerId),
      // Transform employer to match expected structure
      employer: {
        id: job.employer.id.toString(), // Convert to string if needed
        name: job.employer.companyName, // Map companyName to name
        companyName: job.employer.companyName,
        imageUrl: job.employer.imageUrl,
        companyDescription: job.employer.companyDescription,
        approved: job.employer.approved
        // Add other employer properties as needed
      }
    }))

    const safeJobs = Array.isArray(transformedJobs) ? transformedJobs : []

    const stats = [
      { icon: 'Briefcase', label: 'Active Jobs', value: safeJobs.length },
      { icon: 'Users', label: 'Companies', value: new Set(safeJobs.map(job => job.employerId)).size },
      { icon: 'TrendingUp', label: 'New This Week', value: safeJobs.filter(job => {
        const weekAgo = new Date()
        weekAgo.setDate(weekAgo.getDate() - 7)
        return job?.createdAt ? new Date(job.createdAt) > weekAgo : false
      }).length },
      { icon: 'Shield', label: 'PhoenixVerified™ Employers', value: '100%' }
    ]

    return <JobsPageClient jobs={safeJobs} stats={stats} />
  } catch (error) {
    console.error('Error fetching jobs:', error)
    
    // Return sample data for testing
    const sampleJobs = [
      {
        id: '1',
        slug: 'frontend-developer',
        title: 'Frontend Developer',
        description: 'We are looking for a skilled Frontend Developer to join our team.',
        location: 'Remote',
        salary: '90,000',
        employmentType: 'Full-time',
        jobType: 'Full-time',
        experience: 'Mid Senior Level',
        category: 'Electronics',
        basicMonthlySalaryUSD: 7500,
        createdAt: new Date().toISOString(),
        employerId: '1',
        applicationsCount: 4,
        employer: {
          id: '1',
          name: 'Tech Company Inc.',
          companyName: 'Tech Company Inc.',
          companyDescription: null,
          imageUrl: null,
          approved: true
        }
      },
      {
        id: '2',
        slug: 'backend-engineer',
        title: 'Backend Engineer',
        description: 'Join our backend team to build scalable APIs and services.',
        location: 'New York, NY',
        salary: '120,000',
        employmentType: 'Full-time',
        jobType: 'Full-time',
        experience: 'Mid Senior Level',
        category: 'Food Retail',
        basicMonthlySalaryUSD: 10000,
        createdAt: new Date().toISOString(),
        employerId: '2',
        applicationsCount: 2,
        employer: {
          id: '2',
          name: 'Startup XYZ',
          companyName: 'Startup XYZ',
          companyDescription: null,
          imageUrl: null,
          approved: true
        }
      }
    ]

    const sampleStats = [
      { icon: 'Briefcase', label: 'Active Jobs', value: 8 },
      { icon: 'Users', label: 'Companies', value: 2 },
      { icon: 'TrendingUp', label: 'New This Week', value: 8 },
      { icon: 'Shield', label: 'PhoenixVerified™ Employers', value: '100%' }
    ]

    return <JobsPageClient jobs={sampleJobs} stats={sampleStats} />
  }
}
