require('dotenv').config();
const bcrypt = require('bcrypt');
const { Client, Databases, ID } = require('node-appwrite');

const client = new Client()
  .setEndpoint(process.env.APPWRITE_ENDPOINT || '')
  .setProject(process.env.APPWRITE_PROJECT_ID || '')
  .setKey(process.env.APPWRITE_API_KEY || '');
const databases = new Databases(client);
const DATABASE_ID = process.env.APPWRITE_DATABASE_ID || '';

async function createDoc(collectionId, data) {
  return await databases.createDocument(DATABASE_ID, collectionId, ID.unique(), data);
}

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

const loremDescription = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.";

async function seed() {
  console.log('🌱 Seeding Appwrite database...');

  // Admin
  const admin = await createDoc('admins', {
    email: 'admin@phoenixhired.com',
    password: await bcrypt.hash('admin123', 10)
  });

  // Employers
  const employers = [];
  for (let i = 1; i <= 8; i++) {
    const employer = await createDoc('employers', {
      companyName: `Test Company ${i}`,
      email: `company${i}@test.com`,
      password: await bcrypt.hash('password123', 10),
      approved: true,
      approvalStatus: 'approved',
      phoenixFlames: 100,
      createdAt: new Date().toISOString(),
      featured: false
    });
    employers.push(employer);
  }

  // Jobs
  let jobCounter = 1;
  for (const category of categories) {
    for (let i = 1; i <= 4; i++) {
      const employer = employers[(jobCounter - 1) % employers.length];
      await createDoc('jobs', {
        title: `Test Job ${jobCounter}`,
        description: loremDescription,
        location: 'Dubai, UAE',
        salary: 5000 + (jobCounter * 100),
        salaryType: 'MONTHLY',
        jobType: 'FULL_TIME',
        category: category,
        experience: 'ENTRY_LEVEL',
        employerId: employer.$id,
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        slug: `test-job-${jobCounter}-${category.toLowerCase()}`,
        createdAt: new Date().toISOString(),
        status: 'active',
        applicationsCount: 0
      });
      jobCounter++;
    }
  }

  // Candidates
  await createDoc('candidates', {
    email: 'candidate@test.com',
    password: await bcrypt.hash('password123', 10),
    createdAt: new Date().toISOString()
  });

  // News
  await createDoc('news', {
    title: 'Welcome to Phoenix Hired!',
    content: loremDescription,
    priority: 'HIGH',
    targetAudience: 'ALL',
    displayPosition: 'BANNER',
    createdAt: new Date().toISOString()
  });

  // Settings
  await createDoc('settings', {
    cryptoCurrenciesCount: 5
  });

  console.log('✅ Database seeded successfully!');
  console.log(`📊 Created: 1 admin, ${employers.length} employers, ${jobCounter-1} jobs, 1 candidate, 1 news item`);
}

seed()
  .catch(console.error);
