import { PrismaClient, JobCategory, JobType, Experience, JobStatus, EmployerType } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main(){
  const adminPw = await bcrypt.hash('myname', 10)
  await prisma.admin.upsert({
    where: { email: 'wael@local.test' },
    update: {},
    create: { email: 'wael@local.test', password: adminPw, name: 'Wael' }
  })

  const candidatePw = await bcrypt.hash('myname', 10)
  await prisma.candidate.upsert({
    where: { email: 'wael.leb@live.com' },
    update: {},
    create: {
      email: 'wael.leb@live.com',
      password: candidatePw,
      name: 'Wael Leb'
    }
  })

  const empPw = await bcrypt.hash('employerpass', 10)
  const emp = await prisma.employer.upsert({
    where: { email: 'acme@local.test' },
    update: {},
    create: {
      companyName: 'Acme Corp',
      email: 'acme@local.test',
      password: empPw,
      type: EmployerType.COMPANY,
      approved: true,
      imageUrl: '/default-company-logo.png',
      companyDescription: 'Acme Corp is a multinational corporation that designs, develops and manufactures consumer electronics, home appliances, and entertainment products. Founded in 1976, we have grown to become one of the world\'s leading technology companies, known for our innovative products and commitment to quality.',
      website: 'https://www.acmecorp.com',
      phone: '+1 (555) 123-4567',
      address: '123 Business Avenue, Tech City, TC 12345',
      industry: 'Consumer Electronics',
      companySize: '1000-5000 employees',
      hrName: 'Sarah Johnson',
      hrEmail: 'hr@acmecorp.com',
      hrTitle: 'HR Director'
    }
  })

  const agencyPw = await bcrypt.hash('agencypass', 10)
  const agency = await prisma.employer.upsert({
    where: { email: 'talent@agency.test' },
    update: {},
    create: {
      companyName: 'Talent Bridge Agency',
      email: 'talent@agency.test',
      password: agencyPw,
      type: EmployerType.AGENCY,
      approved: true,
      approvalStatus: 'approved',
      imageUrl: '/default-company-logo.png',
      companyDescription: 'Talent Bridge Agency connects top candidates with outstanding employers across the region.',
      website: 'https://www.talentbridgeagency.test',
      phone: '+1 (555) 987-6543',
      address: '456 Market Street, Recruitment City, RC 67890',
      industry: 'Recruitment Services',
      companySize: '50-200 recruiters',
      hrName: 'Michael Lee',
      hrEmail: 'contact@talentbridgeagency.test',
      hrTitle: 'Head of Recruitment',
    }
  })

  const cities = ['New York, USA', 'Los Angeles, USA', 'Chicago, USA', 'Miami, USA', 'Seattle, USA', 'Austin, USA', 'Denver, USA', 'Boston, USA']

  const formatCategoryTitle = (category: JobCategory) =>
    category.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())

  const jobsToSeed: Array<{
    slug: string
    data: {
      slug: string
      title: string
      description: string
      jobIntro: string
      keyResponsibilities: string
      requirements: string
      location: string
      salary: number
      applicantLimit: number
      endDate: Date
      hiringFrom: string
      hiringForCompany: string | null
      basicMonthlySalaryUSD: number
      transportation: boolean
      accommodation: boolean
      freeMeals: boolean
      bonuses: boolean
      companyCar: boolean
      visaProvided: boolean
      annualTicket: boolean
      salaryRange: string
      employerId: number
      category: JobCategory
      jobType: JobType
      experience: Experience
      status: JobStatus
    }
  }> = []

  Object.values(JobCategory).forEach((category, categoryIndex) => {
    const categoryTitle = formatCategoryTitle(category)

    for (let i = 1; i <= 4; i++) {
      const slugBase = `seed-${category.toLowerCase()}-${i}`
      const salary = 45000 + categoryIndex * 2500 + i * 1500
      const monthly = Math.round(salary / 12)
      const responsibilities = [
        `Own the day-to-day execution of our ${categoryTitle.toLowerCase()} initiatives across multiple locations.`,
        `Coach and develop cross-functional teammates to deliver outstanding ${categoryTitle.toLowerCase()} customer experiences.`,
        `Partner with analytics and merchandising to translate KPI insights into weekly action plans.`,
        `Champion continuous improvement by documenting best practices and leading sprint-style experiments.`,
      ]

      const requirements = [
        `3+ years of experience in ${categoryTitle.toLowerCase()} operations or leadership roles.`,
        'Proven ability to influence stakeholders and manage complex projects in fast-paced environments.',
        'Comfort interpreting performance dashboards and presenting insights to senior leadership.',
        'Availability to travel occasionally to support launches, audits, and partnership meetings.',
      ]

      const responsibilitiesText = responsibilities.map((item) => `- ${item}`).join('\n')
      const requirementsText = requirements.map((item) => `- ${item}`).join('\n')
      const jobIntro = `Help scale our ${categoryTitle.toLowerCase()} footprint by combining hands-on execution with strategic thinking.`

      const fullDescription = [
        `Job Intro:\n${jobIntro}`,
        `Key Responsibilities:\n${responsibilitiesText}`,
        `Requirements:\n${requirementsText}`,
        `Compensation:\n- $${salary.toLocaleString()} annual salary with bonus potential`,
      ].join('\n\n')

      jobsToSeed.push({
        slug: slugBase,
        data: {
          slug: slugBase,
          title: `${categoryTitle} Lead ${i}`,
          description: fullDescription,
          jobIntro,
          keyResponsibilities: responsibilitiesText,
          requirements: requirementsText,
          location: cities[(categoryIndex + i) % cities.length],
          salary,
          applicantLimit: 120,
          endDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
          hiringFrom: 'Global',
          hiringForCompany: null,
          basicMonthlySalaryUSD: monthly,
          transportation: i % 2 === 0,
          accommodation: i % 3 === 0,
          freeMeals: i % 2 === 1,
          bonuses: true,
          companyCar: categoryIndex % 2 === 0 && i === 4,
          visaProvided: i % 2 === 0,
          annualTicket: i % 3 === 0,
          salaryRange: `$${(salary - 5000).toLocaleString()} - $${(salary + 8000).toLocaleString()} annual`,
          employerId: emp.id,
          category,
          jobType: JobType.FULL_TIME,
          experience: Experience.MID_SENIOR_LEVEL,
          status: JobStatus.ACTIVE,
        },
      })
    }
  })

  for (const job of jobsToSeed) {
    await prisma.job.upsert({
      where: { slug: job.slug },
      update: job.data,
      create: job.data,
    })
  }

  await prisma.job.upsert({
    where: { slug: 'agency-sales-manager' },
    update: {
      title: 'Regional Sales Manager',
      description: `Job Intro:
Lead national sales hiring for a rapidly growing consumer brand.

Key Responsibilities:
- Partner with client leadership to define sales expansion roadmap.
- Source and manage top-performing sales leaders across multiple markets.
- Coordinate interview logistics and success profiles with client stakeholders.
- Track hiring funnels and present weekly performance insights.

Requirements:
- 5+ years of experience in recruitment agencies or RPO engagements.
- Strong client advisory skills and ability to manage multiple searches.
- Proven success in filling senior commercial positions.
- Excellent communication, presentation, and stakeholder management skills.

Compensation:
- $78,000 annual base with quarterly performance incentives.`,
      jobIntro: 'Lead national sales hiring for a rapidly growing consumer brand.',
      keyResponsibilities: `- Partner with client leadership to define sales expansion roadmap.
- Source and manage top-performing sales leaders across multiple markets.
- Coordinate interview logistics and success profiles with client stakeholders.
- Track hiring funnels and present weekly performance insights.`,
      requirements: `- 5+ years of experience in recruitment agencies or RPO engagements.
- Strong client advisory skills and ability to manage multiple searches.
- Proven success in filling senior commercial positions.
- Excellent communication, presentation, and stakeholder management skills.`,
      location: 'Remote - MENA Region',
      salary: 78000,
      applicantLimit: 80,
      endDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 21),
      hiringFrom: 'MENA Region',
      hiringForCompany: 'Bright Future Retail Group',
      basicMonthlySalaryUSD: Math.round(78000 / 12),
      transportation: false,
      accommodation: false,
      freeMeals: false,
      bonuses: true,
      companyCar: false,
      visaProvided: true,
      annualTicket: true,
      salaryRange: '$70,000 - $85,000 annual',
      employerId: agency.id,
      category: JobCategory.FASHION_RETAIL,
      jobType: JobType.FULL_TIME,
      experience: Experience.MID_SENIOR_LEVEL,
      status: JobStatus.ACTIVE,
    },
    create: {
      slug: 'agency-sales-manager',
      title: 'Regional Sales Manager',
      description: `Job Intro:
Lead national sales hiring for a rapidly growing consumer brand.

Key Responsibilities:
- Partner with client leadership to define sales expansion roadmap.
- Source and manage top-performing sales leaders across multiple markets.
- Coordinate interview logistics and success profiles with client stakeholders.
- Track hiring funnels and present weekly performance insights.

Requirements:
- 5+ years of experience in recruitment agencies or RPO engagements.
- Strong client advisory skills and ability to manage multiple searches.
- Proven success in filling senior commercial positions.
- Excellent communication, presentation, and stakeholder management skills.

Compensation:
- $78,000 annual base with quarterly performance incentives.`,
      jobIntro: 'Lead national sales hiring for a rapidly growing consumer brand.',
      keyResponsibilities: `- Partner with client leadership to define sales expansion roadmap.
- Source and manage top-performing sales leaders across multiple markets.
- Coordinate interview logistics and success profiles with client stakeholders.
- Track hiring funnels and present weekly performance insights.`,
      requirements: `- 5+ years of experience in recruitment agencies or RPO engagements.
- Strong client advisory skills and ability to manage multiple searches.
- Proven success in filling senior commercial positions.
- Excellent communication, presentation, and stakeholder management skills.`,
      location: 'Remote - MENA Region',
      salary: 78000,
      applicantLimit: 80,
      endDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 21),
      hiringFrom: 'MENA Region',
      hiringForCompany: 'Bright Future Retail Group',
      basicMonthlySalaryUSD: Math.round(78000 / 12),
      transportation: false,
      accommodation: false,
      freeMeals: false,
      bonuses: true,
      companyCar: false,
      visaProvided: true,
      annualTicket: true,
      salaryRange: '$70,000 - $85,000 annual',
      employerId: agency.id,
      category: JobCategory.FASHION_RETAIL,
      jobType: JobType.FULL_TIME,
      experience: Experience.MID_SENIOR_LEVEL,
      status: JobStatus.ACTIVE,
    },
  })

  await prisma.settings.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, cryptoCurrenciesCount: 5 }
  })

  // Seed news items
  const newsSeed = [
    {
      title: 'Welcome to Our Job Board',
      content:
        'We are excited to launch our new job board platform. Browse tailored roles, upload your resume, and receive smart recommendations that match your profile. Employers can publish openings, review ATS insights, and manage candidate pipelines in one workspace.',
      priority: 'HIGH' as const,
      category: 'Announcement',
      targetAudience: 'ALL' as const,
      displayPosition: 'BANNER' as const,
      imageUrl: '/default-news-hero.png',
      expiresAt: null,
      active: true,
    },
    {
      title: 'New Employer Analytics Dashboard',
      content:
        'Hiring teams now get real-time analytics on applicant flow, PhoenixMatch Scores™, and conversion funnels. Use the dashboard to spot bottlenecks, export CSV reports, and share shortlists with stakeholders in one click.',
      priority: 'MEDIUM' as const,
      category: 'Update',
      targetAudience: 'EMPLOYERS' as const,
      displayPosition: 'SIDEBAR' as const,
      imageUrl: '/default-news-sidebar.png',
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
      active: true,
    },
    {
      title: 'Candidate Spotlight: How to Stand Out',
      content:
        'Attend our live webinar this Friday to learn how recruiters evaluate ATS reports, what makes a compelling profile, and how to tailor your resume for specific job descriptions. Seats are limited—reserve yours today!',
      priority: 'LOW' as const,
      category: 'Event',
      targetAudience: 'CANDIDATES' as const,
      displayPosition: 'MODAL' as const,
      imageUrl: null,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
      active: true,
    },
  ]

  await prisma.newsItem.deleteMany({
    where: { title: { in: newsSeed.map((item) => item.title) } },
  })

  for (const item of newsSeed) {
    await prisma.newsItem.create({
      data: item,
    })
  }

  console.log('Seed complete. Admin: wael@local.test / myname')
}
main().catch(e=>{ console.error(e); process.exit(1) }).finally(()=>process.exit())
