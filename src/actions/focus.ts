"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/lib/auth/server";
import { getErrorMessage, type ActionResult } from "@/lib/errors";
import { isBreakSession } from "@/lib/focus/timer";
import { prisma } from "@/lib/prisma";
import {
  finishSessionSchema,
  focusSettingsSchema,
  startSessionSchema,
} from "@/lib/validations/focus";

function revalidateFocusViews() {
  revalidatePath("/focus");
  revalidatePath("/dashboard");
  revalidatePath("/planner");
  revalidatePath("/analytics");
}

function toDbSessionType(t: string) {
  if (t === "deep_work") return "task_focus" as const;
  return t as
    | "pomodoro"
    | "custom"
    | "task_focus"
    | "free_focus"
    | "short_break"
    | "long_break";
}

export async function startFocusSession(input: {
  sessionType: "pomodoro" | "deep_work" | "custom" | "short_break" | "long_break";
  plannedMinutes: number;
  taskId?: string | null;
  subjectId?: string | null;
  startedAtIso: string;
}): Promise<ActionResult<{ sessionId: string }>> {
  try {
    const user = await requireAuthenticatedUser();
    const parsed = startSessionSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: "Invalid session configuration." };
    }

    const existing = await prisma.focusSession.findFirst({
      where: { userId: user.id, status: "active" },
      select: { id: true },
    });

    if (existing) {
      return {
        success: false,
        error:
          "You already have an active focus session. End it before starting a new one.",
      };
    }

    let verifiedTaskId: string | null = null;
    if (parsed.data.taskId) {
      const ownedTask = await prisma.task.findFirst({
        where: { id: parsed.data.taskId, userId: user.id },
        select: { id: true },
      });
      if (!ownedTask) {
        return { success: false, error: "Linked task not found." };
      }
      verifiedTaskId = ownedTask.id;
    }

    const created = await prisma.focusSession.create({
      data: {
        userId: user.id,
        taskId: verifiedTaskId,
        sessionType: toDbSessionType(parsed.data.sessionType),
        targetDuration: Math.round(parsed.data.plannedMinutes),
        startedAt: new Date(parsed.data.startedAtIso),
        status: "active",
      },
      select: { id: true },
    });

    return { success: true, data: { sessionId: created.id } };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function finishFocusSession(input: {
  sessionId?: string | null;
  sessionType: "pomodoro" | "deep_work" | "custom" | "short_break" | "long_break";
  plannedMinutes: number;
  actualMinutes: number;
  taskId?: string | null;
  subjectId?: string | null;
  startedAtIso: string;
  endedAtIso: string;
  status: "completed" | "abandoned";
}): Promise<ActionResult<{ savedMinutes: number }>> {
  try {
    const user = await requireAuthenticatedUser();
    const parsed = finishSessionSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: "Invalid session completion data." };
    }

    const isBreak = isBreakSession(parsed.data.sessionType);
    const now = new Date();
    const dbStatus =
      parsed.data.status === "completed" ? "completed" : "cancelled";

    let verifiedTaskId: string | null = null;
    if (parsed.data.taskId) {
      const ownedTask = await prisma.task.findFirst({
        where: { id: parsed.data.taskId, userId: user.id },
        select: { id: true },
      });
      verifiedTaskId = ownedTask?.id ?? null;
    }

    let safeMinutes = Math.max(
      0,
      Math.min(
        Number(parsed.data.actualMinutes.toFixed(2)),
        parsed.data.plannedMinutes
      )
    );

    if (parsed.data.sessionId) {
      const existing = await prisma.focusSession.findFirst({
        where: { id: parsed.data.sessionId, userId: user.id },
        select: { id: true, startedAt: true, targetDuration: true, status: true },
      });
      if (!existing) {
        return { success: false, error: "Focus session not found." };
      }
      if (existing.status === "completed" || existing.status === "cancelled") {
        return { success: false, error: "Focus session is already closed." };
      }
      // Server-side anti-tampering: cap duration to real clock elapsed time + target
      const serverElapsedMinutes = Math.max(
        0,
        (now.getTime() - existing.startedAt.getTime()) / 60_000
      );
      safeMinutes = Math.min(safeMinutes, serverElapsedMinutes, existing.targetDuration);
      const actualSeconds = Math.round(safeMinutes * 60);

      await prisma.focusSession.updateMany({
        where: { id: existing.id, userId: user.id },
        data: {
          status: dbStatus,
          actualDuration: isBreak ? 0 : actualSeconds,
          endedAt: now,
        },
      });
    } else {
      const startedAtDate = new Date(parsed.data.startedAtIso);
      const serverElapsedMinutes = Math.max(
        0,
        (now.getTime() - startedAtDate.getTime()) / 60_000
      );
      safeMinutes = Math.min(safeMinutes, serverElapsedMinutes);
      const actualSeconds = Math.round(safeMinutes * 60);

      await prisma.focusSession.create({
        data: {
          userId: user.id,
          taskId: verifiedTaskId,
          sessionType: toDbSessionType(parsed.data.sessionType),
          targetDuration: Math.round(parsed.data.plannedMinutes),
          actualDuration: isBreak ? 0 : actualSeconds,
          startedAt: startedAtDate,
          endedAt: now,
          status: dbStatus,
        },
      });
    }

    if (!isBreak && safeMinutes >= 1 && verifiedTaskId) {
      await prisma.task.updateMany({
        where: { id: verifiedTaskId, userId: user.id },
        data: {
          actualDuration: { increment: Math.round(safeMinutes) },
        },
      });
    }

    revalidateFocusViews();
    return {
      success: true,
      data: { savedMinutes: isBreak ? 0 : safeMinutes },
    };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function saveFocusSettings(input: {
  focusDurationMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  sessionsBeforeLongBreak: number;
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
  soundEnabled: boolean;
}): Promise<ActionResult> {
  try {
    const user = await requireAuthenticatedUser();
    const parsed = focusSettingsSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: "Invalid focus timer settings." };
    }

    await prisma.userPreferences.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        focusDurationMinutes: Math.round(parsed.data.focusDurationMinutes),
        shortBreakMinutes: Math.round(parsed.data.shortBreakMinutes),
        longBreakMinutes: Math.round(parsed.data.longBreakMinutes),
      },
      update: {
        focusDurationMinutes: Math.round(parsed.data.focusDurationMinutes),
        shortBreakMinutes: Math.round(parsed.data.shortBreakMinutes),
        longBreakMinutes: Math.round(parsed.data.longBreakMinutes),
      },
    });

    revalidatePath("/focus");
    return { success: true, message: "Focus preferences saved to PostgreSQL." };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}
