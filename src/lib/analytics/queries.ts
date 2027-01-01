import {
  computeStreaksFromDailyMinutes,
  enumerateDateKeys,
  formatShortDateLabel,
  getHeatmapIntensity,
  getWeekdayName,
} from "@/lib/analytics/calculations";
import { getAuthenticatedUser } from "@/lib/auth/server";
import { formatDateKeyInTimezone, getSafeTimezone } from "@/lib/date";
import { calculateGoalProgress } from "@/lib/planner/progress";
import { prisma } from "@/lib/prisma";
import type {
  AnalyticsData,
  AnalyticsRange,
  DailyChartPoint,
  GoalCompletionPoint,
  HeatmapDay,
  MonthlyTrendPoint,
  ProductivityInsight,
  SubjectAnalyticsRow,
  WeeklyTrendPoint,
} from "@/types/analytics";
import type { TaskStatus } from "@/types/database";

function parseDateParam(value?: string | null): string | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  return value;
}

function isStudyType(sessionType: string): boolean {
  return sessionType !== "short_break" && sessionType !== "long_break";
}

function emptyAnalyticsData(
  range: AnalyticsRange,
  fromDate: string,
  toDate: string,
  minStreakMinutes: number,
  overrides: Partial<AnalyticsData> = {}
): AnalyticsData {
  return {
    configured: true,
    authenticated: false,
    error: null,
    timezone: "UTC",
    range,
    fromDate,
    toDate,
    minStreakMinutes,
    overview: {
      totalMinutes: 0,
      todayMinutes: 0,
      weeklyMinutes: 0,
      monthlyMinutes: 0,
      completedTasks: 0,
      currentStreakDays: 0,
      longestStreakDays: 0,
      averageDailyMinutes: 0,
    },
    dailySeries: [],
    weeklySeries: [],
    monthlySeries: [],
    subjectRows: [],
    goalCompletion: [],
    heatmapWeeks: [],
    insights: [],
    ...overrides,
  };
}

