import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { saveLocalUpload } from "@/lib/storage/local";
import {
  ALLOWED_RESOURCE_MIME_TYPES,
  MAX_RESOURCE_FILE_BYTES,
} from "@/lib/validations/notes-resources";

const uuidSchema = z.string().uuid();

function matchesMagicBytes(mime: string, buf: Buffer): boolean {
  if (buf.length === 0) return false;
  switch (mime) {
    case "application/pdf":
      return buf.subarray(0, 5).toString("ascii") === "%PDF-";
    case "image/png":
      return (
        buf.length >= 8 &&
        buf[0] === 0x89 &&
        buf[1] === 0x50 &&
        buf[2] === 0x4e &&
        buf[3] === 0x47
      );
    case "image/jpeg":
      return (
        buf.length >= 3 &&
        buf[0] === 0xff &&
        buf[1] === 0xd8 &&
        buf[2] === 0xff
      );
    case "image/webp":
      return (
        buf.length >= 12 &&
        buf.subarray(0, 4).toString("ascii") === "RIFF" &&
        buf.subarray(8, 12).toString("ascii") === "WEBP"
      );
    case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    case "application/vnd.openxmlformats-officedocument.presentationml.presentation":
    case "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
      // OOXML documents are ZIP archives ("PK\x03\x04")
      return (
        buf.length >= 4 &&
        buf[0] === 0x50 &&
        buf[1] === 0x4b &&
        buf[2] === 0x03 &&
        buf[3] === 0x04
      );
    case "application/msword":
    case "application/vnd.ms-powerpoint":
    case "application/vnd.ms-excel":
      // Legacy OLE Compound File Binary header
      return (
        buf.length >= 4 &&
        buf[0] === 0xd0 &&
        buf[1] === 0xcf &&
        buf[2] === 0x11 &&
        buf[3] === 0xe0
      );
    case "text/plain":
    case "text/markdown":
      // Reject binary null bytes inside text uploads
      return !buf.subarray(0, 1024).includes(0x00);
    default:
      return false;
  }
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limit = checkRateLimit(`upload:${user.id}`, 20, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many uploads. Retry in ${limit.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const title = String(formData.get("title") || "").trim().slice(0, 160);
  const description = String(formData.get("description") || "")
    .trim()
    .slice(0, 1000);
  const subjectIdRaw = String(formData.get("subjectId") || "").trim();
  const folderIdRaw = String(formData.get("folderId") || "").trim();

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }
  if (!title) {
    return NextResponse.json({ error: "Title is required." }, { status: 400 });
  }
  if (file.size <= 0) {
    return NextResponse.json({ error: "File is empty." }, { status: 400 });
  }
  if (file.size > MAX_RESOURCE_FILE_BYTES) {
    return NextResponse.json(
      { error: "File exceeds 15 MB limit." },
      { status: 400 }
    );
  }
  if (
    !ALLOWED_RESOURCE_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_RESOURCE_MIME_TYPES)[number]
    )
  ) {
    return NextResponse.json(
      { error: "Unsupported file type." },
      { status: 400 }
    );
  }

  // Verify ownership of optional linked subject and folder (prevents IDOR)
  let subjectId: string | null = null;
  if (subjectIdRaw) {
    if (!uuidSchema.safeParse(subjectIdRaw).success) {
      return NextResponse.json({ error: "Invalid subject." }, { status: 400 });
    }
    const ownedSubject = await prisma.subject.findFirst({
      where: { id: subjectIdRaw, userId: user.id },
      select: { id: true },
    });
    if (!ownedSubject) {
      return NextResponse.json({ error: "Subject not found." }, { status: 404 });
    }
    subjectId = ownedSubject.id;
  }

  let folderId: string | null = null;
  if (folderIdRaw) {
    if (!uuidSchema.safeParse(folderIdRaw).success) {
      return NextResponse.json({ error: "Invalid folder." }, { status: 400 });
    }
    const ownedFolder = await prisma.resourceFolder.findFirst({
      where: { id: folderIdRaw, userId: user.id },
      select: { id: true },
    });
    if (!ownedFolder) {
      return NextResponse.json({ error: "Folder not found." }, { status: 404 });
    }
    folderId = ownedFolder.id;
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  if (!matchesMagicBytes(file.type, bytes)) {
    return NextResponse.json(
      { error: "File contents do not match the declared file type." },
      { status: 400 }
    );
  }

  const storageKey = await saveLocalUpload(user.id, file.name, bytes);

  const resourceType =
    file.type === "application/pdf"
      ? "pdf"
      : file.type.startsWith("image/")
        ? "image"
        : "document";

  const resource = await prisma.resource.create({
    data: {
      userId: user.id,
      title,
      description: description || null,
      resourceType,
      subjectId,
      folderId,
      filePath: storageKey,
    },
    select: { id: true, title: true },
  });

  return NextResponse.json({ success: true, resource }, { status: 201 });
}
