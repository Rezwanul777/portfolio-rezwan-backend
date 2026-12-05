import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

import { env } from '../config/env';
import { HttpStatus } from '../constants';
import { AppError, type ApiResponse } from '../types';

/** Global error handler. Every failure becomes `{ success: false, message, errors? }`. */
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  console.error('Error:', err);

  if (err instanceof AppError) {
    const body: ApiResponse = { success: false, message: err.message };
    if (err.errors) body.errors = err.errors;
    res.status(err.statusCode).json(body);
    return;
  }

  if (err instanceof ZodError) {
    const errors: Record<string, string> = {};
    for (const issue of err.issues) {
      const path = issue.path.join('.') || '_';
      if (!errors[path]) errors[path] = issue.message;
    }
    res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({
      success: false,
      message: 'Validation failed',
      errors,
    } satisfies ApiResponse);
    return;
  }

  if (isPrismaError(err)) {
    const mapped = mapPrismaError(err.code);
    res.status(mapped.statusCode).json({ success: false, message: mapped.message } satisfies ApiResponse);
    return;
  }

  const isProd = env.NODE_ENV === 'production';
  const message = !isProd && err instanceof Error ? err.message : 'Internal server error';
  res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ success: false, message } satisfies ApiResponse);
}

export function notFoundHandler(req: Request, res: Response, _next: NextFunction): void {
  res.status(HttpStatus.NOT_FOUND).json({
    success: false,
    message: `Route ${req.method} ${req.path} not found`,
  } satisfies ApiResponse);
}

function isPrismaError(err: unknown): err is { code: string } {
  return typeof err === 'object' && err !== null && 'code' in err
    && typeof (err as { code: unknown }).code === 'string'
    && (err as { code: string }).code.startsWith('P');
}

function mapPrismaError(code: string): { statusCode: number; message: string } {
  switch (code) {
    case 'P2002':
      return { statusCode: HttpStatus.CONFLICT, message: 'A record with this value already exists.' };
    case 'P2025':
      return { statusCode: HttpStatus.NOT_FOUND, message: 'Record not found.' };
    case 'P2003':
      return { statusCode: HttpStatus.BAD_REQUEST, message: 'Related record not found.' };
    default:
      return { statusCode: HttpStatus.INTERNAL_SERVER_ERROR, message: 'Database error.' };
  }
}
