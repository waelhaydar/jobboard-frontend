import { NextResponse } from 'next/server';
import { resetTokens } from '../../../../lib/authStorage';

export async function POST(request: Request) {
  try {
    const { token } = await request.json();

    if (!token) {
      return NextResponse.json({ error: 'Token is required.' }, { status: 400 });
    }

    const resetData = resetTokens.get(token)
    if (!resetData) {
      return NextResponse.json({ error: 'Invalid reset token.' }, { status: 400 });
    }

    if (resetData.expiry < Date.now()) {
      resetTokens.delete(token)
      return NextResponse.json({ error: 'Reset token has expired.' }, { status: 400 });
    }

    return NextResponse.json({ message: 'Token is valid.' }, { status: 200 });
  } catch (error) {
    console.error('Verify reset token error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}