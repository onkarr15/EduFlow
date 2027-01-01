"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { recordAuditLog } from "@/lib/audit";
import { requireAuthenticatedUser } from "@/lib/auth/server";
import {
  createLocalSession,
  destroyLocalSession,
  hashPassword,
} from "@/lib/auth/session";
import { getErrorMessage, type ActionResult } from "@/lib/errors";
import { prisma } from "@/lib/prisma";

const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Name must be at least 2 characters.").max(80),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,30}$/, "Username must be 3–30 chars (a-z, 0-9, _).")
    .optional()
    .or(z.literal("")),
  timezone: z.string().trim().min(1).max(64).default("UTC"),
});

const preferencesSchema = z.object({
  dailyGoalMinutes: z.coerce.number().int().min(15).max(720),
  focusDurationMinutes: z.coerce.number().int().min(5).max(180),
  shortBreakMinutes: z.coerce.number().int().min(1).max(60),
  longBreakMinutes: z.coerce.number().int().min(5).max(90),
  minStreakMinutes: z.coerce.number().int().min(1).max(240),
  sessionReminders: z.boolean(),
  deadlineAlerts: z.boolean(),
  emailNotifications: z.boolean(),
});

export async function updateProfileAction(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  try {
    const user = await requireAuthenticatedUser();
    const parsed = profileSchema.safeParse({
      fullName: formData.get("fullName"),
      username: formData.get("username") || "",
      timezone: formData.get("timezone") || "UTC",
    });

    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Invalid profile details.",
      };
    }

    const username = parsed.data.username || null;
    if (username) {
      const taken = await prisma.userProfile.findFirst({
        where: { username, userId: { not: user.id } },
      });
      if (taken) {
        return { success: false, error: "That username is already taken." };
      }
    }

    await prisma.userProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        fullName: parsed.data.fullName,
        username,
        timezone: parsed.data.timezone,
      },
      update: {
        fullName: parsed.data.fullName,
        username,
        timezone: parsed.data.timezone,
      },
    });

    await recordAuditLog({
      userId: user.id,
      action: "profile_updated",
      entity: "user_profiles",
      entityId: user.id,
    });

    revalidatePath("/profile");
    revalidatePath("/dashboard");
    return { success: true, message: "Profile updated in PostgreSQL." };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function updatePreferencesAction(
  input: z.infer<typeof preferencesSchema>
): Promise<ActionResult> {
  try {
    const user = await requireAuthenticatedUser();
    const parsed = preferencesSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: "Invalid preferences." };
    }

    await prisma.userPreferences.upsert({
      where: { userId: user.id },
      create: { userId: user.id, ...parsed.data },
      update: parsed.data,
    });

    revalidatePath("/settings");
    revalidatePath("/focus");
    revalidatePath("/analytics");
    return { success: true, message: "Preferences saved to PostgreSQL." };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function changePasswordAction(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const newPassword = String(formData.get("newPassword") || "");
  const confirmPassword = String(formData.get("confirmPassword") || "");
  if (newPassword.length < 8) {
    return { success: false, error: "Password must be at least 8 characters." };
  }
  if (newPassword !== confirmPassword) {
    return { success: false, error: "Passwords do not match." };
  }

  try {
    const user = await requireAuthenticatedUser();
    const passwordHash = await hashPassword(newPassword);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });
    // Revoke all previous sessions and rotate to a fresh session cookie
    await prisma.authSession.deleteMany({ where: { userId: user.id } });
    await createLocalSession(user.id);
    await recordAuditLog({
      userId: user.id,
      action: "password_changed",
      entity: "users",
      entityId: user.id,
    });
    return {
      success: true,
      message: "Password updated and previous sessions revoked.",
    };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function deleteAccountAction(): Promise<void> {
  const user = await requireAuthenticatedUser();
  await recordAuditLog({
    userId: user.id,
    action: "account_deleted",
    entity: "users",
    entityId: user.id,
  });
  await prisma.user.delete({ where: { id: user.id } });
  await destroyLocalSession();
  redirect("/");
}
