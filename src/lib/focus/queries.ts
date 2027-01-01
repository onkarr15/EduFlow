import { getAuthenticatedUser } from "@/lib/auth/server";
import { getSafeTimezone } from "@/lib/date";
import { prisma } from "@/lib/prisma";
import type { SessionStatus, SessionType } from "@/types/database";
import type { FocusPageData, FocusSettingsData } from "@/types/focus";

const DEFAULT_SETTINGS: FocusSettingsData = {
  focusDurationMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  sessionsBeforeLongBreak: 4,
  autoStartBreaks: false,
  autoStartFocus: false,
  soundEnabled: false,
};

function toUiSessionStatus(s: string): SessionStatus {
  if (s === "active") return "in_progress";
  if (s === "cancelled") return "abandoned";
  return s as SessionStatus;
}

export async function getFocusPageData(
  initialTaskId: string | null
): Promise<FocusPageData> {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return {
        configured: true,
        authenticated: false,
        error: "Please sign in to save focus sessions.",
        timezone: "UTC",
        settings: DEFAULT_SETTINGS,
        tasks: [],
        subjects: [],
        history: [],
        initialTaskId,
      };
    }

    const [prefs, subjects, tasks, sessions] = await Promise.all([
      prisma.userPreferences.findUnique({ where: { userId: user.id } }),
      prisma.subject.findMany({
        where: { userId: user.id },
        orderBy: { subjectName: "asc" },
      }),
      prisma.task.findMany({
        where: { userId: user.id, status: { in: ["pending", "in_progress"] } },
        include: { subject: true },
        orderBy: { dueDate: "asc" },
        take: 100,
      }),
      prisma.focusSession.findMany({
        where: { userId: user.id },
        include: { task: { include: { subject: true } } },
        orderBy: { createdAt: "desc" },
        take: 30,
      }),
    ]);

    return {
      configured: true,
      authenticated: true,
      error: null,
      timezone: getSafeTimezone(user.timezone),
      settings: prefs
        ? {
            ...DEFAULT_SETTINGS,
            focusDurationMinutes: prefs.focusDurationMinutes,
            shortBreakMinutes: prefs.shortBreakMinutes,
            longBreakMinutes: prefs.longBreakMinutes,
          }
        : DEFAULT_SETTINGS,
      subjects: subjects.map((s) => ({
        id: s.id,
        name: s.subjectName,
        color: s.subjectColor,
      })),
      tasks: tasks.map((t) => ({
        id: t.id,
        title: t.title,
        subjectId: t.subjectId,
        subjectName: t.subject?.subjectName ?? null,
        subjectColor: t.subject?.subjectColor ?? null,
        estimatedMinutes: t.estimatedDuration,
      })),
      history: sessions.map((s) => ({
        id: s.id,
        sessionType: s.sessionType as SessionType,
        status: toUiSessionStatus(s.status),
        plannedMinutes: s.targetDuration,
        durationMinutes: Math.round(s.actualDuration / 60),
        taskTitle: s.task?.title ?? null,
        subjectName: s.task?.subject?.subjectName ?? null,
        subjectColor: s.task?.subject?.subjectColor ?? null,
        startedAt: s.startedAt.toISOString(),
        endedAt: s.endedAt ? s.endedAt.toISOString() : null,
        createdAt: s.createdAt.toISOString(),
      })),
      initialTaskId,
    };
  } catch (error) {
    console.error("Failed to load PostgreSQL focus data:", error);
    return {
      configured: true,
      authenticated: false,
      error: "Unable to load Focus Mode from PostgreSQL.",
      timezone: "UTC",
      settings: DEFAULT_SETTINGS,
      tasks: [],
      subjects: [],
      history: [],
      initialTaskId,
    };
  }
}
