// pages/api/apply.js
import { NextResponse } from 'next/server';
import { authMiddleware } from '../../../lib/authMiddleware';
import { prisma } from '../../../lib/prismaClient';
import fs from 'fs/promises';
import path from 'path';
export const dynamic = 'force-dynamic'
// Function to parse CV using the cv_parser service
async function parseCV(
  fileBuffer: ArrayBuffer,
  filename: string,
  options: {
    jobDescription?: string | null
    requiredYearsExperience?: number | null
    requiredEducationLevel?: string | null
    requiredCareerLevel?: string | null
    jobTitle?: string | null
  } = {},
) {
  try {
    const formData = new FormData();
    formData.append('file', new Blob([fileBuffer]), filename);
    const { jobDescription, requiredYearsExperience, requiredEducationLevel, requiredCareerLevel, jobTitle } = options;
    if (jobDescription) {
      formData.append('job_description', jobDescription);
      if (requiredYearsExperience !== undefined && requiredYearsExperience !== null) {
        formData.append('required_years_experience', String(requiredYearsExperience));
      }
      if (requiredEducationLevel) {
        formData.append('required_education_level', requiredEducationLevel);
      }
      if (requiredCareerLevel) {
        formData.append('required_career_level', requiredCareerLevel);
      }
    }
    if (jobTitle) {
      formData.append('job_title', jobTitle);
    }

    const endpoint = jobDescription ? 'parse-cv-advanced' : 'parse-cv';

    // Add timeout to prevent hanging
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 seconds timeout

    const res = await fetch(`https://jobboard-backend-ht5v.onrender.com/${endpoint}`, {
      method: 'POST',
      body: formData,
      signal: controller.signal
    });
    // Previous Fly endpoint: https://jobboard-backend-silz4a.fly.dev/${endpoint}

    clearTimeout(timeoutId);

    if (!res.ok) {
      throw new Error(`CV parsing failed with status: ${res.status}`);
    }

    return await res.json();
  } catch (error) {
    if (error.name === 'AbortError') {
      console.error('CV parsing timed out after 30 seconds');
      throw new Error('CV parsing timed out');
    }
    console.error('Error calling CV parser:', error);
    throw error;
  }
}

