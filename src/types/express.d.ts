import type { SessionUser } from './index';

declare global {
  namespace Express {
    interface Request {
      /** Set by the `authenticate` middleware on protected routes. */
      user?: SessionUser;
    }
  }
}

export {};
