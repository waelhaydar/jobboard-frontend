import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkDatabase() {
  try {
    console.log('🔍 Checking database connection...\n');
    
    // Test connection
    await prisma.$connect();
    console.log('✅ Database connection successful!\n');
    
    // Get table counts
    const [
      adminCount,
      candidateCount,
      employerCount,
      jobCount,
      applicationCount,
      interviewCount,
      notificationCount,
      paymentCount,
      newsCount
    ] = await Promise.all([
      prisma.admin.count(),
      prisma.candidate.count(),
      prisma.employer.count(),
      prisma.job.count(),
      prisma.application.count(),
      prisma.interview.count(),
      prisma.notification.count(),
      prisma.payment.count(),
      prisma.newsItem.count()
    ]);
    
    console.log('📊 Database Statistics:');
    console.log('========================');
    console.log(`👤 Admins: ${adminCount}`);
    console.log(`🎯 Candidates: ${candidateCount}`);
    console.log(`🏢 Employers: ${employerCount}`);
    console.log(`💼 Jobs: ${jobCount}`);
    console.log(`📝 Applications: ${applicationCount}`);
    console.log(`🤝 Interviews: ${interviewCount}`);
    console.log(`🔔 Notifications: ${notificationCount}`);
    console.log(`💳 Payments: ${paymentCount}`);
    console.log(`📰 News Items: ${newsCount}\n`);
    
    // Check recent activity
    const recentJobs = await prisma.job.findMany({
      take: 3,
      orderBy: { createdAt: 'desc' },
      select: {
        title: true,
        createdAt: true,
        status: true,
        employer: {
          select: { companyName: true }
        }
      }
    });
    
    if (recentJobs.length > 0) {
      console.log('🕒 Recent Jobs:');
      console.log('================');
      recentJobs.forEach(job => {
        console.log(`• ${job.title} by ${job.employer.companyName} (${job.status}) - ${job.createdAt.toLocaleDateString()}`);
      });
      console.log('');
    }
    
    // Check pending employers
    const pendingEmployers = await prisma.employer.count({
      where: { approved: false }
    });
    
    if (pendingEmployers > 0) {
      console.log(`⏳ Pending employer approvals: ${pendingEmployers}`);
    }
    
    // Check active jobs
    const activeJobs = await prisma.job.count({
      where: { status: 'ACTIVE' }
    });
    
    console.log(`🟢 Active jobs: ${activeJobs}`);
    
    console.log('\n✅ Database check completed successfully!');
    
  } catch (error) {
    console.error('❌ Database check failed:', error.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

checkDatabase();