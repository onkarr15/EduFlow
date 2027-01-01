import { computeStreaksFromDailyMinutes } from "@/lib/analytics/calculations";
import { getAuthenticatedUser } from "@/lib/auth/server";
import {
  formatDateKeyInTimezone,
  formatDisplayDate,
  getGreetingForTimezone,
  getLastNDatesInTimezone,
  getSafeTimezone,
} from "@/lib/date";
import { prisma } from "@/lib/prisma";
import type {
  DashboardData,
  DashboardGoalItem,
  DashboardTaskItem,
  RecentActivityItem,
  StreakPreviewDay,
  SubjectDistributionPoint,
  WeeklyBarPoint,
} from "@/types/dashboard";
import type { TaskStatus } from "@/types/database";

const MOTIVATION_POOL = [
  "Consistency beats intensity. One focused block today builds unstoppable momentum.",
  "Small deliberate steps compound into remarkable academic results.",
  "Protect your focus window — clarity grows when distractions fade.",
  "Every completed task moves your long-term goals closer to reality.",
  "Progress over perfection. Show up for your plan today.",
];

function getDailyMotivation(dateKey: string): string {
  const hash = dateKey.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return MOTIVATION_POOL[hash % MOTIVATION_POOL.length];
}

function getHeatmapLevel(minutes: number): 0 | 1 | 2 | 3 | 4 {
  if (minutes <= 0) return 0;
  if (minutes < 30) return 1;
  if (minutes < 60) return 2;
  if (minutes < 120) return 3;
  return 4;
}

function toUiTaskStatus(dbStatus: string): TaskStatus {
  if (dbStatus === "pending") return "todo";
  return dbStatus as TaskStatus;
}

function isStudyType(t: string): boolean {
  return t !== "short_break" && t !== "long_break";
}

function emptyDashboard(overrides: Partial<DashboardData> = {}): DashboardData {
  const tz = "UTC";
  const now = new Date();
  const todayKey = formatDateKeyInTimezone(now, tz);
  const weekDays = getLastNDatesInTimezone(7, tz, now);

  return {
    configured: true,
    authenticated: false,
    error: null,
    profile: null,
    greeting: getGreetingForTimezone(tz, now),
    displayDate: formatDisplayDate(tz, now),
    motivation: getDailyMotivation(todayKey),
    metrics: {
      todayMinutes: 0,
      weeklyMinutes: 0,
      currentStreakDays: 0,
      longestStreakDays: 0,
      tasksCompleted: 0,
      pendingTasks: 0,
      activeGoals: 0,
    },
    todayTasks: [],
    activeGoals: [],
    subjects: [],
    weeklySeries: weekDays.map((d) => ({
      dateKey: d.dateKey,
      day: d.shortLabel,
      hours: 0,
      minutes: 0,
    })),
    subjectDistribution: [],
    streakPreview: getLastNDatesInTimezone(14, tz, now).map((d) => ({
      dateKey: d.dateKey,
      label: d.shortLabel,
      minutes: 0,
      level: 0,
    })),
    recentActivity: [],
    ...overrides,
  };
}

