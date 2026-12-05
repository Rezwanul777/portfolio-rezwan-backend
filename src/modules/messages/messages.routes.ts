import { Router } from 'express';
import { z } from 'zod';

import { prisma } from '../../config/prisma';
import { HttpStatus } from '../../constants';
import { authenticate } from '../../middlewares/authenticate';
import { validate } from '../../middlewares/validate';
import { AppError } from '../../types';
import { sendSuccess } from '../../utils/api-response';
import { asyncHandler } from '../../utils/async-handler';

/**
 * | Method | Endpoint            | Auth   |
 * |--------|---------------------|--------|
 * | POST   | /api/messages       | Public (contact form) |
 * | GET    | /api/messages       | Admin  |
 * | PATCH  | /api/messages/:id   | Admin  (mark read/unread) |
 * | DELETE | /api/messages/:id   | Admin  |
 */
const createMessageSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  email: z.string().trim().email('Enter a valid email').max(200),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(3000),
});

const updateMessageSchema = z.object({ read: z.boolean() });

const router = Router();

router.post(
  '/',
  validate(createMessageSchema),
  asyncHandler(async (req, res) => {
    const message = await prisma.message.create({ data: req.body });
    sendSuccess(res, { id: message.id }, 'Thanks! Your message has been sent.', HttpStatus.CREATED);
  }),
);

router.get(
  '/',
  authenticate,
  asyncHandler(async (_req, res) => {
    const messages = await prisma.message.findMany({ orderBy: { createdAt: 'desc' } });
    sendSuccess(res, messages);
  }),
);

router.patch(
  '/:id',
  authenticate,
  validate(updateMessageSchema),
  asyncHandler(async (req, res) => {
    const { read } = req.body as { read: boolean };
    const message = await prisma.message.update({
      where: { id: req.params.id },
      data: { read, readById: read ? req.user?.id ?? null : null },
    });
    sendSuccess(res, message, 'Message updated');
  }),
);

router.delete(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    await prisma.message.delete({ where: { id: req.params.id } });
    sendSuccess(res, null, 'Message deleted');
  }),
);

export const messagesRouter = router;
