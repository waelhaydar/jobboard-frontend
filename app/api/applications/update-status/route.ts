import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prismaClient';
import { getEntityFromToken } from '../../../../lib/auth';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
  try {
    const token = cookies().get('token')?.value;
    const entity = await getEntityFromToken(token);

    if (!entity || entity.type !== 'employer' || !entity.employer?.approved) {
      return new NextResponse(JSON.stringify({ message: 'Unauthorized' }), { status: 401 });
    }

    const { applicationId, status } = await request.json();

    if (!applicationId || !status) {
      return new NextResponse(JSON.stringify({ message: 'Application ID and status are required' }), { status: 400 });
    }

    const updatedApplication = await prisma.application.update({
      where: {
        id: applicationId,
      },
      data: {
        status: status,
      },
    });

    return NextResponse.json(updatedApplication);
  } catch (error) {
    console.error('Error updating application status:', error);
    return new NextResponse(JSON.stringify({ message: 'Internal Server Error' }), { status: 500 });
  }
}