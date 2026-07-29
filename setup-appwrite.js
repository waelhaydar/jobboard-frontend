import { Client, Databases, ID, Permission, Role } from 'node-appwrite';
import 'dotenv/config';

// Initialize Appwrite client
const client = new Client()
  .setEndpoint(process.env.APPWRITE_ENDPOINT || '')
  .setProject(process.env.APPWRITE_PROJECT_ID || '')
  .setKey(process.env.APPWRITE_API_KEY || '');

const databases = new Databases(client);

async function setupAppwrite() {
  console.log('🚀 Setting up Appwrite...');

  try {
    // Step 1: Use existing database from .env
    const DATABASE_ID = process.env.APPWRITE_DATABASE_ID;
    if (!DATABASE_ID) {
      throw new Error('APPWRITE_DATABASE_ID not set in .env');
    }
    console.log(`Using database ID: ${DATABASE_ID}`);

    // Step 2: Define collections and attributes
    const COLLECTIONS = {
      admins: {
        id: 'admins',
        name: 'Admins',
        attributes: [
          { key: 'email', type: 'string', required: true, size: 255 },
          { key: 'password', type: 'string', required: true, size: 255 },
          { key: 'name', type: 'string', required: false, size: 255 }
        ]
      },
      candidates: {
        id: 'candidates',
        name: 'Candidates',
        attributes: [
          { key: 'email', type: 'string', required: true, size: 255 },
          { key: 'password', type: 'string', required: true, size: 255 },
          { key: 'name', type: 'string', required: false, size: 255 },
          { key: 'address', type: 'string', required: false, size: 1000 },
          { key: 'mobileNumber', type: 'string', required: false, size: 50 },
          { key: 'createdAt', type: 'datetime', required: true },
        ],
      },
      employers: {
        id: 'employers',
        name: 'Employers',
        attributes: [
          { key: 'companyName', type: 'string', required: true, size: 255 },
          { key: 'email', type: 'string', required: true, size: 255 },
          { key: 'password', type: 'string', required: true, size: 255 },
          { key: 'approved', type: 'boolean', required: true },
          { key: 'approvalStatus', type: 'string', required: true, size: 50 },
          { key: 'companyDescription', type: 'string', required: false, size: 5000 },
          { key: 'website', type: 'string', required: false, size: 255 },
          { key: 'industry', type: 'string', required: false, size: 255 },
          { key: 'companySize', type: 'string', required: false, size: 50 },
          { key: 'type', type: 'string', required: false, size: 50 },
          { key: 'phone', type: 'string', required: false, size: 50 },
          { key: 'address', type: 'string', required: false, size: 1000 },
          { key: 'imageUrl', type: 'string', required: false, size: 1000 },
          { key: 'hrName', type: 'string', required: false, size: 255 },
          { key: 'hrEmail', type: 'string', required: false, size: 255 },
          { key: 'hrTitle', type: 'string', required: false, size: 255 },
          { key: 'hrWhatsPhone', type: 'string', required: false, size: 50 },
          { key: 'rejectionReason', type: 'string', required: false, size: 1000 },
          { key: 'rejectedAt', type: 'datetime', required: false },
          { key: 'phoenixFlames', type: 'integer', required: true },
          { key: 'featured', type: 'boolean', required: true },
          { key: 'createdAt', type: 'datetime', required: true },
        ],
      },
      jobs: {
        id: 'jobs',
        name: 'Jobs',
        attributes: [
          { key: 'title', type: 'string', required: true, size: 500 },
          { key: 'description', type: 'string', required: true, size: 10000 },
          { key: 'location', type: 'string', required: true, size: 500 },
          { key: 'salary', type: 'integer', required: true },
          { key: 'salaryType', type: 'string', required: true, size: 50 },
          { key: 'jobType', type: 'string', required: true, size: 50 },
          { key: 'category', type: 'string', required: true, size: 255 },
          { key: 'experience', type: 'string', required: true, size: 100 },
          { key: 'employerId', type: 'string', required: true, size: 255 },
          { key: 'status', type: 'string', required: true, size: 50 },
          { key: 'applicationsCount', type: 'integer', required: true },
          { key: 'slug', type: 'string', required: true, size: 500 },
          { key: 'endDate', type: 'datetime', required: true },
          { key: 'createdAt', type: 'datetime', required: true },
          { key: 'jobIntro', type: 'string', required: false, size: 5000 },
          { key: 'keyResponsibilities', type: 'string', required: false, size: 10000 },
          { key: 'requirements', type: 'string', required: false, size: 10000 },
          { key: 'vacancies', type: 'integer', required: false },
          { key: 'applicantLimit', type: 'integer', required: false },
          { key: 'isHidden', type: 'boolean', required: false },
          { key: 'hiddenAt', type: 'datetime', required: false },
          { key: 'isArchived', type: 'boolean', required: false },
          { key: 'archivedAt', type: 'datetime', required: false },
          { key: 'hiringFrom', type: 'string', required: false, size: 255 },
          { key: 'hiringForCompany', type: 'string', required: false, size: 255 },
          { key: 'basicMonthlySalaryUSD', type: 'integer', required: false },
          { key: 'transportation', type: 'boolean', required: false },
          { key: 'accommodation', type: 'boolean', required: false },
          { key: 'freeMeals', type: 'boolean', required: false },
          { key: 'bonuses', type: 'boolean', required: false },
          { key: 'companyCar', type: 'boolean', required: false },
          { key: 'visaProvided', type: 'boolean', required: false },
          { key: 'annualTicket', type: 'boolean', required: false },
          { key: 'requiredYearsExperience', type: 'integer', required: false },
          { key: 'requiredEducationLevel', type: 'string', required: false, size: 100 },
          { key: 'requiredCareerLevel', type: 'string', required: false, size: 100 },
          { key: 'views', type: 'integer', required: false },
        ],
      },
      applications: {
        id: 'applications',
        name: 'Applications',
        attributes: [
          { key: 'jobId', type: 'string', required: true, size: 255 },
          { key: 'employerId', type: 'string', required: true, size: 255 },
          { key: 'candidateId', type: 'string', required: true, size: 255 },
          { key: 'resumePath', type: 'string', required: true, size: 1000 },
          { key: 'coverLetter', type: 'string', required: false, size: 5000 },
          { key: 'skills', type: 'string', required: false, size: 2000 },
          { key: 'score', type: 'integer', required: false },
          { key: 'status', type: 'string', required: true, size: 50 },
          { key: 'createdAt', type: 'datetime', required: true },
        ],
      },
      notifications: {
        id: 'notifications',
        name: 'Notifications',
        attributes: [
          { key: 'title', type: 'string', required: true, size: 500 },
          { key: 'body', type: 'string', required: true, size: 5000 },
          { key: 'userId', type: 'string', required: true, size: 255 },
          { key: 'userType', type: 'string', required: true, size: 50 },
          { key: 'read', type: 'boolean', required: true },
          { key: 'applicationId', type: 'string', required: false, size: 255 },
          { key: 'createdAt', type: 'datetime', required: true },
        ],
      },
      news: {
        id: 'news',
        name: 'News',
        attributes: [
          { key: 'title', type: 'string', required: true, size: 500 },
          { key: 'content', type: 'string', required: true, size: 10000 },
          { key: 'priority', type: 'string', required: true, size: 50 },
          { key: 'category', type: 'string', required: false, size: 255 },
          { key: 'targetAudience', type: 'string', required: true, size: 50 },
          { key: 'displayPosition', type: 'string', required: true, size: 50 },
          { key: 'createdAt', type: 'datetime', required: true },
        ],
      },
      settings: {
        id: 'settings',
        name: 'Settings',
        attributes: [
          { key: 'cryptoCurrenciesCount', type: 'integer', required: true },
        ],
      },
      pendingCandidates: {
        id: 'pendingCandidates',
        name: 'Pending Candidates',
        attributes: [
          { key: 'email', type: 'string', required: true, size: 255 },
          { key: 'password', type: 'string', required: true, size: 255 },
          { key: 'verificationCodeHash', type: 'string', required: true, size: 255 },
          { key: 'verificationExpiresAt', type: 'string', required: true, size: 255 },
          { key: 'attempts', type: 'integer', required: true },
          { key: 'createdAt', type: 'datetime', required: true },
        ],
      },
      pendingEmployers: {
        id: 'pendingEmployers',
        name: 'Pending Employers',
        attributes: [
          { key: 'companyName', type: 'string', required: true, size: 255 },
          { key: 'email', type: 'string', required: true, size: 255 },
          { key: 'password', type: 'string', required: true, size: 255 },
          { key: 'hrName', type: 'string', required: false, size: 255 },
          { key: 'phone', type: 'string', required: false, size: 50 },
          { key: 'website', type: 'string', required: false, size: 255 },
          { key: 'industry', type: 'string', required: false, size: 255 },
          { key: 'companySize', type: 'string', required: false, size: 50 },
          { key: 'verificationCodeHash', type: 'string', required: true, size: 255 },
          { key: 'verificationExpiresAt', type: 'string', required: true, size: 255 },
          { key: 'attempts', type: 'integer', required: true },
          { key: 'createdAt', type: 'datetime', required: true },
        ],
      },
      interviews: {
        id: 'interviews',
        name: 'Interviews',
        attributes: [
          { key: 'candidateId', type: 'string', required: true, size: 255 },
          { key: 'employerId', type: 'string', required: true, size: 255 },
          { key: 'jobId', type: 'string', required: true, size: 255 },
          { key: 'applicationId', type: 'string', required: true, size: 255 },
          { key: 'dateTime', type: 'datetime', required: true },
          { key: 'status', type: 'string', required: true, size: 50 }
        ]
      },
      contracts: {
        id: 'contracts',
        name: 'Contracts',
        attributes: [
          { key: 'candidateId', type: 'string', required: true, size: 255 },
          { key: 'employerId', type: 'string', required: true, size: 255 },
          { key: 'jobId', type: 'string', required: true, size: 255 },
          { key: 'applicationId', type: 'string', required: true, size: 255 },
          { key: 'status', type: 'string', required: true, size: 50 },
          { key: 'signedAt', type: 'datetime', required: false }
        ]
      },
      payments: {
        id: 'payments',
        name: 'Payments',
        attributes: [
          { key: 'employerId', type: 'string', required: true, size: 255 },
          { key: 'amount', type: 'integer', required: true },
          { key: 'status', type: 'string', required: true, size: 50 },
          { key: 'type', type: 'string', required: true, size: 50 },
          { key: 'createdAt', type: 'datetime', required: true }
        ]
      },
      cvData: {
        id: 'cvData',
        name: 'CV Data',
        attributes: [
          { key: 'candidateId', type: 'string', required: true, size: 255 },
          { key: 'filePath', type: 'string', required: true, size: 1000 },
          { key: 'parsedData', type: 'string', required: false, size: 10000 },
          { key: 'uploadedAt', type: 'datetime', required: true }
        ]
      },
      jobViews: {
        id: 'jobViews',
        name: 'Job Views',
        attributes: [
          { key: 'jobId', type: 'string', required: true, size: 255 },
          { key: 'viewerIp', type: 'string', required: false, size: 255 },
          { key: 'viewedAt', type: 'datetime', required: true }
        ]
      }
    };

    // Step 3: Create collections and attributes
    for (const [key, collection] of Object.entries(COLLECTIONS)) {
      let col;
      try {
        col = await databases.getCollection(DATABASE_ID, collection.id);
        console.log(`ℹ️ Collection ${collection.name} already exists`);
      } catch (err) {
        console.log(`📁 Creating collection: ${collection.name}...`);
        col = await databases.createCollection(
          DATABASE_ID,
          collection.id,
          collection.name,
          [
            Permission.read(Role.any()),
            Permission.create(Role.any()),
            Permission.update(Role.any()),
            Permission.delete(Role.any())
          ]
        );
        console.log(`✅ Collection ${collection.name} created`);
      }

      // Create attributes
      for (const attr of collection.attributes) {
        try {
          console.log(`  📝 Creating attribute ${attr.key}...`);
          if (attr.type === 'string') {
            await databases.createStringAttribute(
              DATABASE_ID,
              collection.id,
              attr.key,
              attr.size,
              attr.required
            );
          } else if (attr.type === 'integer') {
            await databases.createIntegerAttribute(
              DATABASE_ID,
              collection.id,
              attr.key,
              attr.required
            );
          } else if (attr.type === 'boolean') {
            await databases.createBooleanAttribute(
              DATABASE_ID,
              collection.id,
              attr.key,
              attr.required
            );
          } else if (attr.type === 'datetime') {
            await databases.createDatetimeAttribute(
              DATABASE_ID,
              collection.id,
              attr.key,
              attr.required
            );
          }
          console.log(`  ✅ Attribute ${attr.key} created`);
        } catch (attrErr) {
          if (attrErr.type === 'attribute_already_exists') {
            console.log(`  ℹ️ Attribute ${attr.key} already exists`);
          } else {
            console.error(`  ❌ Error creating attribute ${attr.key}:`, attrErr.message);
          }
        }
      }
    }

    console.log('\n🎉 Appwrite setup complete!');
    console.log(`📦 Database ID: ${DATABASE_ID}`);
  } catch (error) {
    console.error('❌ Error:', error);
    if (error.response) {
      console.error('Response:', error.response);
    }
  }
}

setupAppwrite();
