import jwt, { type SignOptions } from 'jsonwebtoken';

import { env } from '../config/env';
import type { SessionUser } from '../types';

interface TokenClaims extends jwt.JwtPayload {
  email: string;
  name: string;
}

export function signToken(user: SessionUser): string {
  return jwt.sign(
    { email: user.email, name: user.name },
    env.JWT_SECRET,
    { subject: user.id, expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'] },
  );
}

/** Throws if the token is invalid or expired. */
export function verifyToken(token: string): SessionUser {
  const decoded = jwt.verify(token, env.JWT_SECRET) as TokenClaims;
  return { id: String(decoded.sub), email: decoded.email, name: decoded.name };
}

export function extractBearerToken(header?: string): string | null {
  if (!header) return null;
  const [scheme, token] = header.split(' ');
  return scheme === 'Bearer' && token ? token : null;
}
