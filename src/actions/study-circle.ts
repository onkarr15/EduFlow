"use server";

import { revalidatePath } from "next/cache";
import { recordAuditLog } from "@/lib/audit";
import { requireAuthenticatedUser } from "@/lib/auth/server";
import { sendInvitationEmail } from "@/lib/email/resend";
import { getErrorMessage, type ActionResult } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { getAppUrl } from "@/lib/supabase/env";
import {
  challengeSchema,
  createGroupSchema,
  emailInviteSchema,
  privacySettingsSchema,
  shareGoalSchema,
} from "@/lib/validations/study-circle";
import type { CirclePrivacySettings, StudentSearchResult } from "@/types/study-circle";

export async function searchStudents(
  query: string
): Promise<ActionResult<StudentSearchResult[]>> {
  try {
    const user = await requireAuthenticatedUser();
    const trimmed = query.trim();
    if (trimmed.length < 2) return { success: true, data: [] };

    const profiles = await prisma.userProfile.findMany({
      where: {
        userId: { not: user.id },
        username: { not: null },
        OR: [
          { username: { contains: trimmed, mode: "insensitive" } },
          { fullName: { contains: trimmed, mode: "insensitive" } },
        ],
        user: {
          preferences: {
            profileVisibility: { not: "private" },
          },
        },
      },
      select: {
        userId: true,
        username: true,
        fullName: true,
        avatarUrl: true,
      },
      take: 12,
    });

    return {
      success: true,
      data: profiles.map((p) => ({
        id: p.userId,
        username: p.username || "",
        fullName: p.fullName || p.username || "Student",
        avatarUrl: p.avatarUrl,
      })),
    };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function sendFriendRequest(
  recipientId: string
): Promise<ActionResult> {
  try {
    const user = await requireAuthenticatedUser();
    if (recipientId === user.id) {
      return { success: false, error: "You cannot send a request to yourself." };
    }

    const existing = await prisma.friendInvitation.findFirst({
      where: {
        senderId: user.id,
        recipientId,
        status: "pending",
      },
    });
    if (existing) {
      return { success: false, error: "Friend request already pending." };
    }

    await prisma.friendInvitation.create({
      data: {
        senderId: user.id,
        recipientId,
        status: "pending",
        expiresAt: new Date(Date.now() + 7 * 86_400_000),
      },
    });

    await prisma.notification.create({
      data: {
        userId: recipientId,
        title: "New friend request",
        message: `${user.fullName} sent you a Study Circle friend request.`,
        notificationType: "circle",
      },
    });

    revalidatePath("/study-circle");
    return { success: true, message: "Friend request sent!" };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function sendEmailInvitation(
  email: string
): Promise<ActionResult<{ inviteUrl: string; emailSent: boolean }>> {
  try {
    const user = await requireAuthenticatedUser();
    const parsed = emailInviteSchema.safeParse({ email });
    if (!parsed.success) {
      return { success: false, error: "Please enter a valid email address." };
    }

    const invite = await prisma.friendInvitation.create({
      data: {
        senderId: user.id,
        inviteEmail: parsed.data.email,
        status: "pending",
        expiresAt: new Date(Date.now() + 7 * 86_400_000),
      },
      select: { inviteToken: true },
    });

    const inviteUrl = `${getAppUrl()}/study-circle?invite=${encodeURIComponent(invite.inviteToken)}`;
    const emailResult = await sendInvitationEmail({
      to: parsed.data.email,
      subject: "Join me on EduFlow Study Circle",
      inviteUrl,
      inviterName: user.fullName,
      contextLabel: "Study Circle",
    });

    revalidatePath("/study-circle");
    return {
      success: true,
      message: emailResult.sent
        ? "Invitation email sent!"
        : "Invite link created (add RESEND_API_KEY to send emails).",
      data: { inviteUrl, emailSent: emailResult.sent },
    };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function respondToFriendInvitation(
  invitationId: string,
  action: "accept" | "decline" | "cancel"
): Promise<ActionResult> {
  try {
    const user = await requireAuthenticatedUser();
    const invite = await prisma.friendInvitation.findUnique({
      where: { id: invitationId },
    });

    if (!invite || invite.status !== "pending") {
      return { success: false, error: "Invitation is no longer active." };
    }

    if (action === "cancel" && invite.senderId !== user.id) {
      return { success: false, error: "Not authorized to cancel this request." };
    }
    if (
      (action === "accept" || action === "decline") &&
      invite.recipientId !== user.id
    ) {
      return { success: false, error: "Not authorized to respond to this request." };
    }

    const nextStatus =
      action === "accept"
        ? "accepted"
        : action === "decline"
          ? "declined"
          : "cancelled";

    await prisma.friendInvitation.update({
      where: { id: invitationId },
      data: { status: nextStatus },
    });

    if (action === "accept") {
      await prisma.friendship.upsert({
        where: {
          userId_friendId: { userId: user.id, friendId: invite.senderId },
        },
        create: { userId: user.id, friendId: invite.senderId },
        update: {},
      });
    }

    revalidatePath("/study-circle");
    return {
      success: true,
      message:
        action === "accept"
          ? "Friend request accepted!"
          : action === "decline"
            ? "Request declined."
            : "Request cancelled.",
    };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function removeFriend(friendshipId: string): Promise<ActionResult> {
  try {
    const user = await requireAuthenticatedUser();
    await prisma.friendship.deleteMany({
      where: {
        id: friendshipId,
        OR: [{ userId: user.id }, { friendId: user.id }],
      },
    });
    revalidatePath("/study-circle");
    return { success: true, message: "Friend removed." };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function createStudyGroup(input: {
  name: string;
  description?: string;
  isPrivate?: boolean;
}): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await requireAuthenticatedUser();
    const parsed = createGroupSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Invalid group details.",
      };
    }

    const group = await prisma.$transaction(async (tx) => {
      const g = await tx.studyGroup.create({
        data: {
          name: parsed.data.name,
          description: parsed.data.description || null,
          isPrivate: parsed.data.isPrivate,
          createdBy: user.id,
        },
      });
      await tx.groupMember.create({
        data: { groupId: g.id, userId: user.id, role: "owner" },
      });
      await tx.groupActivity.create({
        data: {
          groupId: g.id,
          userId: user.id,
          activityType: "joined",
          payload: { role: "owner" },
        },
      });
      return g;
    });

    await recordAuditLog({
      userId: user.id,
      action: "group_created",
      entity: "study_groups",
      entityId: group.id,
    });

    revalidatePath("/study-circle");
    return { success: true, message: "Study group created!", data: { id: group.id } };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function leaveStudyGroup(groupId: string): Promise<ActionResult> {
  try {
    const user = await requireAuthenticatedUser();
    await prisma.groupMember.deleteMany({
      where: { groupId, userId: user.id, role: { not: "owner" } },
    });
    revalidatePath("/study-circle");
    return { success: true, message: "Left study group." };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function shareGoalWithGroup(input: {
  groupId: string;
  title: string;
  description?: string;
  targetMinutes?: number;
  dueDate?: string;
}): Promise<ActionResult> {
  try {
    const user = await requireAuthenticatedUser();
    const parsed = shareGoalSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: "Invalid shared goal details." };
    }

    const membership = await prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId: parsed.data.groupId, userId: user.id } },
    });
    if (!membership) {
      return { success: false, error: "Only group members can share goals." };
    }

    await prisma.groupGoal.create({
      data: {
        groupId: parsed.data.groupId,
        createdBy: user.id,
        title: parsed.data.title,
        description: parsed.data.description || null,
        targetMinutes: parsed.data.targetMinutes,
        dueDate: parsed.data.dueDate
          ? new Date(`${parsed.data.dueDate}T00:00:00.000Z`)
          : null,
      },
    });

    revalidatePath("/study-circle");
    return { success: true, message: "Goal shared with group!" };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function createGroupChallenge(input: {
  groupId: string;
  title: string;
  description?: string;
  challengeType: "focus_minutes" | "streak_days" | "tasks_completed";
  targetValue: number;
  endsAt?: string;
}): Promise<ActionResult> {
  try {
    const user = await requireAuthenticatedUser();
    const parsed = challengeSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: "Invalid challenge details." };
    }

    const membership = await prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId: parsed.data.groupId, userId: user.id } },
    });
    if (!membership || membership.role === "member") {
      return {
        success: false,
        error: "Only group owners or admins can create challenges.",
      };
    }

    await prisma.groupChallenge.create({
      data: {
        groupId: parsed.data.groupId,
        createdBy: user.id,
        title: parsed.data.title,
        description: parsed.data.description || null,
        challengeType: parsed.data.challengeType,
        targetValue: parsed.data.targetValue,
        endsAt: parsed.data.endsAt
          ? new Date(`${parsed.data.endsAt}T23:59:59`)
          : null,
      },
    });

    revalidatePath("/study-circle");
    return { success: true, message: "Challenge created!" };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function updatePrivacySettings(
  input: CirclePrivacySettings
): Promise<ActionResult> {
  try {
    const user = await requireAuthenticatedUser();
    const parsed = privacySettingsSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: "Invalid privacy settings." };
    }

    await prisma.userPreferences.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        profileVisibility: parsed.data.profileVisibility,
        statsVisibility: parsed.data.statsVisibility,
        leaderboardOptIn: parsed.data.leaderboardOptIn,
      },
      update: {
        profileVisibility: parsed.data.profileVisibility,
        statsVisibility: parsed.data.statsVisibility,
        leaderboardOptIn: parsed.data.leaderboardOptIn,
      },
    });

    revalidatePath("/study-circle");
    revalidatePath("/settings");
    return { success: true, message: "Privacy settings saved to PostgreSQL." };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}
