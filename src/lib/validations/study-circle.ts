import { z } from "zod";

export const createGroupSchema = z.object({
  name: z.string().trim().min(2, "Group name must be at least 2 characters.").max(80),
  description: z.string().trim().max(400).optional().or(z.literal("")),
  isPrivate: z.boolean().default(true),
});

export const emailInviteSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});

export const challengeSchema = z.object({
  groupId: z.string().uuid(),
  title: z.string().trim().min(3).max(100),
  description: z.string().trim().max(400).optional().or(z.literal("")),
  challengeType: z.enum(["focus_minutes", "streak_days", "tasks_completed"]),
  targetValue: z.coerce.number().min(1).max(100_000),
  endsAt: z.string().trim().optional().or(z.literal("")),
});

export const shareGoalSchema = z.object({
  groupId: z.string().uuid(),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(400).optional().or(z.literal("")),
  targetMinutes: z.coerce.number().min(0).max(100_000).default(120),
  dueDate: z.string().trim().optional().or(z.literal("")),
});

export const privacySettingsSchema = z.object({
  profileVisibility: z.enum(["public", "friends", "private"]),
  statsVisibility: z.enum(["public", "friends", "private"]),
  sharedGoalVisibility: z.enum(["public", "friends", "private"]),
  leaderboardOptIn: z.boolean(),
  statusVisibility: z.enum(["public", "friends", "private"]),
});
