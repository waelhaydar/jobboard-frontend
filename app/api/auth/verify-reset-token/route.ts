import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'devsecret';

export async function POST(request: Request) {
  try {
    const { token } = await request.json();
    console.log('Verifying reset token:', token?.substring(0, 50) + '...');
    console.log('Using JWT secret:', SECRET?.substring(0, 10) + '...');

    if (!token) {
      return NextResponse.json({ error: 'Token is required.' }, { status: 400 });
    }

    try {
      const decoded = jwt.verify(token, SECRET) as any;
      console.log('Token decoded successfully:', { type: decoded.type, email: decoded.email });
      
      if (decoded.type !== 'password_reset') {
        console.log('Invalid token type:', decoded.type);
        return NextResponse.json({ error: 'Invalid reset token.' }, { status: 400 });
      }

      return NextResponse.json({ message: 'Token is valid.' }, { status: 200 });
    } catch (jwtError: any) {
      console.log('JWT verification failed:', jwtError.message);
      return NextResponse.json({ error: 'Invalid or expired reset token.' }, { status: 400 });
    }
  } catch (error) {
    console.error('Verify reset token error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}