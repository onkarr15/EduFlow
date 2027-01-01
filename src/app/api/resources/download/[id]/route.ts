import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import { readLocalUpload } from "@/lib/storage/local";

const uuidSchema = z.string().uuid();

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid resource id." }, { status: 400 });
  }

  const resource = await prisma.resource.findFirst({
    where: { id, userId: user.id },
    select: { title: true, filePath: true },
  });

  if (!resource || !resource.filePath) {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }

  try {
    const buffer = await readLocalUpload(resource.filePath);
    const rawName = resource.filePath.split("/").pop() || "download";
    const safeFilename = rawName.replace(/["\r\n\\]/g, "_");
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/octet-stream",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
        "Content-Disposition": `attachment; filename="${safeFilename}"`,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "File missing on disk." },
      { status: 404 }
    );
  }
}
