/**
 * Centralized error types and user-safe message mapping for EduFlow.
 */
export class AppError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code = "INTERNAL_ERROR", statusCode = 500) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

export interface ActionResult<T = undefined> {
  success: boolean;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string[]>;
  data?: T;
}

/**
 * Translates raw Supabase Auth errors into clear, safe messages for students.
 */
export function mapAuthError(rawMessage?: string): string {
  if (!rawMessage) {
    return "An unexpected authentication error occurred. Please try again.";
  }

  const normalized = rawMessage.toLowerCase();

  if (normalized.includes("invalid login credentials")) {
    return "Invalid email or password. Please check your credentials and try again.";
  }
  if (normalized.includes("email not confirmed")) {
    return "Please verify your email address before signing in. Check your inbox for the confirmation link.";
  }
  if (normalized.includes("user already registered")) {
    return "An account with this email already exists. Try signing in instead.";
  }
  if (normalized.includes("password should be at least")) {
    return "Your password must be at least 8 characters long.";
  }
  if (normalized.includes("rate limit") || normalized.includes("too many requests")) {
    return "Too many attempts. Please wait a moment before trying again.";
  }
  if (normalized.includes("same password")) {
    return "Your new password must be different from your current password.";
  }
  if (normalized.includes("supabase is not configured")) {
    return "Authentication backend is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.";
  }

  return rawMessage;
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof AppError) return error.message;
  if (error instanceof Error) return mapAuthError(error.message);
  return "Something went wrong. Please try again.";
}
