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
      description: 'Manage store operations, staff, inventory.',
      jobIntro: 'Join our dynamic retail team as a Store Manager and lead a high-performing team in one of our flagship downtown locations.',
      keyResponsibilities: 'Oversee daily store operations, manage staff scheduling and performance, handle inventory management, ensure customer satisfaction, and meet sales targets.',
      requirements: '5+ years retail management experience, strong leadership skills, excellent communication abilities, and proficiency in inventory management systems.',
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
      description: 'Assist store manager in daily tasks and staff scheduling.',
      jobIntro: 'Support our Store Manager in maintaining excellent store operations and team performance in our busy city center location.',
      keyResponsibilities: 'Assist in staff scheduling, handle customer inquiries, support inventory management, train new employees, and ensure store cleanliness and organization.',
      requirements: '3+ years retail experience, strong organizational skills, customer service orientation, and ability to work flexible hours.',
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
      description: 'Customer service, sales, and merchandising.',
      jobIntro: 'Be the face of our brand in our popular mall location, providing exceptional customer service and driving sales.',
      keyResponsibilities: 'Assist customers with product selection, process sales transactions, maintain store displays, handle customer inquiries, and ensure store cleanliness.',
      requirements: 'High school diploma or equivalent, excellent communication skills, customer service experience preferred, and ability to stand for extended periods.',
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
      description: 'Manage stock counts, ordering, and supplier coordination.',
      jobIntro: 'Play a crucial role in our supply chain operations by managing inventory levels and ensuring smooth product flow.',
      keyResponsibilities: 'Conduct regular inventory counts, place orders with suppliers, coordinate deliveries, maintain inventory records, and identify stock discrepancies.',
      requirements: '2+ years inventory or warehouse experience, attention to detail, basic computer skills, and ability to lift heavy objects.',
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
      description: 'Deliver goods to stores and manage logistics.',
      jobIntro: 'Join our logistics team and ensure timely delivery of products across our regional network.',
      keyResponsibilities: 'Operate delivery vehicles safely, load and unload merchandise, follow delivery routes, maintain vehicle cleanliness, and complete delivery documentation.',
      requirements: 'Valid driver\'s license, clean driving record, ability to lift heavy packages, good navigation skills, and customer service orientation.',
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
    await prisma.job.upsert({
      where: { slug: j.slug },
      update: {},
      create: {
        title: j.title,
        slug: j.slug,
        description: j.description,
        jobIntro: j.jobIntro,
        keyResponsibilities: j.keyResponsibilities,
        requirements: j.requirements,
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
  await prisma.newsItem.createMany({
    data: [
      {
        title: 'Welcome to Our Job Board',
        content: 'We are excited to launch our new job board platform. Find your dream job or post opportunities for top talent.',
        priority: 'HIGH',
        category: 'Announcement',
        targetAudience: 'ALL',
        displayPosition: 'BANNER',
        active: true
      },
      {
        title: 'New Features Added',
        content: 'Check out the latest features including improved search, notifications, and employer dashboards.',
        priority: 'MEDIUM',
        category: 'Update',
        targetAudience: 'ALL',
        displayPosition: 'BANNER',
        active: true
      }
    ]
  })

  console.log('Seed complete. Admin: wael@local.test / myname')
}
main().catch(e=>{ console.error(e); process.exit(1) }).finally(()=>process.exit())
