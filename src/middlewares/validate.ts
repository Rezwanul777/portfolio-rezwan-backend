import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { ZodTypeAny } from 'zod';

import { AppError } from '../types';

type Source = 'body' | 'query' | 'params';

/**
 * Validates `req[source]` against a Zod schema and replaces it with the parsed
 * (typed, trimmed, defaulted) value. Failures return 422 with field errors.
 */
export function validate(schema: ZodTypeAny, source: Source = 'body'): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const errors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const path = issue.path.join('.') || '_';
        if (!errors[path]) errors[path] = issue.message;
      }
      next(new AppError('Validation failed', 422, errors));
      return;
    }

    (req as unknown as Record<Source, unknown>)[source] = result.data;
    next();
  };
}