export async function POST(req) {
  try {
    // Authentication check
    const authResult = await authMiddleware(req as any);
    if ('status' in authResult) return authResult;
    if (authResult.type !== 'candidate') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = authResult.user.id;
    const formData = await req.formData();

    // Extract form data
    const jobId = formData.get('jobId');
    const employerId = parseInt(formData.get('employerId'));
    const resumeFile = formData.get('resume');

    // Validate required fields
    if (!jobId || !employerId) {
      return NextResponse.json({ 
        success: false,
        error: 'Missing required fields: jobId and employerId are required' 
      }, { status: 400 });
    }

    // Check if job exists
    const job = await prisma.job.findUnique({ 
      where: { id: jobId },
      select: {
        id: true,
        title: true,
        description: true,
        employerId: true,
        requiredYearsExperience: true,
        requiredEducationLevel: true,
        requiredCareerLevel: true,
      }
    });
    
    if (!job) {
      return NextResponse.json({ 
        success: false,
        error: 'Job not found' 
      }, { status: 404 });
    }

    // Verify job belongs to employer
    if (job.employerId !== employerId) {
      return NextResponse.json({ 
        success: false,
        error: 'Invalid employer for this job' 
      }, { status: 400 });
    }

    // Check for existing application
    const existingApplication = await prisma.application.findFirst({
      where: { candidateId: userId, jobId }
    });
    
    if (existingApplication) {
      return NextResponse.json({ 
        success: false,
        error: 'You have already applied to this job' 
      }, { status: 400 });
    }

    let resumePath = null;
    let extractedText = '';
    let extractedName = null;
    let extractedEmail = null;
    let extractedPhone = null;
    let extractedLinkedIn = null;
    let extractedSkills = null;
    let yearsExperience = null;
    let careerLevel = null;
    let experienceRelatedToJob = null;
    let last3Positions = null;
    let educationLevel = null;
    let totalSkills = null;
    let hardSkills = null;
    let softSkills = null;
    let topKeywords = null;
    let textPreview = null;
    let finalMatchScore: number | null = null;
    let semanticMatch: any = null;
    let semanticScore: number | null = null;
    let semanticNotes: string | null = null;
    let accomplishmentScore: number | null = null;
    let accomplishmentsData: any = null;
    let taxonomyHits: any = null;
    let taxonomyAlignment: any = null;
    let recommendationsData: any = null;
    let roleAlignment: any = null;

    let fileBuffer, filename;

    if (resumeFile) {
      // Validate file
      if (resumeFile.size > 5 * 1024 * 1024) {
        return NextResponse.json({
          success: false,
          error: 'File size must be less than 5MB'
        }, { status: 400 });
      }

      const allowedTypes = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ];

      if (!allowedTypes.includes(resumeFile.type)) {
        return NextResponse.json({
          success: false,
          error: 'Only PDF and DOCX files are allowed'
        }, { status: 400 });
      }

      // Save file
      const uploadDir = path.join(process.cwd(), 'public/uploads');
      await fs.mkdir(uploadDir, { recursive: true });
      const uniqueFilename = `${Date.now()}-${resumeFile.name.replace(/\s+/g, '-')}`;
      const filePath = path.join(uploadDir, uniqueFilename);

      const arrayBuffer = await resumeFile.arrayBuffer();
      fileBuffer = Buffer.from(arrayBuffer);
      await fs.writeFile(filePath, fileBuffer);

      resumePath = `/uploads/${uniqueFilename}`;
      filename = resumeFile.name;

      // Update candidate profile
      await prisma.candidate.update({
        where: { id: userId },
        data: { resumeUrl: resumePath }
      });
    } else {
      // Use existing resume
      const candidate = await prisma.candidate.findUnique({
        where: { id: userId },
        select: { resumeUrl: true }
      });

      if (!candidate?.resumeUrl) {
        return NextResponse.json({
          success: false,
          error: 'No resume found. Please upload a resume.'
        }, { status: 400 });
      }

      resumePath = candidate.resumeUrl;
      const filePath = path.join(process.cwd(), 'public', resumePath);
      fileBuffer = await fs.readFile(filePath);
      filename = path.basename(resumePath);
    }

    // Parse the CV
    let parsed = null;
    try {
      parsed = await parseCV(fileBuffer, filename, {
        jobDescription: job.description,
        requiredYearsExperience: job.requiredYearsExperience,
        requiredEducationLevel: job.requiredEducationLevel,
        requiredCareerLevel: job.requiredCareerLevel,
        jobTitle: job.title,
      });
    } catch (parseError) {
      console.error('CV parsing error:', parseError);
      return NextResponse.json(
        {
          success: false,
          error: 'We could not reach the resume analyzer. Please try again shortly or contact support if the issue persists.',
        },
        { status: 503 },
      );
    }

    if (!parsed) {
      return NextResponse.json(
        {
          success: false,
          error: 'We could not reach the resume analyzer. Please try again shortly or contact support if the issue persists.',
        },
        { status: 503 },
      );
    }

    extractedName = parsed.basic_info.name || null;
    extractedEmail = parsed.basic_info.email || null;
    extractedPhone = parsed.basic_info.phone || null;
    extractedLinkedIn = parsed.basic_info.linkedin || null;
    const hardSkillsArray = Array.isArray(parsed.analysis.hard_skills) ? parsed.analysis.hard_skills : []
    const softSkillsArray = Array.isArray(parsed.analysis.soft_skills) ? parsed.analysis.soft_skills : []

    extractedSkills = JSON.stringify([...hardSkillsArray, ...softSkillsArray]) || null;
    extractedText = parsed.text_preview || '';
    yearsExperience = parsed.analysis.years_experience || null;
    careerLevel = parsed.analysis.career_level || null;
    experienceRelatedToJob = parsed.analysis.job_fit?.overall_score || null;
    last3Positions = JSON.stringify(parsed.analysis.last_3_positions) || null;
    educationLevel = parsed.analysis.education_level || null;
    totalSkills = parsed.analysis.total_skills || null;
    hardSkills = JSON.stringify(hardSkillsArray) || null;
    softSkills = JSON.stringify(softSkillsArray) || null;
    topKeywords = JSON.stringify(parsed.analysis.top_keywords) || null;
    textPreview = parsed.text_preview || null;
    semanticMatch = parsed.analysis.semantic_match ?? null;
    semanticScore = parsed.analysis.job_fit?.semantic_score ?? null;
    semanticNotes = parsed.analysis.job_fit?.semantic_notes ?? null;
    accomplishmentScore = parsed.analysis.job_fit?.accomplishment_score ?? null;
    accomplishmentsData = parsed.analysis.accomplishments ?? null;
    taxonomyHits = parsed.analysis.taxonomy_hits ?? null;
    taxonomyAlignment = parsed.analysis.job_fit?.taxonomy_alignment ?? null;
    recommendationsData = parsed.analysis.recommendations ?? null;
    roleAlignment = parsed.analysis.job_fit?.role_alignment ?? null;

    const atsMatchScore = parsed.analysis.job_fit?.overall_score ?? null;
    let keywordMatchScore: number | null = null;

    // Calculate keyword score only as a fallback when ATS scoring is unavailable
    if (!atsMatchScore && extractedText && job.description) {
      const resumeText = extractedText.toLowerCase();
      const jobDescription = job.description.toLowerCase();

      const keywords = jobDescription
        .split(/\W+/)
        .filter((word) => word.length > 2)
        .map((word) => word.toLowerCase());

      if (keywords.length > 0) {
        const uniqueKeywords = [...new Set(keywords)];
        const matchedKeywords = uniqueKeywords.reduce(
          (count, keyword) => (resumeText.includes(keyword) ? count + 1 : count),
          0,
        );

        keywordMatchScore = (matchedKeywords / uniqueKeywords.length) * 100;
      }
    }

    finalMatchScore = atsMatchScore ?? keywordMatchScore;

    // Create application record
    const roundedMatchScore = finalMatchScore !== null ? Math.round(finalMatchScore) : null;

    const applicationData: any = {
      jobId,
      employerId,
      candidateId: userId,
      resumePath,
      status: 'PENDING',
      score: roundedMatchScore,
      extractedText: extractedText ? extractedText.substring(0, 1000) : null,
      extractedName: extractedName,
      extractedEmail: extractedEmail,
      extractedPhone: extractedPhone,
      extractedLinkedIn: extractedLinkedIn,
      extractedSkills: extractedSkills,
      yearsExperience: yearsExperience,
      careerLevel: careerLevel,
      experienceRelatedToJob: experienceRelatedToJob,
      last3Positions: last3Positions,
      educationLevel: educationLevel,
      totalSkills: totalSkills,
      hardSkills: hardSkills,
      softSkills: softSkills,
      topKeywords: topKeywords,
      textPreview: textPreview,
      semanticMatch,
      semanticScore,
      semanticNotes,
      accomplishmentScore,
      accomplishmentsData,
      taxonomyHits,
      taxonomyAlignment,
      recommendationsData,
      roleAlignment,
    };

    const application = await prisma.application.create({
      data: applicationData,
    });

    // Return success response
    return NextResponse.json({
      success: true,
      applicationId: application.id,
      score: roundedMatchScore,
      message: 'Application submitted successfully!',
      redirectUrl: '/thank-you',
      data: {
        id: application.id,
        score: roundedMatchScore,
        resumePath: resumePath,
        analysis: parsed ? parsed.analysis : null,
        basic_info: parsed ? parsed.basic_info : null,
        text_preview: parsed ? parsed.text_preview : null,
        role_alignment: roleAlignment,
      }
    });

  } catch (error) {
    console.error('Application submission error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Internal server error during application submission' 
      }, 
      { status: 500 }
    );
  }
}
