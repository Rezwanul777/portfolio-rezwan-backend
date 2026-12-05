import type { NextFunction, Request, Response } from 'express';

import { HttpStatus } from '../constants';
import { AppError } from '../types';
import { extractBearerToken, verifyToken } from '../utils/jwt';

/** Requires a valid `Authorization: Bearer <jwt>` header. Attaches `req.user`. */
export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const token = extractBearerToken(req.headers.authorization);

  if (!token) {
    next(new AppError('Authentication required. Please provide a valid token.', HttpStatus.UNAUTHORIZED));
    return;
  }

  try {
    req.user = verifyToken(token);
    next();
  } catch {
    next(new AppError('Invalid or expired token. Please log in again.', HttpStatus.UNAUTHORIZED));
  }
}
