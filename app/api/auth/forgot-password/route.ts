import { NextResponse } from 'next/server';
import { adminStorage, employerStorage, candidateStorage } from '../../../../lib/jsonStorage';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { sendEmail } from '../../../../lib/mailer';

const SECRET = process.env.JWT_SECRET || 'devsecret';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();
    console.log('Password reset requested for:', email);

    const admins = await adminStorage.findAll()
    const employers = await employerStorage.findAll()
    const candidates = await candidateStorage.findAll()
    
    console.log('Found candidates:', candidates.length);
    console.log('Candidate emails:', candidates.map(c => c.email));

    const admin = admins.find(a => a.email === email)
    const employer = employers.find(e => e.email === email)
    const candidate = candidates.find(c => c.email === email)
    
    console.log('Found user:', { admin: !!admin, employer: !!employer, candidate: !!candidate });

    let foundUser = admin || employer || candidate;
    let userType: 'admin' | 'employer' | 'candidate' | null = null
    let userId: string | number | null = null

    if (admin) {
      userType = 'admin'
      userId = admin.id
    } else if (employer) {
      userType = 'employer'
      userId = employer.id
    } else if (candidate) {
      userType = 'candidate'
      userId = candidate.id
    }

    if (!foundUser || !userType || !userId) {
      console.log('User not found, but returning success for security');
      // For security, always return a success message even if the email doesn't exist
      return NextResponse.json({ message: 'If an account with that email exists, a password reset link has been sent.' }, { status: 200 });
    }
    
    console.log('Generating reset token for user:', { userType, userId });

    const resetToken = jwt.sign(
      { 
        email, 
        userType, 
        userId, 
        type: 'password_reset' 
      }, 
      SECRET, 
      { expiresIn: '1h' }
    );

    // Send email with reset link
    const resetUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/auth/reset-password?token=${resetToken}`;

    await sendEmail(
      email,
      'Password Reset Request',
      `
        <p>You requested a password reset for your PhoenixHired account.</p>
        <p>Click this <a href="${resetUrl}">link</a> to reset your password.</p>
        <p>This link is valid for 1 hour.</p>
        <p>If you did not request this, you can safely ignore this email.</p>
        <p>— The PhoenixHired Team</p>
      `
    );

    return NextResponse.json({ message: 'If an account with that email exists, a password reset link has been sent.' }, { status: 200 });
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}