export async function getDashboardData(): Promise<DashboardData> {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return emptyDashboard({
        authenticated: false,
        error: "Please sign in to view your personal dashboard.",
      });
    }

    const [profileRow, prefsRow, subjects, goals, tasks, sessions] =
      await Promise.all([
        prisma.userProfile.findUnique({ where: { userId: user.id } }),
        prisma.userPreferences.findUnique({ where: { userId: user.id } }),
        prisma.subject.findMany({
          where: { userId: user.id },
          orderBy: { subjectName: "asc" },
        }),
        prisma.goal.findMany({
          where: { userId: user.id, status: { not: "archived" } },
          orderBy: { createdAt: "desc" },
          take: 50,
        }),
        prisma.task.findMany({
          where: { userId: user.id },
          include: { subject: true },
          orderBy: { dueDate: "asc" },
          take: 120,
        }),
        prisma.focusSession.findMany({
          where: { userId: user.id, status: "completed" },
          include: { task: { include: { subject: true } } },
          orderBy: { startedAt: "desc" },
          take: 250,
        }),
      ]);

    const timezone = getSafeTimezone(profileRow?.timezone);
    const minStreakMinutes = prefsRow?.minStreakMinutes ?? 15;
    const now = new Date();
    const todayKey = formatDateKeyInTimezone(now, timezone);
    const last14Days = getLastNDatesInTimezone(14, timezone, now);
    const last7Days = last14Days.slice(-7);
    const start7Key = last7Days[0].dateKey;

    const minutesByDate = new Map<string, number>();
    const subjectMinutes = new Map<
      string,
      { name: string; color: string; minutes: number }
    >();

    for (const s of sessions) {
      if (!isStudyType(s.sessionType) || s.actualDuration <= 0) continue;
      const mins = s.actualDuration / 60;
      const key = formatDateKeyInTimezone(s.endedAt ?? s.startedAt, timezone);
      minutesByDate.set(key, (minutesByDate.get(key) ?? 0) + mins);

      if (key >= start7Key) {
        const subj = s.task?.subject;
        const bucketKey = subj?.id ?? "general";
        const cur = subjectMinutes.get(bucketKey) ?? {
          name: subj?.subjectName ?? "General",
          color: subj?.subjectColor ?? "#78866b",
          minutes: 0,
        };
        cur.minutes += mins;
        subjectMinutes.set(bucketKey, cur);
      }
    }

    const todayMinutes = minutesByDate.get(todayKey) ?? 0;
    const weeklyMinutes = last7Days.reduce(
      (sum, d) => sum + (minutesByDate.get(d.dateKey) ?? 0),
      0
    );

    const { currentStreak, longestStreak } = computeStreaksFromDailyMinutes(
      minutesByDate,
      todayKey,
      minStreakMinutes
    );

    const weeklySeries: WeeklyBarPoint[] = last7Days.map((d) => {
      const mins = minutesByDate.get(d.dateKey) ?? 0;
      return {
        dateKey: d.dateKey,
        day: d.shortLabel,
        minutes: Math.round(mins),
        hours: Number((mins / 60).toFixed(2)),
      };
    });

    const streakPreview: StreakPreviewDay[] = last14Days.map((d) => {
      const mins = Math.round(minutesByDate.get(d.dateKey) ?? 0);
      return {
        dateKey: d.dateKey,
        label: d.shortLabel,
        minutes: mins,
        level: getHeatmapLevel(mins),
      };
    });

    const subjectDistribution: SubjectDistributionPoint[] = Array.from(
      subjectMinutes.values()
    )
      .filter((i) => i.minutes > 0)
      .sort((a, b) => b.minutes - a.minutes)
      .slice(0, 6)
      .map((i) => ({
        name: i.name,
        minutes: Math.round(i.minutes),
        hours: Number((i.minutes / 60).toFixed(1)),
        color: i.color,
      }));

    const tasksCompleted = tasks.filter((t) => t.status === "completed").length;
    const pendingTasks = tasks.filter(
      (t) => t.status === "pending" || t.status === "in_progress"
    ).length;

    const todayTasks: DashboardTaskItem[] = tasks
      .filter((t) => {
        if (t.status === "cancelled" || !t.dueDate) return false;
        return formatDateKeyInTimezone(t.dueDate, timezone) === todayKey;
      })
      .slice(0, 8)
      .map((t) => ({
        id: t.id,
        title: t.title,
        subjectName: t.subject?.subjectName ?? null,
        subjectColor: t.subject?.subjectColor ?? null,
        goalId: t.goalId,
        estimatedMinutes: t.estimatedDuration,
        priority: t.priority,
        status: toUiTaskStatus(t.status),
        dueAt: t.dueDate ? t.dueDate.toISOString() : null,
      }));

    const activeGoalRows = goals.filter((g) => g.status === "active");
    const activeGoals: DashboardGoalItem[] = activeGoalRows
      .slice(0, 6)
      .map((g) => {
        const linked = tasks.filter(
          (t) => t.goalId === g.id && t.status !== "cancelled"
        );
        const done = linked.filter((t) => t.status === "completed").length;
        const pct = linked.length > 0 ? Math.round((done / linked.length) * 100) : 0;

        return {
          id: g.id,
          title: g.title,
          status: g.status,
          priority: g.priority === "urgent" ? "high" : g.priority,
          targetDate: g.targetDate ? g.targetDate.toISOString().slice(0, 10) : null,
          targetMinutes: 0,
          completedMinutes: 0,
          totalTasks: linked.length,
          completedTasks: done,
          completionPct: pct,
        };
      });

    const recentActivity: RecentActivityItem[] = [];
    for (const t of tasks
      .filter((i) => i.status === "completed" && i.completedAt)
      .slice(0, 5)) {
      recentActivity.push({
        id: `task-${t.id}`,
        type: "task_completed",
        title: t.title,
        subtitle: "Completed task",
        timestamp: t.completedAt!.toISOString(),
      });
    }
    for (const s of sessions.filter((i) => isStudyType(i.sessionType)).slice(0, 5)) {
      recentActivity.push({
        id: `session-${s.id}`,
        type: "session_completed",
        title: `${Math.round(s.actualDuration / 60)}m focus session`,
        subtitle: s.task?.subject?.subjectName ?? "General study",
        timestamp: (s.endedAt ?? s.startedAt).toISOString(),
      });
    }
    for (const g of goals.slice(0, 4)) {
      recentActivity.push({
        id: `goal-${g.id}`,
        type: "goal_created",
        title: g.title,
        subtitle: "Goal created",
        timestamp: g.createdAt.toISOString(),
      });
    }
    if (currentStreak >= 3) {
      recentActivity.push({
        id: `ach-${currentStreak}`,
        type: "achievement",
        title: `${currentStreak}-day study streak`,
        subtitle: "Consistency milestone",
        timestamp: now.toISOString(),
      });
    }
    recentActivity.sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    return {
      configured: true,
      authenticated: true,
      error: null,
      profile: {
        id: user.id,
        fullName: profileRow?.fullName || user.fullName,
        email: user.email,
        avatarUrl: profileRow?.avatarUrl ?? null,
        timezone,
      },
      greeting: getGreetingForTimezone(timezone, now),
      displayDate: formatDisplayDate(timezone, now),
      motivation: getDailyMotivation(todayKey),
      metrics: {
        todayMinutes,
        weeklyMinutes,
        currentStreakDays: currentStreak,
        longestStreakDays: longestStreak,
        tasksCompleted,
        pendingTasks,
        activeGoals: activeGoalRows.length,
      },
      todayTasks,
      activeGoals,
      subjects: subjects.map((s) => ({
        id: s.id,
        name: s.subjectName,
        color: s.subjectColor,
      })),
      weeklySeries,
      subjectDistribution,
      streakPreview,
      recentActivity: recentActivity.slice(0, 8),
    };
  } catch (error) {
    console.error("Failed to load PostgreSQL dashboard data:", error);
    return emptyDashboard({
      error: "Unable to load dashboard data from PostgreSQL.",
    });
  }
}
