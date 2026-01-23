import { NextResponse } from 'next/server';
import { adminStorage, employerStorage, candidateStorage } from '../../../../lib/jsonStorage';
import { resetTokens } from '../../../../lib/authStorage';
import bcrypt from 'bcryptjs';

export async function POST(request: Request) {
  try {
    const { token, password } = await request.json();

    if (!token || !password) {
      return NextResponse.json({ error: 'Token and new password are required.' }, { status: 400 });
    }

    const resetData = resetTokens.get(token)
    if (!resetData) {
      return NextResponse.json({ error: 'Invalid reset token.' }, { status: 400 });
    }

    if (resetData.expiry < Date.now()) {
      resetTokens.delete(token)
      return NextResponse.json({ error: 'Reset token has expired.' }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Update the user with the new password
    if (resetData.userType === 'admin') {
      const admin = await adminStorage.findById(resetData.userId)
      if (admin) {
        await adminStorage.update(resetData.userId, { ...admin, password: hashedPassword })
      }
    } else if (resetData.userType === 'employer') {
      const employer = await employerStorage.findById(resetData.userId)
      if (employer) {
        await employerStorage.update(resetData.userId, { ...employer, password: hashedPassword })
      }
    } else if (resetData.userType === 'candidate') {
      const candidate = await candidateStorage.findById(resetData.userId)
      if (candidate) {
        await candidateStorage.update(resetData.userId, { ...candidate, password: hashedPassword })
      }
    }

    // Clear the reset token
    resetTokens.delete(token)

    return NextResponse.json({ message: 'Your password has been reset successfully.' }, { status: 200 });
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}