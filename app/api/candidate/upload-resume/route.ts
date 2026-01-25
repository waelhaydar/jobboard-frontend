import { NextResponse } from 'next/server';
import { authMiddleware } from '../../../../lib/authMiddleware';
import { candidateStorage } from '../../../../lib/jsonStorage';
export const dynamic = 'force-dynamic'

export async function POST(req) {
  try {
    // Authentication check
    const authResult = await authMiddleware(req);
    if ('status' in authResult) return authResult;
    if (authResult.type !== 'candidate') {
      return NextResponse.json({ 
        success: false,
        error: 'Unauthorized access' 
      }, { status: 401 });
    }

    const candidateId = authResult.user.id;
    const formData = await req.formData();
    const file = formData.get('resume');

    // Validate file exists
    if (!file) {
      return NextResponse.json({ 
        success: false,
        error: 'No file provided' 
      }, { status: 400 });
    }

    // Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ 
        success: false,
        error: 'File size must be less than 5MB' 
      }, { status: 400 });
    }

    // Validate file type
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ 
        success: false,
        error: 'Only PDF and DOCX files are allowed' 
      }, { status: 400 });
    }

    // Convert file to base64 for storage
    const arrayBuffer = await file.arrayBuffer();
    const base64Data = Buffer.from(arrayBuffer).toString('base64');
    const filename = `${Date.now()}-${file.name.replace(/\s+/g, '-')}`;
    
    // Create resume data object
    const resumeData = {
      filename,
      originalName: file.name,
      mimeType: file.type,
      size: file.size,
      base64Data,
      uploadedAt: new Date().toISOString()
    };

    const resumePath = `data:${file.type};base64,${base64Data}`;

    // Save resume to candidate profile
    const candidate = await candidateStorage.findById(candidateId);
    if (candidate) {
      const updatedCandidate = {
        ...candidate,
        resumeUrl: resumePath,
        resumeData,
        updatedAt: new Date().toISOString()
      };
      await candidateStorage.update(candidateId, updatedCandidate);
    }

    return NextResponse.json({ 
      success: true, 
      resumePath,
      message: 'Resume successfully uploaded and saved to your profile',
      data: {
        path: resumePath,
        filename: filename,
        uploadedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Resume upload error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Internal server error during resume upload' 
      }, 
      { status: 500 }
    );
  }
}