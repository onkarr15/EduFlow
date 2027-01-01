"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/lib/auth/server";
import { getErrorMessage, type ActionResult } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import {
  createNoteSchema,
  noteTagSchema,
  updateNoteSchema,
} from "@/lib/validations/notes-resources";
import type { Prisma } from "@prisma/client";

export async function createNote(input: {
  title?: string;
  subjectId?: string | null;
  goalId?: string | null;
}): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await requireAuthenticatedUser();
    const parsed = createNoteSchema.safeParse({
      title: input.title?.trim() || "Untitled Note",
      subjectId: input.subjectId || null,
      goalId: input.goalId || null,
    });
    if (!parsed.success) {
      return { success: false, error: "Invalid note details." };
    }

    const created = await prisma.note.create({
      data: {
        userId: user.id,
        title: parsed.data.title,
        content: "",
        contentJson: { type: "doc", content: [] },
        subjectId: parsed.data.subjectId ?? null,
        goalId: parsed.data.goalId ?? null,
      },
      select: { id: true },
    });

    revalidatePath("/notes");
    return { success: true, data: { id: created.id } };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function saveNote(input: {
  id: string;
  title: string;
  content: string;
  contentJson?: unknown;
  subjectId?: string | null;
  goalId?: string | null;
  tagIds?: string[];
  isPinned?: boolean;
}): Promise<ActionResult<{ updatedAt: string }>> {
  try {
    const user = await requireAuthenticatedUser();
    const parsed = updateNoteSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: "Invalid note content." };
    }

    await prisma.note.updateMany({
      where: { id: parsed.data.id, userId: user.id },
      data: {
        title: parsed.data.title,
        content: parsed.data.content,
        ...(parsed.data.contentJson !== undefined
          ? { contentJson: parsed.data.contentJson as Prisma.InputJsonValue }
          : {}),
        ...(parsed.data.subjectId !== undefined
          ? { subjectId: parsed.data.subjectId || null }
          : {}),
        ...(parsed.data.goalId !== undefined
          ? { goalId: parsed.data.goalId || null }
          : {}),
        ...(parsed.data.isPinned !== undefined
          ? { isPinned: parsed.data.isPinned }
          : {}),
      },
    });

    return { success: true, data: { updatedAt: new Date().toISOString() } };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function togglePinNote(
  noteId: string,
  isPinned: boolean
): Promise<ActionResult> {
  try {
    const user = await requireAuthenticatedUser();
    await prisma.note.updateMany({
      where: { id: noteId, userId: user.id },
      data: { isPinned },
    });
    revalidatePath("/notes");
    return { success: true };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function deleteNote(
  noteId: string
): Promise<ActionResult<{ deletedSubjectId: string | null }>> {
  try {
    const user = await requireAuthenticatedUser();
    const existing = await prisma.note.findFirst({
      where: { id: noteId, userId: user.id },
      select: { id: true, subjectId: true },
    });

    if (!existing) {
      return { success: false, error: "Note not found." };
    }

    let deletedSubjectId: string | null = null;

    await prisma.$transaction(async (tx) => {
      await tx.note.deleteMany({
        where: { id: noteId, userId: user.id },
      });

      if (existing.subjectId) {
        const [noteCount, taskCount, goalCount, resourceCount] =
          await Promise.all([
            tx.note.count({
              where: { userId: user.id, subjectId: existing.subjectId },
            }),
            tx.task.count({
              where: { userId: user.id, subjectId: existing.subjectId },
            }),
            tx.goal.count({
              where: { userId: user.id, subjectId: existing.subjectId },
            }),
            tx.resource.count({
              where: { userId: user.id, subjectId: existing.subjectId },
            }),
          ]);

        if (
          noteCount === 0 &&
          taskCount === 0 &&
          goalCount === 0 &&
          resourceCount === 0
        ) {
          await tx.subject.deleteMany({
            where: { id: existing.subjectId, userId: user.id },
          });
          deletedSubjectId = existing.subjectId;
        }
      }
    });

    revalidatePath("/notes");
    if (deletedSubjectId) {
      revalidatePath("/planner");
      revalidatePath("/dashboard");
    }

    return {
      success: true,
      message: deletedSubjectId
        ? "Note and its unused subject deleted."
        : "Note deleted.",
      data: { deletedSubjectId },
    };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function createNoteTag(
  name: string,
  color = "#7c3aed"
): Promise<ActionResult<{ id: string; name: string; color: string }>> {
  const parsed = noteTagSchema.safeParse({ name, color });
  if (!parsed.success) {
    return { success: false, error: "Invalid tag name." };
  }
  return {
    success: true,
    data: { id: crypto.randomUUID(), name: parsed.data.name, color: parsed.data.color },
  };
}
