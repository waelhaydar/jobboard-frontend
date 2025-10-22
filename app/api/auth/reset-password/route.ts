import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prismaClient';
import bcrypt from 'bcryptjs';

export async function POST(request: Request) {
  try {
    const { token, password } = await request.json();

    if (!token || !password) {
      return NextResponse.json({ error: 'Token and new password are required.' }, { status: 400 });
    }

    const admin = await prisma.admin.findFirst({ where: { resetToken: token } });
    const employer = await prisma.employer.findFirst({ where: { resetToken: token } });
    const candidate = await prisma.candidate.findFirst({ where: { resetToken: token } });

    let foundUser = admin || employer || candidate;

    if (!foundUser) {
      return NextResponse.json({ error: 'Invalid reset token.' }, { status: 400 });
    }

    if (foundUser.resetTokenExpiry && foundUser.resetTokenExpiry < new Date()) {
      return NextResponse.json({ error: 'Reset token has expired.' }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Update the admin/employer/candidate with the new password and clear reset token fields
    if (admin) {
      await prisma.admin.update({
        where: { id: admin.id },
        data: { password: hashedPassword, resetToken: null, resetTokenExpiry: null },
      });
    } else if (employer) {
      await prisma.employer.update({
        where: { id: employer.id },
        data: { password: hashedPassword, resetToken: null, resetTokenExpiry: null },
      });
    } else if (candidate) {
      await prisma.candidate.update({
        where: { id: candidate.id },
        data: { password: hashedPassword, resetToken: null, resetTokenExpiry: null },
      });
    }

    return NextResponse.json({ message: 'Your password has been reset successfully.' }, { status: 200 });
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}