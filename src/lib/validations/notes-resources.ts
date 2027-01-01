import { z } from "zod";

export const ALLOWED_RESOURCE_MIME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/plain",
  "text/markdown",
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_RESOURCE_FILE_BYTES = 15 * 1024 * 1024; // 15 MB

export const createNoteSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(160),
  subjectId: z.string().uuid().nullable().optional(),
  goalId: z.string().uuid().nullable().optional(),
});

export const updateNoteSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(1).max(160),
  content: z.string().max(200_000),
  contentJson: z.unknown().nullable().optional(),
  subjectId: z.string().uuid().nullable().optional(),
  goalId: z.string().uuid().nullable().optional(),
  tagIds: z.array(z.string().uuid()).max(20).optional(),
  isPinned: z.boolean().optional(),
});

export const noteTagSchema = z.object({
  name: z.string().trim().min(1).max(40),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .default("#7c3aed"),
});

export const resourceFolderSchema = z.object({
  name: z.string().trim().min(1, "Folder name is required.").max(60),
});

export const createResourceSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(160),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  resourceType: z.enum(["link", "pdf", "document", "image", "video", "other"]),
  subjectId: z.string().uuid().nullable().optional(),
  folderId: z.string().uuid().nullable().optional(),
  url: z
    .string()
    .trim()
    .url("Enter a valid URL (including https://).")
    .optional()
    .or(z.literal("")),
  storagePath: z.string().trim().optional().or(z.literal("")),
  fileSizeBytes: z.number().int().nonnegative().nullable().optional(),
  mimeType: z.string().trim().nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(32)).max(15).optional(),
});
