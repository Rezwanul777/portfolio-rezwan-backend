import type { Response } from 'express';

import { HttpStatus } from '../constants';

export function sendSuccess<T>(
  res: Response,
  data: T,
  message = 'OK',
  statusCode: number = HttpStatus.OK,
): void {
  res.status(statusCode).json({ success: true, message, data });
}
