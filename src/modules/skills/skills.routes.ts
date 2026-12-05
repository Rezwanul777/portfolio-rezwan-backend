import { Router } from 'express';
import { z } from 'zod';

import { prisma } from '../../config/prisma';
import { HttpStatus } from '../../constants';
import { authenticate } from '../../middlewares/authenticate';
import { validate } from '../../middlewares/validate';
import { sendSuccess } from '../../utils/api-response';
import { asyncHandler } from '../../utils/async-handler';

/**
 * | Method | Endpoint          | Auth   |
 * |--------|-------------------|--------|
 * | GET    | /api/skills       | Public |
 * | POST   | /api/skills       | Admin  |
 * | PUT    | /api/skills/:id   | Admin  |
 * | DELETE | /api/skills/:id   | Admin  |
 */
const skillSchema = z.object({
  name: z.string().trim().min(1).max(80),
  category: z.enum(['FRONTEND', 'BACKEND', 'TOOLS']),
  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).default('BEGINNER'),
  proficiency: z.number().int().min(0).max(100).default(0),
  icon: z.string().trim().default('FiCode'),
  order: z.number().int().default(0),
});

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const skills = await prisma.skill.findMany({ orderBy: [{ category: 'asc' }, { order: 'asc' }] });
    sendSuccess(res, skills);
  }),
);

router.post(
  '/',
  authenticate,
  validate(skillSchema),
  asyncHandler(async (req, res) => {
    const skill = await prisma.skill.create({ data: req.body });
    sendSuccess(res, skill, 'Skill created', HttpStatus.CREATED);
  }),
);

router.put(
  '/:id',
  authenticate,
  validate(skillSchema.partial()),
  asyncHandler(async (req, res) => {
    const skill = await prisma.skill.update({ where: { id: req.params.id }, data: req.body });
    sendSuccess(res, skill, 'Skill updated');
  }),
);

router.delete(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    await prisma.skill.delete({ where: { id: req.params.id } });
    sendSuccess(res, null, 'Skill deleted');
  }),
);

export const skillsRouter = router;
