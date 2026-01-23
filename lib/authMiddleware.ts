import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from './auth';
import { adminStorage, candidateStorage, employerStorage } from './jsonStorage';
import { logger } from './logger';
import { Admin, Candidate, Employer, AuthResult } from './types';

export async function authMiddleware(req: NextRequest | Request) {
  let token: string | undefined;
  
  // Handle both NextRequest and Request objects
  if ('cookies' in req && typeof req.cookies.get === 'function') {
    token = (req as NextRequest).cookies.get('token')?.value;
  } else {
    // Fallback for regular Request objects
    const cookieHeader = req.headers.get('cookie');
    if (cookieHeader) {
      const cookies = cookieHeader.split(';').map(c => c.trim());
      const tokenCookie = cookies.find(c => c.startsWith('token='));
      if (tokenCookie) {
        token = tokenCookie.split('=')[1];
      }
    }
  }
  
  const data = await verifyToken(token);

  if (!data) {
    logger.warn('authMiddleware: Unauthorized request', { reason: 'missing or invalid token' });
    return NextResponse.json({ error: 'Unauthorized or invalid token' }, { status: 401 });
  }

  let entity: Admin | Candidate | Employer | null = null;
  let type = data.type;

  try {
    if (data.type === 'admin') {
      entity = await adminStorage.findById(Number(data.id));
      if (!entity) throw new Error('Admin not found');
      type = 'admin';
    } else if (data.type === 'candidate') {
      entity = await candidateStorage.findById(Number(data.id));
      if (!entity) throw new Error('Candidate not found');
      type = 'candidate';
    } else if (data.type === 'candidate_pending') {
      type = 'candidate_pending';
    } else if (data.type === 'employer') {
      entity = await employerStorage.findById(Number(data.id));
      if (!entity) throw new Error('Employer not found');
    } else if (data.type === 'employer_pending') {
      entity = await employerStorage.findById(Number(data.id));
      if (!entity) throw new Error('Employer not found');
      type = 'employer_pending';
    }
  } catch (error: any) {
    logger.error('authMiddleware: Error retrieving entity', { message: error?.message });
    return NextResponse.json({ error: 'Entity not found' }, { status: 401 });
  }

  return {
    type,
    user: type === 'candidate' ? (entity as Candidate) : null,
    admin: type === 'admin' ? (entity as Admin) : null,
    employer: ['employer', 'employer_pending'].includes(type) ? (entity as Employer) : null,
    email: data.email
  } as AuthResult;
}