export async function getAnalyticsData(params: {
  range?: string | null;
  from?: string | null;
  to?: string | null;
  minStreak?: string | null;
}): Promise<AnalyticsData> {
  const validRange: AnalyticsRange =
    params.range === "7d" ||
    params.range === "30d" ||
    params.range === "90d" ||
    params.range === "custom"
      ? params.range
      : "30d";

  const minStreakMinutes = Math.max(
    1,
    Math.min(240, Number.parseInt(params.minStreak || "15", 10) || 15)
  );

  const now = new Date();
  const defaultTo = formatDateKeyInTimezone(now, "UTC");
  const defaultFrom = formatDateKeyInTimezone(
    new Date(now.getTime() - 29 * 86_400_000),
    "UTC"
  );

  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return emptyAnalyticsData(validRange, defaultFrom, defaultTo, minStreakMinutes, {
        error: "Please sign in to view your study analytics.",
      });
    }

    const [subjects, goals, tasks, sessions] = await Promise.all([
      prisma.subject.findMany({
        where: { userId: user.id },
        orderBy: { subjectName: "asc" },
      }),
      prisma.goal.findMany({
        where: { userId: user.id, status: { not: "archived" } },
        take: 20,
      }),
      prisma.task.findMany({
        where: { userId: user.id },
        take: 1000,
      }),
      prisma.focusSession.findMany({
        where: { userId: user.id, status: "completed" },
        include: { task: { include: { subject: true } } },
        orderBy: { startedAt: "asc" },
        take: 2000,
      }),
    ]);

    const timezone = getSafeTimezone(user.timezone);
    const todayKey = formatDateKeyInTimezone(now, timezone);

    let fromDate = parseDateParam(params.from);
    let toDate = parseDateParam(params.to) || todayKey;

    if (validRange === "7d") {
      toDate = todayKey;
      fromDate = formatDateKeyInTimezone(new Date(now.getTime() - 6 * 86_400_000), timezone);
    } else if (validRange === "30d") {
      toDate = todayKey;
      fromDate = formatDateKeyInTimezone(new Date(now.getTime() - 29 * 86_400_000), timezone);
    } else if (validRange === "90d") {
      toDate = todayKey;
      fromDate = formatDateKeyInTimezone(new Date(now.getTime() - 89 * 86_400_000), timezone);
    } else if (!fromDate || fromDate > toDate) {
      toDate = todayKey;
      fromDate = formatDateKeyInTimezone(new Date(now.getTime() - 29 * 86_400_000), timezone);
    }

    const studySessions = sessions.filter(
      (s) => isStudyType(s.sessionType) && s.actualDuration > 0
    );

    const allTimeMinutesByDate = new Map<string, number>();
    const sessionsByDate = new Map<string, number>();
    let totalAllTimeMinutes = 0;

    for (const s of studySessions) {
      const mins = s.actualDuration / 60;
      const key = formatDateKeyInTimezone(s.endedAt ?? s.startedAt, timezone);
      totalAllTimeMinutes += mins;
      allTimeMinutesByDate.set(key, (allTimeMinutesByDate.get(key) ?? 0) + mins);
      sessionsByDate.set(key, (sessionsByDate.get(key) ?? 0) + 1);
    }

    const completedTasksAll = tasks.filter((t) => t.status === "completed");
    const completedTasksByDate = new Map<string, number>();
    for (const t of completedTasksAll) {
      if (!t.completedAt) continue;
      const key = formatDateKeyInTimezone(t.completedAt, timezone);
      completedTasksByDate.set(key, (completedTasksByDate.get(key) ?? 0) + 1);
    }

    const { currentStreak, longestStreak } = computeStreaksFromDailyMinutes(
      allTimeMinutesByDate,
      todayKey,
      minStreakMinutes
    );

    const todayMinutes = allTimeMinutesByDate.get(todayKey) ?? 0;
    const weekStartKey = formatDateKeyInTimezone(new Date(now.getTime() - 6 * 86_400_000), timezone);
    const prevWeekStartKey = formatDateKeyInTimezone(new Date(now.getTime() - 13 * 86_400_000), timezone);
    const monthStartKey = formatDateKeyInTimezone(new Date(now.getTime() - 29 * 86_400_000), timezone);

    let weeklyMinutes = 0;
    let prevWeeklyMinutes = 0;
    let monthlyMinutes = 0;
    for (const [dateKey, mins] of allTimeMinutesByDate.entries()) {
      if (dateKey >= weekStartKey && dateKey <= todayKey) weeklyMinutes += mins;
      if (dateKey >= prevWeekStartKey && dateKey < weekStartKey) prevWeeklyMinutes += mins;
      if (dateKey >= monthStartKey && dateKey <= todayKey) monthlyMinutes += mins;
    }

    const rangeKeys = enumerateDateKeys(fromDate, toDate);
    const dailySeries: DailyChartPoint[] = rangeKeys.map((dateKey) => {
      const mins = Math.round(allTimeMinutesByDate.get(dateKey) ?? 0);
      return {
        dateKey,
        label: formatShortDateLabel(dateKey),
        minutes: mins,
        hours: Number((mins / 60).toFixed(2)),
        tasksCompleted: completedTasksByDate.get(dateKey) ?? 0,
      };
    });

    const rangeTotalMinutes = dailySeries.reduce((sum, d) => sum + d.minutes, 0);
    const averageDailyMinutes = rangeKeys.length > 0 ? rangeTotalMinutes / rangeKeys.length : 0;

    const weeklySeries: WeeklyTrendPoint[] = [];
    for (let i = 0; i < rangeKeys.length; i += 7) {
      const slice = rangeKeys.slice(i, i + 7);
      const mins = slice.reduce((sum, k) => sum + (allTimeMinutesByDate.get(k) ?? 0), 0);
      const count = slice.reduce((sum, k) => sum + (sessionsByDate.get(k) ?? 0), 0);
      weeklySeries.push({
        weekLabel: formatShortDateLabel(slice[0]),
        hours: Number((mins / 60).toFixed(2)),
        sessions: count,
      });
    }

    const monthTotals = new Map<string, number>();
    for (const [dateKey, mins] of allTimeMinutesByDate.entries()) {
      const ym = dateKey.slice(0, 7);
      monthTotals.set(ym, (monthTotals.get(ym) ?? 0) + mins);
    }
    const monthlySeries: MonthlyTrendPoint[] = Array.from(monthTotals.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([ym, mins]) => {
        const [y, m] = ym.split("-").map(Number);
        const dt = new Date(Date.UTC(y, (m || 1) - 1, 1));
        return {
          monthLabel: dt.toLocaleDateString("en-US", {
            timeZone: "UTC",
            month: "short",
            year: "2-digit",
          }),
          minutes: Math.round(mins),
          hours: Number((mins / 60).toFixed(2)),
        };
      });

    const subjectMap = new Map(subjects.map((s) => [s.id, s]));
    const subjectAgg = new Map<
      string,
      { id: string; name: string; color: string; minutes: number; sessionCount: number; completedTasks: number }
    >();

    for (const s of studySessions) {
      const key = formatDateKeyInTimezone(s.endedAt ?? s.startedAt, timezone);
      if (key < fromDate || key > toDate) continue;
      const subj = s.task?.subject;
      const id = subj?.id ?? "general";
      const cur = subjectAgg.get(id) ?? {
        id,
        name: subj?.subjectName ?? "General",
        color: subj?.subjectColor ?? "#78866b",
        minutes: 0,
        sessionCount: 0,
        completedTasks: 0,
      };
      cur.minutes += s.actualDuration / 60;
      cur.sessionCount += 1;
      subjectAgg.set(id, cur);
    }

    for (const t of completedTasksAll) {
      const subj = t.subjectId ? subjectMap.get(t.subjectId) : undefined;
      const cur = subjectAgg.get(subj?.id ?? "general");
      if (cur) cur.completedTasks += 1;
    }

    const totalSubjectMins = Array.from(subjectAgg.values()).reduce((sum, r) => sum + r.minutes, 0);
    const subjectRows: SubjectAnalyticsRow[] = Array.from(subjectAgg.values())
      .sort((a, b) => b.minutes - a.minutes)
      .map((r) => ({
        id: r.id,
        name: r.name,
        color: r.color,
        totalMinutes: Math.round(r.minutes),
        totalHours: Number((r.minutes / 60).toFixed(2)),
        sessionCount: r.sessionCount,
        avgSessionMinutes: r.sessionCount > 0 ? Math.round(r.minutes / r.sessionCount) : 0,
        completedTasks: r.completedTasks,
        sharePct: totalSubjectMins > 0 ? Math.round((r.minutes / totalSubjectMins) * 100) : 0,
      }));

    const goalCompletion: GoalCompletionPoint[] = goals.slice(0, 8).map((g) => {
      const linked = tasks
        .filter((t) => t.goalId === g.id)
        .map((t) => ({ status: (t.status === "pending" ? "todo" : t.status) as TaskStatus }));
      const calc = calculateGoalProgress({
        status: g.status,
        tasks: linked,
        targetMinutes: 0,
        completedMinutes: 0,
      });
      return {
        title: g.title.length > 22 ? `${g.title.slice(0, 20)}…` : g.title,
        completionPct: calc.progressPct,
        completedTasks: calc.completedTasks,
        totalTasks: calc.totalTasks,
      };
    });

    const heatmapStart = formatDateKeyInTimezone(new Date(now.getTime() - 111 * 86_400_000), timezone);
    const heatmapKeys = enumerateDateKeys(heatmapStart, todayKey);
    const heatmapWeeks: HeatmapDay[][] = [];
    for (let i = 0; i < heatmapKeys.length; i += 7) {
      heatmapWeeks.push(
        heatmapKeys.slice(i, i + 7).map((dateKey) => {
          const mins = Math.round(allTimeMinutesByDate.get(dateKey) ?? 0);
          return { dateKey, minutes: mins, level: getHeatmapIntensity(mins) };
        })
      );
    }

    const insights: ProductivityInsight[] = [];
    if (rangeTotalMinutes > 0) {
      const wdTotals = new Map<string, number>();
      for (const d of dailySeries) {
        if (d.minutes <= 0) continue;
        const wd = getWeekdayName(d.dateKey);
        wdTotals.set(wd, (wdTotals.get(wd) ?? 0) + d.minutes);
      }
      const best = Array.from(wdTotals.entries()).sort((a, b) => b[1] - a[1])[0];
      if (best) {
        insights.push({
          id: "best-day",
          label: "Most Productive Day",
          value: best[0],
          detail: `${(best[1] / 60).toFixed(1)}h logged in selected range`,
        });
      }
      if (subjectRows.length > 0) {
        insights.push({
          id: "top-subject",
          label: "Most Studied Subject",
          value: subjectRows[0].name,
          detail: `${subjectRows[0].totalHours}h (${subjectRows[0].sharePct}%)`,
        });
      }
      insights.push({
        id: "avg-daily",
        label: "Average Daily Study",
        value: `${(averageDailyMinutes / 60).toFixed(2)}h`,
        detail: `Across ${rangeKeys.length} day${rangeKeys.length === 1 ? "" : "s"}`,
      });
    }
    if (weeklyMinutes > 0 || prevWeeklyMinutes > 0) {
      const diff = weeklyMinutes - prevWeeklyMinutes;
      insights.push({
        id: "weekly-change",
        label: "Weekly Change",
        value:
          prevWeeklyMinutes > 0
            ? `${diff >= 0 ? "+" : ""}${Math.round((diff / prevWeeklyMinutes) * 100)}%`
            : "New activity",
        detail: `${(weeklyMinutes / 60).toFixed(1)}h this week vs ${(prevWeeklyMinutes / 60).toFixed(1)}h prior`,
      });
    }

    return {
      configured: true,
      authenticated: true,
      error: null,
      timezone,
      range: validRange,
      fromDate,
      toDate,
      minStreakMinutes,
      overview: {
        totalMinutes: Math.round(totalAllTimeMinutes),
        todayMinutes: Math.round(todayMinutes),
        weeklyMinutes: Math.round(weeklyMinutes),
        monthlyMinutes: Math.round(monthlyMinutes),
        completedTasks: completedTasksAll.length,
        currentStreakDays: currentStreak,
        longestStreakDays: longestStreak,
        averageDailyMinutes: Math.round(averageDailyMinutes),
      },
      dailySeries,
      weeklySeries,
      monthlySeries,
      subjectRows,
      goalCompletion,
      heatmapWeeks,
      insights,
    };
  } catch (error) {
    console.error("Failed to load PostgreSQL analytics:", error);
    return emptyAnalyticsData(validRange, defaultFrom, defaultTo, minStreakMinutes, {
      error: "Unable to load analytics from PostgreSQL.",
    });
  }
}
