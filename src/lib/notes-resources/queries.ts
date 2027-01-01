import { getAuthenticatedUser } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import type { Json, ResourceType } from "@/types/database";
import type { NotesPageData, ResourcesPageData } from "@/types/notes-resources";

export async function getNotesPageData(): Promise<NotesPageData> {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return {
        configured: true,
        authenticated: false,
        error: "Please sign in to access your private notes.",
        subjects: [],
        goals: [],
        tags: [],
        notes: [],
      };
    }

    const [subjects, goals, notes] = await Promise.all([
      prisma.subject.findMany({
        where: { userId: user.id },
        orderBy: { subjectName: "asc" },
      }),
      prisma.goal.findMany({
        where: { userId: user.id, status: { not: "archived" } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.note.findMany({
        where: { userId: user.id },
        include: { subject: true, goal: true },
        orderBy: [{ isPinned: "desc" }, { updatedAt: "desc" }],
      }),
    ]);

    return {
      configured: true,
      authenticated: true,
      error: null,
      subjects: subjects.map((s) => ({
        id: s.id,
        name: s.subjectName,
        color: s.subjectColor,
      })),
      goals: goals.map((g) => ({ id: g.id, title: g.title })),
      tags: [],
      notes: notes.map((n) => ({
        id: n.id,
        title: n.title,
        content: n.content,
        contentJson: (n.contentJson ?? null) as Json | null,
        subjectId: n.subjectId,
        subjectName: n.subject?.subjectName ?? null,
        subjectColor: n.subject?.subjectColor ?? null,
        goalId: n.goalId,
        goalTitle: n.goal?.title ?? null,
        tagIds: [],
        isPinned: n.isPinned,
        createdAt: n.createdAt.toISOString(),
        updatedAt: n.updatedAt.toISOString(),
      })),
    };
  } catch (error) {
    console.error("Failed to load PostgreSQL notes:", error);
    return {
      configured: true,
      authenticated: false,
      error: "Unable to load notes from PostgreSQL.",
      subjects: [],
      goals: [],
      tags: [],
      notes: [],
    };
  }
}

export async function getResourcesPageData(): Promise<ResourcesPageData> {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return {
        configured: true,
        authenticated: false,
        userId: null,
        error: "Please sign in to access your resource library.",
        subjects: [],
        folders: [],
        resources: [],
      };
    }

    const [subjects, folders, resources] = await Promise.all([
      prisma.subject.findMany({
        where: { userId: user.id },
        orderBy: { subjectName: "asc" },
      }),
      prisma.resourceFolder.findMany({
        where: { userId: user.id },
        orderBy: { name: "asc" },
      }),
      prisma.resource.findMany({
        where: { userId: user.id },
        include: { subject: true, folder: true },
        orderBy: [{ isBookmarked: "desc" }, { createdAt: "desc" }],
      }),
    ]);

    return {
      configured: true,
      authenticated: true,
      userId: user.id,
      error: null,
      subjects: subjects.map((s) => ({
        id: s.id,
        name: s.subjectName,
        color: s.subjectColor,
      })),
      folders: folders.map((f) => ({ id: f.id, name: f.name, parentId: null })),
      resources: resources.map((r) => ({
        id: r.id,
        title: r.title,
        description: r.description,
        resourceType: (r.resourceType === "youtube"
          ? "video"
          : r.resourceType) as ResourceType,
        subjectId: r.subjectId,
        subjectName: r.subject?.subjectName ?? null,
        subjectColor: r.subject?.subjectColor ?? null,
        folderId: r.folderId,
        folderName: r.folder?.name ?? null,
        url: r.resourceUrl,
        storagePath: r.filePath,
        fileSizeBytes: null,
        mimeType: null,
        tags: r.tags,
        isBookmarked: r.isBookmarked,
        createdAt: r.createdAt.toISOString(),
      })),
    };
  } catch (error) {
    console.error("Failed to load PostgreSQL resources:", error);
    return {
      configured: true,
      authenticated: false,
      userId: null,
      error: "Unable to load resources from PostgreSQL.",
      subjects: [],
      folders: [],
      resources: [],
    };
  }
}
