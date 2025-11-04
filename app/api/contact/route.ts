import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request: Request) {
  try {
    const { name, email, subject, message } = await request.json();

    if (!name || !email || !subject || !message) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    // Create transporter with SMTP
    const transporter = nodemailer.createTransport({
      host: 'autoconfig.spacemail.com',
      port: 443,
      secure: true, // true for 465, false for other ports
      auth: {
        user: 'contact@Phoanixhired.com',
        pass: 'Myname@124578',
      },
    });

    // Send email
    await transporter.sendMail({
      from: `"${name}" <contact@Phoanixhired.com>`,
      to: 'contact@Phoanixhired.com',
      replyTo: email,
      subject: `Contact Form: ${subject}`,
      html: `
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <p><strong>Message:</strong></p>
        <p>${message.replace(/\n/g, '<br>')}</p>
      `,
    });

    return NextResponse.json({ message: 'Message sent successfully' }, { status: 200 });
  } catch (error) {
    console.error('Contact form error:', error);
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 });
  }
}
