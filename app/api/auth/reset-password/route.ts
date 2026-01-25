import { NextResponse } from 'next/server';
import { adminStorage, employerStorage, candidateStorage } from '../../../../lib/jsonStorage';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const SECRET = process.env.JWT_SECRET || 'devsecret';

export async function POST(request: Request) {
  try {
    const { token, password } = await request.json();

    if (!token || !password) {
      return NextResponse.json({ error: 'Token and new password are required.' }, { status: 400 });
    }

    let decoded: any;
    try {
      decoded = jwt.verify(token, SECRET);
      
      if (decoded.type !== 'password_reset') {
        return NextResponse.json({ error: 'Invalid reset token.' }, { status: 400 });
      }
    } catch (jwtError) {
      return NextResponse.json({ error: 'Invalid or expired reset token.' }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Update the user with the new password
    if (decoded.userType === 'admin') {
      const admin = await adminStorage.findById(decoded.userId)
      if (admin) {
        await adminStorage.update(decoded.userId, { ...admin, password: hashedPassword })
      }
    } else if (decoded.userType === 'employer') {
      const employer = await employerStorage.findById(decoded.userId)
      if (employer) {
        await employerStorage.update(decoded.userId, { ...employer, password: hashedPassword })
      }
    } else if (decoded.userType === 'candidate') {
      const candidate = await candidateStorage.findById(decoded.userId)
      if (candidate) {
        await candidateStorage.update(decoded.userId, { ...candidate, password: hashedPassword })
      }
    }

    return NextResponse.json({ message: 'Your password has been reset successfully.' }, { status: 200 });
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}