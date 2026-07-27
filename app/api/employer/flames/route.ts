import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { employerStorage } from '../../../../lib/jsonStorage';

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession();

    if (!session || session.user?.role !== 'employer') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const employers = await employerStorage.findAll();
    const employer = employers.find(e => e.email === session.user.email);

    if (!employer) {
      return NextResponse.json(
        { error: 'Employer not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      phoenixFlames: employer.phoenixFlames || 0
    });

  } catch (error) {
    console.error('Error fetching phoenix flames:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
