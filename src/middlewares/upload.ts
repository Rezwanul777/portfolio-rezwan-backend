import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';

import { AppError } from '../types';

const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

/** In-memory image upload (max 5 MB). The buffer is streamed to Cloudinary. */
export const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new AppError('Only JPEG, PNG, WEBP or GIF images are allowed', 400));
    }
  },
});

/** Turns multer errors (e.g. file too large) into 400 AppErrors. */
export function handleMulterUpload(middleware: (req: Request, res: Response, next: NextFunction) => void) {
  return (req: Request, res: Response, next: NextFunction) => {
    middleware(req, res, (err?: unknown) => {
      if (err instanceof multer.MulterError) {
        next(new AppError(err.message, 400));
        return;
      }
      next(err);
    });
  };
}
