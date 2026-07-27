import jwt, { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'devsecret'

export function signToken(payload: any){
  return jwt.sign(payload, SECRET, { expiresIn: '7d' })
}

export function verifyToken(token?: string){
  try {
    return token ? jwt.verify(token, SECRET) as any : null
  } catch (error) {
    if (error instanceof TokenExpiredError) {
      console.error('TokenExpiredError:', error.message);
    } else if (error instanceof JsonWebTokenError) {
      console.error('JsonWebTokenError:', error.message);
    } else {
      console.error('Token verification error:', error);
    }
    return null
  }
}

export async function getEntityFromToken(token?: string) {
  const data = verifyToken(token);
  if (!data) return null;
  
  try {
    const { adminStorage, candidateStorage, employerStorage } = await import('./jsonStorage');
    
    if (data.type === 'admin') {
      return await adminStorage.findById(data.id);
    } else if (data.type === 'candidate') {
      return await candidateStorage.findById(data.id);
    } else if (data.type === 'employer' || data.type === 'employer_pending') {
      return await employerStorage.findById(data.id);
    }
  } catch (error) {
    console.error('getEntityFromToken error:', error);
  }
  
  return null;
}
