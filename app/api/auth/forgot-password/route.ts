import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prismaClient';
import crypto from 'crypto';
import Mailjet from 'node-mailjet';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    const admin = await prisma.admin.findUnique({ where: { email } });
    const employer = await prisma.employer.findUnique({ where: { email } });
    const candidate = await prisma.candidate.findUnique({ where: { email } });

    let foundUser = admin || employer || candidate;

    if (!foundUser) {
      // For security, always return a success message even if the email doesn't exist
      return NextResponse.json({ message: 'If an account with that email exists, a password reset link has been sent.' }, { status: 200 });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = Date.now() + 3600000; // 1 hour from now

    // Update the admin/employer/candidate with the reset token and expiry
    if (admin) {
      await prisma.admin.update({
        where: { id: admin.id },
        data: { resetToken, resetTokenExpiry: new Date(resetTokenExpiry) },
      });
    } else if (employer) {
      await prisma.employer.update({
        where: { id: employer.id },
        data: { resetToken, resetTokenExpiry: new Date(resetTokenExpiry) },
      });
    } else if (candidate) {
      await prisma.candidate.update({
        where: { id: candidate.id },
        data: { resetToken, resetTokenExpiry: new Date(resetTokenExpiry) },
      });
    }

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
