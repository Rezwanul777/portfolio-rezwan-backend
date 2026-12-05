import { Router } from 'express';
import { z } from 'zod';

import { prisma } from '../../config/prisma';
import { HttpStatus } from '../../constants';
import { authenticate } from '../../middlewares/authenticate';
import { validate } from '../../middlewares/validate';
import { sendSuccess } from '../../utils/api-response';
import { asyncHandler } from '../../utils/async-handler';

/**
 * | Method | Endpoint              | Auth   |
 * |--------|-----------------------|--------|
 * | GET    | /api/experiences      | Public |
 * | POST   | /api/experiences      | Admin  |
 * | PUT    | /api/experiences/:id  | Admin  |
 * | DELETE | /api/experiences/:id  | Admin  |
 */
const experienceSchema = z.object({
  role: z.string().trim().min(1).max(120),
  company: z.string().trim().min(1).max(120),
  startDate: z.string().trim().min(1).max(40),
  endDate: z.string().trim().min(1).max(40),
  description: z.string().trim().min(1).max(4000),
  order: z.number().int().default(0),
});

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const items = await prisma.experience.findMany({ orderBy: { order: 'asc' } });
    sendSuccess(res, items);
  }),
);

router.post(
  '/',
  authenticate,
  validate(experienceSchema),
  asyncHandler(async (req, res) => {
    const item = await prisma.experience.create({ data: req.body });
    sendSuccess(res, item, 'Experience created', HttpStatus.CREATED);
  }),
);

router.put(
  '/:id',
  authenticate,
  validate(experienceSchema.partial()),
  asyncHandler(async (req, res) => {
    const item = await prisma.experience.update({ where: { id: req.params.id }, data: req.body });
    sendSuccess(res, item, 'Experience updated');
  }),
);

router.delete(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    await prisma.experience.delete({ where: { id: req.params.id } });
    sendSuccess(res, null, 'Experience deleted');
  }),
);

export const experiencesRouter = router;
