// app/jobs/page.tsx
export const dynamic = 'force-dynamic'
import { jobStorage, employerStorage, applicationStorage } from '../../lib/jsonStorage'
import JobsPageClient from './JobsPageClient'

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

export default async function JobsPage() {
  try {
    console.log('Fetching jobs from JSON storage...')
    
    const [jobs, employers, applications] = await Promise.all([
      jobStorage.findAll(),
      employerStorage.findAll(),
      applicationStorage.findAll()
    ])

    const activeJobs = jobs.filter(job => 
      job.status?.toUpperCase() === 'ACTIVE' && 
      !job.isHidden && 
      !job.isArchived
    )

    console.log('Jobs found:', activeJobs.length)

    // Transform the jobs to match the expected Job type
    const transformedJobs = activeJobs.map(job => {
      const employer = employers.find(e => e.id === job.employerId)
      const jobApplications = applications.filter(app => app.jobId === job.id)
      
      return {
        ...job,
        id: job.id.toString(),
        slug: job.slug,
        salary: job.salary?.toLocaleString() || '0',
        employmentType: job.jobType?.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()) || 'Not specified',
        jobType: job.jobType?.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()) || 'Not specified',
        experience: job.experience?.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()) || 'Not specified',
        category: job.category?.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()) || 'Not specified',
        basicMonthlySalaryUSD: job.basicMonthlySalaryUSD || 0,
        createdAt: job.createdAt,
        applicationsCount: jobApplications.length,
        employerId: String(job.employerId),
        employer: {
          id: employer?.id.toString() || '',
          name: employer?.companyName || 'Unknown Company',
          companyName: employer?.companyName || 'Unknown Company',
          imageUrl: employer?.imageUrl || null,
          companyDescription: employer?.companyDescription || null,
          approved: employer?.approved || false
        }
      }
    })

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
    
    // Return empty data on error
    const sampleStats = [
      { icon: 'Briefcase', label: 'Active Jobs', value: 0 },
      { icon: 'Users', label: 'Companies', value: 0 },
      { icon: 'TrendingUp', label: 'New This Week', value: 0 },
      { icon: 'Shield', label: 'PhoenixVerified™ Employers', value: '100%' }
    ]

    return <JobsPageClient jobs={[]} stats={sampleStats} />
  }
}