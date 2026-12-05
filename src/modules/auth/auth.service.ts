import { prisma } from '../../config/prisma';
import { AppError, type SessionUser } from '../../types';
import { comparePassword, hashPassword } from '../../utils/password';
import { signToken } from '../../utils/jwt';

export interface AuthLoginResult {
  token: string;
  user: SessionUser;
}

/** Validates credentials and issues a JWT. Same message for both failures (no user enumeration). */
export async function login(email: string, password: string): Promise<AuthLoginResult> {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, name: true, passwordHash: true },
  });

  if (!user || !(await comparePassword(password, user.passwordHash))) {
    throw new AppError('Invalid email or password', 401);
  }

  const sessionUser: SessionUser = { id: user.id, email: user.email, name: user.name };
  return { token: signToken(sessionUser), user: sessionUser };
}

export function getCurrentUser(user: SessionUser): SessionUser {
  return user;
}

export async function changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, passwordHash: true } });
  if (!user) throw new AppError('User not found', 404);

  if (!(await comparePassword(currentPassword, user.passwordHash))) {
    throw new AppError('Current password is incorrect', 400);
  }

  await prisma.user.update({ where: { id: userId }, data: { passwordHash: await hashPassword(newPassword) } });
}
