import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const resumePath = searchParams.get('resumePath');

    if (!resumePath) {
      return new NextResponse(JSON.stringify({ message: 'Resume path is required' }), { status: 400 });
    }

    // Construct the absolute path to the CV file
    // Assuming CVs are stored in a directory named 'uploads' at the project root
    const absolutePath = path.join(process.cwd(), 'uploads', resumePath);

    try {
      const fileBuffer = await fs.readFile(absolutePath);
      const headers = new Headers();
      headers.set('Content-Type', 'application/pdf'); // Assuming PDF files
      headers.set('Content-Disposition', `attachment; filename="${path.basename(resumePath)}"`);
      return new NextResponse(fileBuffer, { headers });
    } catch (fileError) {
      console.error('Error reading file:', fileError);
      return new NextResponse(JSON.stringify({ message: 'File not found or inaccessible' }), { status: 404 });
    }
  } catch (error) {
    console.error('Error downloading CV:', error);
    return new NextResponse(JSON.stringify({ message: 'Internal Server Error' }), { status: 500 });
  }
}
