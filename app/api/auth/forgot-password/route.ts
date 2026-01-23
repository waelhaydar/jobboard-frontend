import { NextResponse } from 'next/server';
import { adminStorage, employerStorage, candidateStorage } from '../../../../lib/jsonStorage';
import crypto from 'crypto';
import Mailjet from 'node-mailjet';

import { resetTokens } from '../../../../lib/authStorage'

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    const admins = await adminStorage.findAll()
    const employers = await employerStorage.findAll()
    const candidates = await candidateStorage.findAll()

    const admin = admins.find(a => a.email === email)
    const employer = employers.find(e => e.email === email)
    const candidate = candidates.find(c => c.email === email)

    let foundUser = admin || employer || candidate;
    let userType: 'admin' | 'employer' | 'candidate' | null = null
    let userId: number | null = null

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
      // For security, always return a success message even if the email doesn't exist
      return NextResponse.json({ message: 'If an account with that email exists, a password reset link has been sent.' }, { status: 200 });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = Date.now() + 3600000; // 1 hour from now

    // Store reset token in memory
    resetTokens.set(resetToken, {
      email,
      token: resetToken,
      expiry: resetTokenExpiry,
      userType,
      userId
    })

    // Send email with reset link
    const resetUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/auth/reset-password?token=${resetToken}`;

    const mailjet = new Mailjet({
      apiKey: process.env.MAILJET_API_KEY,
      apiSecret: process.env.MAILJET_API_SECRET,
    });

    await mailjet.post('send', { version: 'v3.1' }).request({
      Messages: [
        {
          From: {
            Email: process.env.MAILJET_FROM_EMAIL,
            Name: 'PhoenixHired',
          },
          To: [
            {
              Email: email,
              Name: 'User',
            },
          ],
          Subject: 'Password Reset Request',
          HTMLPart: `
            <p>You requested a password reset</p>
            <p>Click this <a href="${resetUrl}">link</a> to reset your password.</p>
            <p>This link is valid for 1 hour.</p>
          `,
        },
      ],
    });

    return NextResponse.json({ message: 'If an account with that email exists, a password reset link has been sent.' }, { status: 200 });
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}


