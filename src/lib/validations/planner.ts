import { z } from "zod";

export const goalFormSchema = z.object({
  id: z.string().uuid().optional().or(z.literal("")),
  title: z
    .string()
    .trim()
    .min(2, "Goal title must be at least 2 characters.")
    .max(120, "Goal title is too long."),
  description: z.string().trim().max(800).optional().or(z.literal("")),
  subjectId: z.string().uuid().optional().or(z.literal("")),
  startDate: z.string().trim().optional().or(z.literal("")),
  targetDate: z.string().trim().optional().or(z.literal("")),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  status: z.enum(["active", "completed", "paused", "archived"]).default("active"),
  targetMinutes: z.coerce.number().min(0).max(100_000).default(120),
});

export const taskFormSchema = z.object({
  id: z.string().uuid().optional().or(z.literal("")),
  title: z
    .string()
    .trim()
    .min(2, "Task title must be at least 2 characters.")
    .max(160, "Task title is too long."),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  goalId: z.string().uuid().optional().or(z.literal("")),
  subjectId: z.string().uuid().optional().or(z.literal("")),
  estimatedMinutes: z.coerce.number().min(5).max(720).default(30),
  dueDate: z.string().trim().optional().or(z.literal("")),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  status: z.enum(["todo", "in_progress", "completed", "cancelled"]).default("todo"),
});

export const subjectFormSchema = z.object({
  name: z.string().trim().min(1, "Subject name is required.").max(60),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Select a valid hex color.")
    .default("#3730a3"),
});

export type GoalFormInput = z.infer<typeof goalFormSchema>;
export type TaskFormInput = z.infer<typeof taskFormSchema>;
export type SubjectFormInput = z.infer<typeof subjectFormSchema>;
