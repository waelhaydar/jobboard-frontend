require('dotenv').config();
const { Client, Databases } = require('node-appwrite');

// Initialize Appwrite client
const client = new Client()
  .setEndpoint(process.env.APPWRITE_ENDPOINT || '')
  .setProject(process.env.APPWRITE_PROJECT_ID || '')
  .setKey(process.env.APPWRITE_API_KEY || '');

const databases = new Databases(client);
const DATABASE_ID = process.env.APPWRITE_DATABASE_ID || '';

async function listJobs() {
  try {
    const response = await databases.listDocuments(DATABASE_ID, 'jobs');
    console.log('\n📋 Jobs found:', response.documents.length, '\n');
    response.documents.forEach((job, index) => {
      console.log(`${index + 1}. ${job.title}`);
      console.log(`   Category: ${job.category}`);
      console.log(`   Location: ${job.location}`);
      console.log(`   Salary: ${job.salary} ${job.salaryType}`);
      console.log(`   Experience: ${job.experience}`);
      console.log(`   Status: ${job.status}`);
      console.log('');
    });
  } catch (error) {
    console.error('❌ Error listing jobs:', error.message);
    if (error.response) {
      console.error('Response:', error.response);
    }
  }
}

listJobs();
