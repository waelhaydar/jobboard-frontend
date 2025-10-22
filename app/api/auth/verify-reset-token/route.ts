import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prismaClient';

export async function POST(request: Request) {
  try {
    const { token } = await request.json();

    if (!token) {
      return NextResponse.json({ error: 'Token is required.' }, { status: 400 });
    }

    const admin = await prisma.admin.findFirst({ where: { resetToken: token } });
    const employer = await prisma.employer.findFirst({ where: { resetToken: token } });
    const candidate = await prisma.candidate.findFirst({ where: { resetToken: token } });

    const foundUser = admin || employer || candidate;

    if (!foundUser) {
      return NextResponse.json({ error: 'Invalid reset token.' }, { status: 400 });
    }

    if (foundUser.resetTokenExpiry && foundUser.resetTokenExpiry < new Date()) {
      return NextResponse.json({ error: 'Reset token has expired.' }, { status: 400 });
    }

    return NextResponse.json({ message: 'Token is valid.' }, { status: 200 });
  } catch (error) {
    console.error('Verify reset token error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}