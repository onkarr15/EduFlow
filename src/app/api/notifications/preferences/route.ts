import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";

const updateSchema = z.object({
  session_reminders: z.boolean().optional(),
  deadline_alerts: z.boolean().optional(),
  email_notifications: z.boolean().optional(),
});

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const prefs = await prisma.userPreferences.findUnique({
    where: { userId: user.id },
  });

  return NextResponse.json({ preferences: prefs });
}

export async function PATCH(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid preferences" }, { status: 400 });
  }

  await prisma.userPreferences.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      sessionReminders: parsed.data.session_reminders ?? true,
      deadlineAlerts: parsed.data.deadline_alerts ?? true,
      emailNotifications: parsed.data.email_notifications ?? false,
    },
    update: {
      ...(parsed.data.session_reminders !== undefined
        ? { sessionReminders: parsed.data.session_reminders }
        : {}),
      ...(parsed.data.deadline_alerts !== undefined
        ? { deadlineAlerts: parsed.data.deadline_alerts }
        : {}),
      ...(parsed.data.email_notifications !== undefined
        ? { emailNotifications: parsed.data.email_notifications }
        : {}),
    },
  });

  return NextResponse.json({ success: true });
}
