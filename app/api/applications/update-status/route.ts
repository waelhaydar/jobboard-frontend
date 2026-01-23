import { NextResponse } from 'next/server';
import { applicationStorage, employerStorage } from '../../../../lib/jsonStorage';
import { verifyToken } from '../../../../lib/auth';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
  try {
    const token = cookies().get('token')?.value;
    const data = verifyToken(token);

    if (!data || data.type !== 'employer') {
      return new NextResponse(JSON.stringify({ message: 'Unauthorized' }), { status: 401 });
    }

    const employer = await employerStorage.findById(data.id);
    if (!employer?.approved) {
      return new NextResponse(JSON.stringify({ message: 'Unauthorized' }), { status: 401 });
    }

    const { applicationId, status } = await request.json();

    if (!applicationId || !status) {
      return new NextResponse(JSON.stringify({ message: 'Application ID and status are required' }), { status: 400 });
    }

    const application = await applicationStorage.findById(applicationId);
    if (!application) {
      return new NextResponse(JSON.stringify({ message: 'Application not found' }), { status: 404 });
    }

    const updatedApplication = { ...application, status };
    await applicationStorage.update(applicationId, updatedApplication);

    return NextResponse.json(updatedApplication);
  } catch (error) {
    console.error('Error updating application status:', error);
    return new NextResponse(JSON.stringify({ message: 'Internal Server Error' }), { status: 500 });
  }
}