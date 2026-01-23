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
  return null;
}
