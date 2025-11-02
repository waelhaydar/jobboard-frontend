import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from './auth';
import { prisma } from './prismaClient';
import { logger } from './logger';
import { Admin, Candidate, Employer, AuthResult } from './types';

export async function authMiddleware(req: NextRequest | Request) {
  const token = (req as NextRequest).cookies.get('token')?.value;
  const data = await verifyToken(token);

  if (!data) {
    logger.warn('authMiddleware: Unauthorized request', { reason: 'missing or invalid token' });
    return NextResponse.json({ error: 'Unauthorized or invalid token' }, { status: 401 });
  }

  let entity: Admin | Candidate | Employer | null = null;
  let type = data.type;

  try {
    if (data.type === 'admin') {
      entity = await prisma.admin.findUnique({ where: { id: Number(data.id) } });
      if (!entity) throw new Error('Admin not found');
      type = 'admin';
    } else if (data.type === 'candidate') {
      entity = await prisma.candidate.findUnique({ where: { id: Number(data.id) } });
      if (!entity) throw new Error('Candidate not found');
      type = 'candidate';
    } else if (data.type === 'candidate_pending') {
      type = 'candidate_pending';
    } else if (data.type === 'employer') {
      entity = await prisma.employer.findUnique({ where: { id: Number(data.id) } });
      if (!entity) throw new Error('Employer not found');
    } else if (data.type === 'employer_pending') {
      entity = await prisma.employer.findUnique({ where: { id: Number(data.id) } });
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
