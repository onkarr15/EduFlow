import { getLocalSessionUser } from "@/lib/auth/session";
import { AppError } from "@/lib/errors";

export interface AuthenticatedSessionUser {
  id: string;
  email: string;
  fullName: string;
  timezone: string;
  user_metadata: {
    full_name: string;
  };
}

/**
 * Verifies the authenticated user from the local PostgreSQL `auth_sessions` table.
 * Never trusts client-supplied user IDs.
 */
export async function getAuthenticatedUser(): Promise<AuthenticatedSessionUser | null> {
  const user = await getLocalSessionUser();
  if (!user) return null;

  const fullName = user.profile?.fullName || user.email.split("@")[0];
  return {
    id: user.id,
    email: user.email,
    fullName,
    timezone: user.profile?.timezone || "UTC",
    user_metadata: { full_name: fullName },
  };
}

/**
 * Enforces an authenticated session for Server Actions and Route Handlers.
 */
export async function requireAuthenticatedUser(): Promise<AuthenticatedSessionUser> {
  const user = await getAuthenticatedUser();
  if (!user) {
    throw new AppError("Authentication required.", "UNAUTHORIZED", 401);
  }
  return user;
}

/**
 * Validates that a redirect target is a safe relative internal path.
 */
export function sanitizeNextPath(nextPath: string | null | undefined): string {
  if (
    !nextPath ||
    !nextPath.startsWith("/") ||
    nextPath.startsWith("//") ||
    nextPath.includes("\\")
  ) {
    return "/dashboard";
  }
  return nextPath;
}
