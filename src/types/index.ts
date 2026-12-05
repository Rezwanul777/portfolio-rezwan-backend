/** Public shape of the logged-in admin (never includes the password hash). */
export interface SessionUser {
  id: string;
  email: string;
  name: string;
}

/** Uniform JSON response envelope. */
export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string>;
}

/** Operational error that the global error handler turns into a JSON response. */
export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = 500,
    public readonly errors?: Record<string, string>,
  ) {
    super(message);
    this.name = 'AppError';
  }
}
