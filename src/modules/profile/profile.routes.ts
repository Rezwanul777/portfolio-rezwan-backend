import { Router } from 'express';

import { authenticate } from '../../middlewares/authenticate';
import { validate } from '../../middlewares/validate';
import { asyncHandler } from '../../utils/async-handler';
import { sendSuccess } from '../../utils/api-response';
import { prisma } from '../../config/prisma';
import { z } from 'zod';

/**
 * | Method | Endpoint       | Auth   |
 * |--------|----------------|--------|
 * | GET    | /api/profile   | Public |
 * | PUT    | /api/profile   | Admin  |
 */
const profileSchema = z.object({
  name: z.string().trim().min(1).max(120),
  title: z.string().trim().min(1).max(160),
  bio: z.string().trim().min(1).max(4000),
  email: z.string().trim().email(),
  phone: z.string().trim().min(1).max(40),
  location: z.string().trim().min(1).max(160),
  github: z.string().trim().url().or(z.literal('')).default(''),
  linkedin: z.string().trim().url().or(z.literal('')).default(''),
  website: z.string().trim().url().or(z.literal('')).default(''),
  avatar: z.string().trim().default(''),
  resumeUrl: z.string().trim().default(''),
  available: z.string().trim().max(200).default(''),
});

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const profile = await prisma.profile.findUnique({ where: { id: 'singleton' } });
    sendSuccess(res, profile);
  }),
);

router.put(
  '/',
  authenticate,
  validate(profileSchema),
  asyncHandler(async (req, res) => {
    const data = req.body as z.infer<typeof profileSchema>;
    const profile = await prisma.profile.upsert({
      where: { id: 'singleton' },
      create: { id: 'singleton', ...data },
      update: data,
    });
    sendSuccess(res, profile, 'Profile updated');
  }),
);

export const profileRouter = router;
