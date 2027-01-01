import { z } from "zod";

export const createGoalSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Goal title must be at least 2 characters.")
    .max(120, "Goal title is too long."),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  targetDate: z.string().trim().optional().or(z.literal("")),
  targetMinutes: z.coerce
    .number()
    .min(0, "Target minutes cannot be negative.")
    .max(100_000)
    .default(120),
});

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Task title must be at least 2 characters.")
    .max(140, "Task title is too long."),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  estimatedMinutes: z.coerce
    .number()
    .min(5, "Minimum duration is 5 minutes.")
    .max(720, "Maximum duration is 12 hours.")
    .default(30),
  dueDate: z.string().trim().optional().or(z.literal("")),
  subjectId: z.string().uuid().optional().or(z.literal("")),
  goalId: z.string().uuid().optional().or(z.literal("")),
});

export type CreateGoalInput = z.infer<typeof createGoalSchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
