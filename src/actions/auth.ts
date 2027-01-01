"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { LEGAL_CONFIG } from "@/config/legal";
import { recordAuditLog } from "@/lib/audit";
import { sanitizeNextPath } from "@/lib/auth/server";
import {
  createLocalSession,
  destroyLocalSession,
  hashPassword,
  verifyPassword,
} from "@/lib/auth/session";
import { getErrorMessage, type ActionResult } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  signupSchema,
} from "@/lib/validations/auth";

export async function signInWithEmail(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const nextPath = sanitizeNextPath(formData.get("next")?.toString());

  try {
    const email = parsed.data.email.toLowerCase();
    const limit = checkRateLimit(`login:${email}`, 10, 15 * 60_000);
    if (!limit.allowed) {
      return {
        success: false,
        error: `Too many login attempts. Please wait ${limit.retryAfterSeconds} seconds before trying again.`,
      };
    }

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
      return {
        success: false,
        error: "Invalid email or password. Please check your credentials.",
      };
    }

    await createLocalSession(user.id);
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }

  revalidatePath("/", "layout");
  redirect(nextPath);
}

export async function signUpWithEmail(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const parsed = signupSchema.safeParse({
    fullName: formData.get("fullName"),
    username: formData.get("username") || "",
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  if (formData.get("termsAccepted") !== "on") {
    return {
      success: false,
      error: "Please accept the Terms & Conditions to create your account.",
    };
  }

  if (formData.get("privacyAccepted") !== "on") {
    return {
      success: false,
      error: "Please acknowledge the Privacy Policy to create your account.",
    };
  }

  try {
    const email = parsed.data.email.toLowerCase();
    const limit = checkRateLimit(`signup:${email}`, 5, 15 * 60_000);
    if (!limit.allowed) {
      return {
        success: false,
        error: `Too many signup attempts. Please wait ${limit.retryAfterSeconds} seconds before trying again.`,
      };
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return {
        success: false,
        error: "An account with this email already exists. Try signing in.",
      };
    }

    const username = parsed.data.username?.trim().toLowerCase() || null;
    if (username) {
      const taken = await prisma.userProfile.findUnique({ where: { username } });
      if (taken) {
        return {
          success: false,
          error: "That username is already taken.",
        };
      }
    }

    const passwordHash = await hashPassword(parsed.data.password);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        profile: {
          create: {
            fullName: parsed.data.fullName,
            username,
          },
        },
        preferences: {
          create: {},
        },
      },
    });

    const acceptedAt = new Date().toISOString();
    await recordAuditLog({
      userId: user.id,
      action: "terms_accepted",
      entity: "terms_and_conditions",
      entityId: LEGAL_CONFIG.terms.version,
      metadata: {
        termsVersion: LEGAL_CONFIG.terms.version,
        type: "account_creation_terms_acceptance",
        acceptedAt,
      },
    });
    await recordAuditLog({
      userId: user.id,
      action: "privacy_policy_acknowledged",
      entity: "privacy_policy",
      entityId: LEGAL_CONFIG.privacyPolicy.version,
      metadata: {
        policyVersion: LEGAL_CONFIG.privacyPolicy.version,
        type: "account_creation_acknowledgement",
        acceptedAt,
      },
    });

    await createLocalSession(user.id);
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "digest" in error &&
      typeof (error as { digest?: unknown }).digest === "string" &&
      (error as { digest: string }).digest.startsWith("NEXT_REDIRECT")
    ) {
      throw error;
    }
    return { success: false, error: getErrorMessage(error) };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signInWithGoogle(
  _nextPath?: string
): Promise<ActionResult<{ url: string }>> {
  void _nextPath;
  return {
    success: false,
    error:
      "Google OAuth requires external OAuth credentials. Please use email and password in local PostgreSQL mode.",
  };
}

export async function signOut(): Promise<void> {
  await destroyLocalSession();
  revalidatePath("/", "layout");
  redirect("/login");
}

export async function requestPasswordReset(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const parsed = forgotPasswordSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Please enter a valid email address.",
    };
  }

  return {
    success: true,
    message:
      "Email password reset requires an SMTP/Resend provider. In local PostgreSQL mode, sign in directly or update your password from an authenticated session.",
  };
}

export async function updatePassword(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const { getLocalSessionUser } = await import("@/lib/auth/session");
    const user = await getLocalSessionUser();
    if (!user) {
      return {
        success: false,
        error: "You must be signed in to change your password.",
      };
    }

    const passwordHash = await hashPassword(parsed.data.password);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    // Invalidate all previous sessions and issue a fresh rotated session
    await prisma.authSession.deleteMany({ where: { userId: user.id } });
    await createLocalSession(user.id);

    return {
      success: true,
      message: "Your password has been updated and previous sessions were revoked.",
    };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}
