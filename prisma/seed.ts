import { PrismaClient } from '@prisma/client'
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
      approved: true,
      imageUrl: '/default-company-logo.png',
      about: 'Leading retail corporation with over 50 years of experience in providing quality products and exceptional customer service. We are committed to creating a positive work environment and fostering career growth for our employees.',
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

  const jobs = [
    {
      title: 'Store Manager - Downtown',
      slug: 'store-manager-downtown',
      location: 'New York, USA',
      jobIntro:
        'Join our flagship downtown team and lead a crew of 35+ associates while delivering a best-in-class customer experience for thousands of weekly shoppers.',
      responsibilities: [
        'Own all day-to-day store operations including opening/closing, cash management, merchandising, and visual standards.',
        'Hire, coach, and develop a high-performing sales team through weekly 1:1s, monthly performance reviews, and clear growth plans.',
        'Create weekly schedules that balance labor budgets with peak traffic insights provided by HQ analytics.',
        'Partner with loss prevention to reduce shrink below 0.8% through process audits and staff training.',
        'Lead daily huddles and monthly town halls to reinforce company values, new product launches, and customer feedback themes.'
      ],
      requirements: [
        '7+ years of progressive retail leadership experience, including multi-department responsibility.',
        'Track record of beating sales and NPS targets in fast-paced, high-volume environments.',
        'Expertise with workforce management and inventory systems (Kronos, Oracle, or similar).',
        'Able to work a rotating schedule that includes nights, weekends, and peak retail holidays.',
        'Bachelor’s degree in Business Administration or related field preferred.'
      ],
      salaryRange: '$68,000 - $82,000 annual + quarterly performance bonus',
      hiringFrom: 'USA',
      basicMonthlySalaryUSD: 4000,
      transportation: true,
      accommodation: true,
      freeMeals: false,
      bonuses: true,
      companyCar: false
    },
    {
      title: 'Assistant Store Manager',
      slug: 'assistant-store-manager',
      location: 'Los Angeles, USA',
      jobIntro:
        'Support the Store Manager in running one of our busiest locations, balancing people leadership with hands-on customer engagement.',
      responsibilities: [
        'Co-lead a 25-person team with a focus on onboarding, role-play coaching, and daily floor coverage.',
        'Manage back-of-house operations including receiving, RTVs, transfers, and cycle counts.',
        'Serve as the escalation point for complex customer situations and same-day delivery requests.',
        'Maintain compliance with brand visual guidelines and seasonal marketing campaigns.',
        'Lead store-level hiring events and collaborate with HR on pipeline needs.'
      ],
      requirements: [
        '4+ years experience in specialty retail or big-box leadership roles.',
        'Demonstrated strength in motivating teams and managing conflict with empathy.',
        'Comfortable analyzing KPIs, payroll reports, and conversion funnels to identify improvement opportunities.',
        'Experience with scheduling software and ability to optimise coverage for peak periods.',
        'Associate or Bachelor degree, or equivalent work experience.'
      ],
      salaryRange: '$54,000 - $62,000 annual + store bonus plan',
      hiringFrom: 'USA',
      basicMonthlySalaryUSD: 3000,
      transportation: false,
      accommodation: true,
      freeMeals: true,
      bonuses: false,
      companyCar: false
    },
    {
      title: 'Sales Associate',
      slug: 'sales-associate',
      location: 'Chicago, USA',
      jobIntro:
        'Be the face of our brand on the sales floor—supporting shoppers with product education, styling guidance, and high-energy service.',
      responsibilities: [
        'Deliver 90%+ customer satisfaction scores by following our consultative sales framework.',
        'Maintain zone coverage and recover displays to brand standards throughout each shift.',
        'Execute cross-selling and add-on recommendations tied to current promotions and loyalty offers.',
        'Assist with omni-channel services including BOPIS, curbside pickup, and endless aisle orders.',
        'Contribute to omni-marketing content by collecting customer testimonials and product insights.'
      ],
      requirements: [
        '1+ year in a customer-facing retail or hospitality role.',
        'Strong verbal communication skills and a passion for building customer relationships.',
        'Comfort with mobile POS systems and digital clienteling tools.',
        'Ability to stand for 8-hour shifts and lift up to 25 lbs as part of daily merchandising.',
        'Weekend and evening availability required.'
      ],
      salaryRange: '$17 - $20 per hour + monthly commission',
      hiringFrom: 'USA',
      basicMonthlySalaryUSD: 2500,
      transportation: false,
      accommodation: false,
      freeMeals: false,
      bonuses: true,
      companyCar: false
    },
    {
      title: 'Inventory Specialist',
      slug: 'inventory-specialist',
      location: 'Houston, USA',
      jobIntro:
        'Ensure our stores are always stocked and ready by managing inbound shipments, cycle counts, and vendor relationships.',
      responsibilities: [
        'Receive, process, and reconcile 200+ weekly shipments while maintaining 99% accuracy.',
        'Lead morning stockroom huddles to prioritise restocking and transfers based on sell-through.',
        'Monitor shrink trends and partner with LP on investigations and preventative measures.',
        'Support regional warehouses with RTV coordination and seasonal product launches.',
        'Train new team members on safety protocols, equipment operation, and SOP compliance.'
      ],
      requirements: [
        '3+ years experience in inventory control, warehouse, or supply chain roles.',
        'Proficiency with ERP/IMS systems (Oracle RMS, Manhattan, SAP, etc.).',
        'Comfort operating pallet jacks, lift equipment, and handheld scanners.',
        'Ability to lift up to 50 lbs and work early morning shifts during peak seasons.',
        'Forklift certification preferred but not required.'
      ],
      salaryRange: '$20 - $24 per hour + annual stock refresh',
      hiringFrom: 'USA',
      basicMonthlySalaryUSD: 3500,
      transportation: true,
      accommodation: false,
      freeMeals: true,
      bonuses: false,
      companyCar: true
    },
    {
      title: 'Driver / Delivery',
      slug: 'driver-delivery',
      location: 'Miami, USA',
      jobIntro:
        'Join our logistics team to support store replenishment, same-day customer delivery, and regional pop-up events.',
      responsibilities: [
        'Complete 8-12 daily routes delivering merchandise to stores and VIP customers.',
        'Load and unload trucks using safe lifting techniques and pallet equipment.',
        'Maintain delivery logs, route documentation, and vehicle inspection reports.',
        'Collaborate with dispatch to optimise routes for traffic and weather constraints.',
        'Represent the brand during deliveries with professional, customer-first service.'
      ],
      requirements: [
        'Valid CDL Class B driver’s licence with at least 2 years of commercial driving experience.',
        'Clean driving record and the ability to pass DOT physical/drug screening.',
        'Comfort hauling loads up to 26,000 lbs GVWR and operating lift gates.',
        'Working knowledge of route optimisation tools and electronic logging devices (ELDs).',
        'Bilingual English/Spanish strongly preferred.'
      ],
      salaryRange: '$21 - $25 per hour + performance incentives',
      hiringFrom: 'USA',
      basicMonthlySalaryUSD: 2800,
      transportation: true,
      accommodation: true,
      freeMeals: true,
      bonuses: true,
      companyCar: true
    }
  ]

  for(const j of jobs){
    const responsibilitiesText = j.responsibilities.map((item) => `- ${item}`).join('\n')
    const requirementsText = j.requirements.map((item) => `- ${item}`).join('\n')
    const benefits = [
      j.transportation && 'Transportation allowance',
      j.accommodation && 'Company-provided accommodation',
      j.freeMeals && 'Free daily meals',
      j.bonuses && 'Performance bonuses',
      j.companyCar && 'Company vehicle for business use',
    ].filter(Boolean) as string[]

    const sections = [
      `Job Intro:\n${j.jobIntro}`,
      `Key Responsibilities:\n${responsibilitiesText}`,
      `Requirements:\n${requirementsText}`,
    ]

    if (benefits.length) {
      sections.push(`Benefits & Perks:\n${benefits.map((benefit) => `- ${benefit}`).join('\n')}`)
    }

    sections.push(`Compensation:\n- ${j.salaryRange}`)

    const fullDescription = sections.join('\n\n')

    await prisma.job.upsert({
      where: { slug: j.slug },
      update: {},
      create: {
        title: j.title,
        slug: j.slug,
        description: fullDescription,
        jobIntro: j.jobIntro,
        keyResponsibilities: responsibilitiesText,
        requirements: requirementsText,
        location: j.location,
        salary: 50000, // Add required salary field
        applicantLimit: 100, // Added applicantLimit
        endDate: new Date(new Date().setDate(new Date().getDate() + 14)), // Set endDate to 2 weeks from now
        hiringFrom: j.hiringFrom,
        basicMonthlySalaryUSD: j.basicMonthlySalaryUSD,
        transportation: j.transportation,
        accommodation: j.accommodation,
        freeMeals: j.freeMeals,
        bonuses: j.bonuses,
        companyCar: j.companyCar,
        salaryRange: j.salaryRange,
        employer: {
          connect: { id: emp.id }
        }
      }
    })
  }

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
        'Hiring teams now get real-time analytics on applicant flow, ATS match scores, and conversion funnels. Use the dashboard to spot bottlenecks, export CSV reports, and share shortlists with stakeholders in one click.',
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
