import { getAuthenticatedUser } from "@/lib/auth/server";
import { formatDateKeyInTimezone, getSafeTimezone } from "@/lib/date";
import { calculateGoalProgress } from "@/lib/planner/progress";
import { prisma } from "@/lib/prisma";
import type { TaskStatus } from "@/types/database";
import type { PlannerData, PlannerGoal, PlannerTask } from "@/types/planner";

function toUiStatus(dbStatus: string): TaskStatus {
  return (dbStatus === "pending" ? "todo" : dbStatus) as TaskStatus;
}

export async function getPlannerData(): Promise<PlannerData> {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return {
        configured: true,
        authenticated: false,
        error: "Please sign in to access your Smart Planner.",
        timezone: "UTC",
        subjects: [],
        goals: [],
        tasks: [],
      };
    }

    const [subjects, goalRows, taskRows] = await Promise.all([
      prisma.subject.findMany({
        where: { userId: user.id },
        orderBy: { subjectName: "asc" },
      }),
      prisma.goal.findMany({
        where: { userId: user.id },
        include: { subject: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.task.findMany({
        where: { userId: user.id },
        include: { subject: true, goal: true },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    const timezone = getSafeTimezone(user.timezone);
    const todayKey = formatDateKeyInTimezone(new Date(), timezone);

    const goals: PlannerGoal[] = goalRows.map((g) => {
      const associated = taskRows
        .filter((t) => t.goalId === g.id)
        .map((t) => ({ status: toUiStatus(t.status) }));
      const progress = calculateGoalProgress({
        status: g.status,
        tasks: associated,
        targetMinutes: 0,
        completedMinutes: 0,
      });

      return {
        id: g.id,
        title: g.title,
        description: g.description,
        subjectId: g.subjectId,
        subjectName: g.subject?.subjectName ?? null,
        subjectColor: g.subject?.subjectColor ?? null,
        startDate: g.startDate ? g.startDate.toISOString().slice(0, 10) : null,
        targetDate: g.targetDate ? g.targetDate.toISOString().slice(0, 10) : null,
        priority: g.priority === "urgent" ? "high" : g.priority,
        status: g.status,
        targetMinutes: 0,
        completedMinutes: 0,
        totalTasks: progress.totalTasks,
        completedTasks: progress.completedTasks,
        progressPct: progress.progressPct,
        createdAt: g.createdAt.toISOString(),
      };
    });

    const tasks: PlannerTask[] = taskRows.map((t) => {
      const status = toUiStatus(t.status);
      const isOverdue =
        Boolean(t.dueDate) &&
        status !== "completed" &&
        status !== "cancelled" &&
        formatDateKeyInTimezone(t.dueDate!, timezone) < todayKey;

      return {
        id: t.id,
        title: t.title,
        description: t.description,
        goalId: t.goalId,
        goalTitle: t.goal?.title ?? null,
        subjectId: t.subjectId,
        subjectName: t.subject?.subjectName ?? null,
        subjectColor: t.subject?.subjectColor ?? null,
        estimatedMinutes: t.estimatedDuration,
        actualMinutes: t.actualDuration,
        dueAt: t.dueDate ? t.dueDate.toISOString() : null,
        priority: t.priority,
        status,
        createdAt: t.createdAt.toISOString(),
        isOverdue,
      };
    });

    return {
      configured: true,
      authenticated: true,
      error: null,
      timezone,
      subjects: subjects.map((s) => ({
        id: s.id,
        name: s.subjectName,
        color: s.subjectColor,
      })),
      goals,
      tasks,
    };
  } catch (error) {
    console.error("Failed to load PostgreSQL planner data:", error);
    return {
      configured: true,
      authenticated: false,
      error: "Unable to load planner data from PostgreSQL.",
      timezone: "UTC",
      subjects: [],
      goals: [],
      tasks: [],
    };
  }
}
