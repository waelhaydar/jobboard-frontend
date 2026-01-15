import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const categories = [
  'FOOD_RETAIL',
  'FASHION_RETAIL', 
  'AUTOMOTIVE_RETAIL',
  'RESTAURANTS',
  'HOTELS',
  'ELECTRONICS',
  'HOME_DIY',
  'SCHOOLS'
];

const loremDescription = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.";

async function seed() {
  console.log('🌱 Clearing and seeding database...');

  // Clear existing data
  await prisma.job.deleteMany();
  await prisma.employer.deleteMany();
  await prisma.candidate.deleteMany();
  await prisma.admin.deleteMany();
  await prisma.newsItem.deleteMany();
  await prisma.settings.deleteMany();

  // Admin
  await prisma.admin.create({
    data: {
      email: 'admin@phoenixhired.com',
      name: 'Admin User',
      password: await bcrypt.hash('admin123', 10)
    }
  });

  // Employers
  const employers = [];
  for (let i = 1; i <= 8; i++) {
    const employer = await prisma.employer.create({
      data: {
        companyName: `Test Company ${i}`,
        email: `company${i}@test.com`,
        password: await bcrypt.hash('password123', 10),
        approved: true,
        approvalStatus: 'approved',
        companyDescription: loremDescription,
        phoenixFlames: 100
      }
    });
    employers.push(employer);
  }

  // Jobs - 4 per category
  let jobCounter = 1;
  for (const category of categories) {
    for (let i = 1; i <= 4; i++) {
      await prisma.job.create({
        data: {
          title: `Test Job ${jobCounter}`,
          description: loremDescription,
          location: 'Dubai, UAE',
          salary: 5000 + (jobCounter * 100),
          salaryType: 'MONTHLY',
          jobType: 'FULL_TIME',
          category: category,
          experience: 'ENTRY_LEVEL',
          employerId: employers[(jobCounter - 1) % employers.length].id,
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          slug: `test-job-${jobCounter}-${category.toLowerCase()}`
        }
      });
      jobCounter++;
    }
  }

  // Candidates
  await prisma.candidate.create({
    data: {
      email: 'candidate@test.com',
      password: await bcrypt.hash('password123', 10),
      name: 'Test Candidate',
      address: 'Dubai, UAE'
    }
  });

  // News
  await prisma.newsItem.create({
    data: {
      title: 'Welcome to Phoenix Hired!',
      content: loremDescription,
      priority: 'HIGH',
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
  console.log(`📊 Created: 1 admin, 8 employers, 32 jobs (4 per category), 1 candidate`);
}

seed()
  .catch(console.error)
  .finally(() => prisma.$disconnect());