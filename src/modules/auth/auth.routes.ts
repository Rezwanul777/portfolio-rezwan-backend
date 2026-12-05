import { Router } from 'express';

import { authenticate } from '../../middlewares/authenticate';
import { validate } from '../../middlewares/validate';
import { asyncHandler } from '../../utils/async-handler';
import { sendSuccess } from '../../utils/api-response';
import { HttpStatus } from '../../constants';
import { AppError } from '../../types';
import { changePassword, getCurrentUser, login } from './auth.service';
import { changePasswordSchema, loginSchema } from './auth.validation';

/**
 * | Method | Endpoint                | Auth   |
 * |--------|-------------------------|--------|
 * | POST   | /api/auth/login         | Public |
 * | GET    | /api/auth/me            | Admin  |
 * | PUT    | /api/auth/password      | Admin  |
 */
const router = Router();

router.post(
  '/login',
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body as { email: string; password: string };
    const result = await login(email, password);
    sendSuccess(res, result, 'Login successful');
  }),
);

router.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    if (!req.user) throw new AppError('Authentication required.', HttpStatus.UNAUTHORIZED);
    sendSuccess(res, getCurrentUser(req.user));
  }),
);

router.put(
  '/password',
  authenticate,
  validate(changePasswordSchema),
  asyncHandler(async (req, res) => {
    if (!req.user) throw new AppError('Authentication required.', HttpStatus.UNAUTHORIZED);
    const { currentPassword, newPassword } = req.body as { currentPassword: string; newPassword: string };
    await changePassword(req.user.id, currentPassword, newPassword);
    sendSuccess(res, null, 'Password updated');
  }),
);

export const authRouter = router;
