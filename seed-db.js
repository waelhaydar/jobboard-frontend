import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function seed() {
  console.log('🌱 Seeding database...');

  // Admin
  const admin = await prisma.admin.create({
    data: {
      email: 'admin@phoenixhired.com',
      name: 'Admin User',
      password: await bcrypt.hash('admin123', 10)
    }
  });

  // Employers
  const employer1 = await prisma.employer.create({
    data: {
      companyName: 'Tech Solutions Inc',
      email: 'hr@techsolutions.com',
      password: await bcrypt.hash('password123', 10),
      approved: true,
      approvalStatus: 'approved',
      companyDescription: 'Leading technology solutions provider',
      website: 'https://techsolutions.com',
      industry: 'Technology',
      companySize: '50-100',
      phoenixFlames: 100
    }
  });

  const employer2 = await prisma.employer.create({
    data: {
      companyName: 'Global Retail Corp',
      email: 'jobs@globalretail.com',
      password: await bcrypt.hash('password123', 10),
      approved: true,
      approvalStatus: 'approved',
      companyDescription: 'International retail chain',
      industry: 'Retail',
      companySize: '500+',
      phoenixFlames: 50
    }
  });

  // Jobs
  const job1 = await prisma.job.create({
    data: {
      title: 'Senior Software Developer',
      description: 'We are looking for an experienced software developer to join our team.',
      location: 'Dubai, UAE',
      salary: 120000,
      salaryType: 'ANNUAL',
      jobType: 'FULL_TIME',
      category: 'ELECTRONICS',
      experience: 'MID_SENIOR_LEVEL',
      employerId: employer1.id,
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      slug: 'senior-software-developer-tech-solutions'
    }
  });

  const job2 = await prisma.job.create({
    data: {
      title: 'Store Manager',
      description: 'Manage daily operations of our retail store.',
      location: 'Abu Dhabi, UAE',
      salary: 8000,
      salaryType: 'MONTHLY',
      jobType: 'FULL_TIME',
      category: 'FASHION_RETAIL',
      experience: 'ASSOCIATE',
      employerId: employer2.id,
      endDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
      slug: 'store-manager-global-retail'
    }
  });

  // Candidates
  const candidate1 = await prisma.candidate.create({
    data: {
      email: 'john.doe@email.com',
      password: await bcrypt.hash('password123', 10),
      name: 'John Doe',
      address: 'Dubai, UAE',
      mobileNumber: '+971501234567'
    }
  });

  const candidate2 = await prisma.candidate.create({
    data: {
      email: 'jane.smith@email.com',
      password: await bcrypt.hash('password123', 10),
      name: 'Jane Smith',
      address: 'Abu Dhabi, UAE',
      mobileNumber: '+971507654321'
    }
  });

  // News
  await prisma.newsItem.create({
    data: {
      title: 'Welcome to Phoenix Hired!',
      content: 'Your premier job board platform is now live. Start exploring opportunities today!',
      priority: 'HIGH',
      category: 'Announcement',
      targetAudience: 'ALL',
      displayPosition: 'BANNER'
    }
  });

  // Settings
  await prisma.settings.create({
    data: {
      cryptoCurrenciesCount: 5
    }
  });

  console.log('✅ Database seeded successfully!');
  console.log(`📊 Created: 1 admin, 2 employers, 2 jobs, 2 candidates, 1 news item`);
}

seed()
  .catch(console.error)
  .finally(() => prisma.$disconnect());