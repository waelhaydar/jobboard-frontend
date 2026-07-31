// pages/api/apply.js
import { NextResponse } from 'next/server';
import { authMiddleware } from '../../../lib/authMiddleware';
import { jobStorage, applicationStorage, candidateStorage } from '../../../lib/jsonStorage';
import { verifyRecaptchaToken } from '../../../lib/recaptcha';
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
    const timeoutId = setTimeout(() => controller.abort(), 90000); // 90-second timeout to allow Render cold starts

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
      console.error('CV parsing timed out after 90 seconds');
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

    if (!authResult.user?.id) {
      return NextResponse.json({ error: 'User ID not found' }, { status: 401 });
    }

    const userId = authResult.user.id;
    const formData = await req.formData();

    // Extract form data
    const jobId = formData.get('jobId');
    // Appwrite IDs are strings like "66a6..." — do NOT parseInt, keep as string
    const employerId = formData.get('employerId');
    const resumeFile = formData.get('resume');
    const recaptchaToken = formData.get('recaptchaToken');

    // Verify reCAPTCHA in production only
    if (process.env.RECAPTCHA_SECRET_KEY) {
      const tokenString = typeof recaptchaToken === 'string' ? recaptchaToken : null;
      const forwardedFor = req.headers.get('x-forwarded-for');
      const remoteIp = forwardedFor?.split(',')[0]?.trim() ?? null;
      const recaptchaValid = await verifyRecaptchaToken(tokenString, remoteIp);
      if (!recaptchaValid) {
        return NextResponse.json(
          {
            success: false,
            error: 'reCAPTCHA verification failed. Please try again.',
          },
          { status: 400 },
        );
      }
    }

    // Validate required fields
    if (!jobId || !employerId) {
      return NextResponse.json({ 
        success: false,
        error: 'Missing required fields: jobId and employerId are required' 
      }, { status: 400 });
    }

    // Check if job exists
    const job = await jobStorage.findById(jobId);
    
    if (!job) {
      return NextResponse.json({ 
        success: false,
        error: 'Job not found' 
      }, { status: 404 });
    }

    // Verify job belongs to employer (compare as strings since Appwrite stores IDs as strings)
    if (String(job.employerId) !== String(employerId)) {
      return NextResponse.json({ 
        success: false,
        error: 'Invalid employer for this job' 
      }, { status: 400 });
    }

    // Check for existing application
    const allApplications = await applicationStorage.findAll();
    const existingApplication = allApplications.find(app => 
      app.candidateId == userId && app.jobId == jobId // Use == for loose comparison
    );
    
    if (existingApplication) {
      return NextResponse.json({ 
        success: false,
        error: 'You have already applied to this job' 
      }, { status: 400 });
    }

    let resumePath = null;
    let fileBuffer = null;
    let filename = null;

    if (resumeFile && typeof resumeFile === 'object' && 'arrayBuffer' in resumeFile) {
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
      const candidate = await candidateStorage.findById(userId);
      if (candidate) {
        await candidateStorage.update(userId, { ...candidate, resumeUrl: resumePath });
      }
    } else {
      // Use existing resume from candidate profile
      const candidate = await candidateStorage.findById(userId);
      if (!candidate?.resumeUrl) {
        return NextResponse.json({
          success: false,
          error: 'No resume found. Please upload a resume.'
        }, { status: 400 });
      }

      resumePath = candidate.resumeUrl;

      // Handle base64 data URLs (stored by upload-resume API)
      if (resumePath.startsWith('data:')) {
        const base64Match = resumePath.match(/^data:[^;]+;base64,(.+)$/);
        if (base64Match) {
          fileBuffer = Buffer.from(base64Match[1], 'base64');
          filename = `resume-${Date.now()}.pdf`;
        } else {
          return NextResponse.json({
            success: false,
            error: 'Invalid resume format.'
          }, { status: 400 });
        }
      } else {
        // Handle file path on disk
        const filePath = path.join(process.cwd(), 'public', resumePath);
        try {
          fileBuffer = await fs.readFile(filePath);
          filename = path.basename(resumePath);
        } catch (err) {
          return NextResponse.json({
            success: false,
            error: 'Resume file not found on server.'
          }, { status: 400 });
        }
      }
    }

    const baseApplicationData: any = {
      jobId,
      employerId,
      candidateId: userId,
      resumePath,
      status: 'PENDING',
      score: null,
      extractedText: null,
      extractedName: null,
      extractedEmail: null,
      extractedPhone: null,
      extractedLinkedIn: null,
      extractedSkills: null,
      yearsExperience: null,
      careerLevel: null,
      experienceRelatedToJob: null,
      last3Positions: null,
      educationLevel: null,
      totalSkills: null,
      hardSkills: null,
      softSkills: null,
      topKeywords: null,
      textPreview: null,
      semanticMatch: null,
      semanticScore: null,
      semanticNotes: null,
      accomplishmentScore: null,
      accomplishmentsData: null,
      taxonomyHits: null,
      taxonomyAlignment: null,
      recommendationsData: null,
      roleAlignment: null,
      createdAt: new Date().toISOString(),
    };

    const application = await applicationStorage.create(baseApplicationData);

    // Parse CV in background if we have file data
    if (fileBuffer && fileBuffer.length > 0) {
      const arrayBufferForParsing = fileBuffer.buffer.slice(fileBuffer.byteOffset, fileBuffer.byteOffset + fileBuffer.byteLength);
      const safeFilename = filename || (resumePath ? path.basename(resumePath) : 'resume.pdf')
      processApplicationAnalysis({
        applicationId: application.id,
        job,
        resumeArrayBuffer: arrayBufferForParsing,
        resumeFileName: safeFilename,
      }).catch((err) => {
        console.error('Background application analysis failed', err)
      })
    }

    return NextResponse.json({
      success: true,
      applicationId: application.id,
      score: null,
      message: 'Application submitted successfully! We\'ll process your resume in the background.',
      redirectUrl: '/thank-you',
      data: {
        id: application.id,
        score: null,
        resumePath: resumePath,
        analysis: null,
        basic_info: null,
        text_preview: null,
        role_alignment: null,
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

type BackgroundAnalysisJob = {
  applicationId: number
  job: {
    id: string
    title: string | null
    description: string | null
    requiredYearsExperience?: number | null
    requiredEducationLevel?: string | null
    requiredCareerLevel?: string | null
  }
  resumeArrayBuffer: ArrayBuffer
  resumeFileName: string
}

async function processApplicationAnalysis({ applicationId, job, resumeArrayBuffer, resumeFileName }: BackgroundAnalysisJob) {
  try {
    const parsed = await parseCV(resumeArrayBuffer, resumeFileName, {
      jobDescription: job.description,
      requiredYearsExperience: job.requiredYearsExperience ?? undefined,
      requiredEducationLevel: job.requiredEducationLevel ?? undefined,
      requiredCareerLevel: job.requiredCareerLevel ?? undefined,
      jobTitle: job.title ?? undefined,
    })

    if (!parsed) return

    const hardSkillsArray = Array.isArray(parsed.analysis?.hard_skills) ? parsed.analysis.hard_skills : []
    const softSkillsArray = Array.isArray(parsed.analysis?.soft_skills) ? parsed.analysis.soft_skills : []
    const extractedText = parsed.text_preview || ''
    const extractedSkills = JSON.stringify([...hardSkillsArray, ...softSkillsArray]) || null

    const atsMatchScore = parsed.analysis?.job_fit?.overall_score ?? null
    let keywordMatchScore: number | null = null

    if (!atsMatchScore && extractedText && job.description) {
      const resumeText = extractedText.toLowerCase()
      const jobDescription = job.description.toLowerCase()
      const keywords = jobDescription
        .split(/\W+/)
        .filter((word) => word.length > 2)
        .map((word) => word.toLowerCase())

      if (keywords.length > 0) {
        const uniqueKeywords = [...new Set(keywords)]
        const matched = uniqueKeywords.reduce(
          (count, keyword) => (resumeText.includes(keyword) ? count + 1 : count),
          0,
        )
        keywordMatchScore = (matched / uniqueKeywords.length) * 100
      }
    }

    const finalScore = atsMatchScore ?? keywordMatchScore
    const roundedScore = finalScore !== null ? Math.round(finalScore) : null

    const existingApp = await applicationStorage.findById(applicationId);
    if (existingApp) {
      await applicationStorage.update(applicationId, {
        ...existingApp,
        score: roundedScore,
        extractedText: extractedText ? extractedText.substring(0, 1000) : null,
        extractedName: parsed.basic_info?.name || null,
        extractedEmail: parsed.basic_info?.email || null,
        extractedPhone: parsed.basic_info?.phone || null,
        extractedLinkedIn: parsed.basic_info?.linkedin || null,
        extractedSkills,
        yearsExperience: parsed.analysis?.years_experience ?? null,
        careerLevel: parsed.analysis?.career_level ?? null,
        experienceRelatedToJob: parsed.analysis?.job_fit?.overall_score ?? null,
        last3Positions: JSON.stringify(parsed.analysis?.last_3_positions ?? null),
        educationLevel: parsed.analysis?.education_level ?? null,
        totalSkills: parsed.analysis?.total_skills ?? null,
        hardSkills: JSON.stringify(hardSkillsArray) || null,
        softSkills: JSON.stringify(softSkillsArray) || null,
        topKeywords: JSON.stringify(parsed.analysis?.top_keywords ?? null),
        textPreview: parsed.text_preview || null,
        semanticMatch: parsed.analysis?.semantic_match ?? null,
        semanticScore: parsed.analysis?.job_fit?.semantic_score ?? null,
        semanticNotes: parsed.analysis?.job_fit?.semantic_notes ?? null,
        accomplishmentScore: parsed.analysis?.job_fit?.accomplishment_score ?? null,
        accomplishmentsData: parsed.analysis?.accomplishments ?? null,
        taxonomyHits: parsed.analysis?.taxonomy_hits ?? null,
        taxonomyAlignment: parsed.analysis?.job_fit?.taxonomy_alignment ?? null,
        recommendationsData: parsed.analysis?.recommendations ?? null,
        roleAlignment: parsed.analysis?.job_fit?.role_alignment ?? null,
      });
    }
  } catch (error) {
    console.error(`Failed to process application ${applicationId}`, error)
  }
}
