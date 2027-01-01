import { z } from "zod";

export const startSessionSchema = z.object({
  sessionType: z.enum([
    "pomodoro",
    "deep_work",
    "custom",
    "short_break",
    "long_break",
  ]),
  plannedMinutes: z.coerce.number().min(1).max(480),
  taskId: z.string().uuid().nullable().optional(),
  subjectId: z.string().uuid().nullable().optional(),
  startedAtIso: z.string().datetime(),
});

export const finishSessionSchema = z.object({
  sessionId: z.string().uuid().nullable().optional(),
  sessionType: z.enum([
    "pomodoro",
    "deep_work",
    "custom",
    "short_break",
    "long_break",
  ]),
  plannedMinutes: z.coerce.number().min(1).max(480),
  actualMinutes: z.coerce.number().min(0).max(480),
  taskId: z.string().uuid().nullable().optional(),
  subjectId: z.string().uuid().nullable().optional(),
  startedAtIso: z.string().datetime(),
  endedAtIso: z.string().datetime(),
  status: z.enum(["completed", "abandoned"]),
});

export const focusSettingsSchema = z.object({
  focusDurationMinutes: z.coerce.number().min(5).max(180),
  shortBreakMinutes: z.coerce.number().min(1).max(60),
  longBreakMinutes: z.coerce.number().min(5).max(90),
  sessionsBeforeLongBreak: z.coerce.number().int().min(1).max(10),
  autoStartBreaks: z.boolean().default(false),
  autoStartFocus: z.boolean().default(false),
  soundEnabled: z.boolean().default(true),
});
