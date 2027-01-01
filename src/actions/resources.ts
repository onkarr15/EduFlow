"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/lib/auth/server";
import { getErrorMessage, type ActionResult } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import {
  createResourceSchema,
  resourceFolderSchema,
} from "@/lib/validations/notes-resources";

export async function createResourceFolder(
  name: string
): Promise<ActionResult<{ id: string; name: string }>> {
  try {
    const user = await requireAuthenticatedUser();
    const parsed = resourceFolderSchema.safeParse({ name });
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Invalid folder name.",
      };
    }

    const created = await prisma.resourceFolder.create({
      data: { userId: user.id, name: parsed.data.name },
      select: { id: true, name: true },
    });

    revalidatePath("/resources");
    return { success: true, data: created };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function createResource(input: {
  title: string;
  description?: string;
  resourceType: "link" | "pdf" | "document" | "image" | "video" | "other";
  subjectId?: string | null;
  folderId?: string | null;
  url?: string;
  storagePath?: string;
  fileSizeBytes?: number | null;
  mimeType?: string | null;
  tags?: string[];
}): Promise<ActionResult> {
  try {
    const user = await requireAuthenticatedUser();
    const parsed = createResourceSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Invalid resource details.",
      };
    }

    const dbType =
      parsed.data.resourceType === "video" ? "youtube" : parsed.data.resourceType;

    await prisma.resource.create({
      data: {
        userId: user.id,
        title: parsed.data.title,
        description: parsed.data.description || null,
        resourceType: dbType,
        subjectId: parsed.data.subjectId || null,
        folderId: parsed.data.folderId || null,
        resourceUrl: parsed.data.url || null,
        filePath: parsed.data.storagePath || null,
        tags: parsed.data.tags ?? [],
      },
    });

    revalidatePath("/resources");
    return { success: true, message: "Resource added to your library." };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function toggleBookmarkResource(
  resourceId: string,
  isBookmarked: boolean
): Promise<ActionResult> {
  try {
    const user = await requireAuthenticatedUser();
    await prisma.resource.updateMany({
      where: { id: resourceId, userId: user.id },
      data: { isBookmarked },
    });
    revalidatePath("/resources");
    return { success: true };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function deleteResource(resourceId: string): Promise<ActionResult> {
  try {
    const user = await requireAuthenticatedUser();
    await prisma.resource.deleteMany({
      where: { id: resourceId, userId: user.id },
    });
    revalidatePath("/resources");
    return { success: true, message: "Resource deleted." };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function getSignedResourceUrl(
  resourceId: string
): Promise<ActionResult<{ signedUrl: string }>> {
  const user = await requireAuthenticatedUser();
  const row = await prisma.resource.findFirst({
    where: { id: resourceId, userId: user.id },
    select: { resourceUrl: true, filePath: true },
  });

  if (row?.resourceUrl) {
    return { success: true, data: { signedUrl: row.resourceUrl } };
  }
  return {
    success: false,
    error: "Local file download requires configured object storage.",
  };
}
