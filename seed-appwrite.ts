import 'dotenv/config';
import bcrypt from 'bcrypt';
import { 
  adminStorage, 
  candidateStorage, 
  employerStorage, 
  jobStorage, 
  newsStorage, 
  settingsStorage 
} from './lib/appwriteStorage.js';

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
  console.log('🌱 Seeding Appwrite database...');

  // Admin
  const admin = await adminStorage.create({
    email: 'admin@phoenixhired.com',
    name: 'Admin User',
    password: await bcrypt.hash('admin123', 10)
  });

  // Employers
  const employers = [];
  for (let i = 1; i <= 8; i++) {
    const employer = await employerStorage.create({
      companyName: `Test Company ${i}`,
      email: `company${i}@test.com`,
      password: await bcrypt.hash('password123', 10),
      approved: true,
      approvalStatus: 'approved',
      companyDescription: loremDescription,
      phoenixFlames: 100,
      createdAt: new Date().toISOString()
    });
    employers.push(employer);
  }

  // Jobs - 4 per category
  let jobCounter = 1;
  for (const category of categories) {
    for (let i = 1; i <= 4; i++) {
      const employer = employers[(jobCounter - 1) % employers.length];
      await jobStorage.create({
        title: `Test Job ${jobCounter}`,
        description: loremDescription,
        location: 'Dubai, UAE',
        salary: 5000 + (jobCounter * 100),
        salaryType: 'MONTHLY',
        jobType: 'FULL_TIME',
        category: category,
        experience: 'ENTRY_LEVEL',
        employerId: employer.id,
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        slug: `test-job-${jobCounter}-${category.toLowerCase()}`,
        createdAt: new Date().toISOString()
      });
      jobCounter++;
    }
  }

  // Candidates
  await candidateStorage.create({
    email: 'candidate@test.com',
    password: await bcrypt.hash('password123', 10),
    name: 'Test Candidate',
    address: 'Dubai, UAE',
    createdAt: new Date().toISOString()
  });

  // News
  await newsStorage.create({
    title: 'Welcome to Phoenix Hired!',
    content: loremDescription,
    priority: 'HIGH',
    targetAudience: 'ALL',
    displayPosition: 'BANNER',
    createdAt: new Date().toISOString()
  });

  // Settings
  await settingsStorage.create({
    cryptoCurrenciesCount: 5
  });

  console.log('✅ Database seeded successfully!');
  console.log(`📊 Created: 1 admin, ${employers.length} employers, ${jobCounter-1} jobs, 1 candidate, 1 news item`);
}

seed()
  .catch(console.error);
