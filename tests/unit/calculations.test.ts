import { describe, expect, it } from "vitest";
import {
  computeStreaksFromDailyMinutes,
  isStudySessionType,
} from "@/lib/analytics/calculations";
import { sanitizeNextPath } from "@/lib/auth/server";
import {
  calculateElapsedMs,
  calculateRemainingMs,
  formatCountdownMs,
  isBreakSession,
} from "@/lib/focus/timer";
import { calculateGoalProgress } from "@/lib/planner/progress";
import type { ActiveTimerState } from "@/types/focus";

describe("Goal progress calculation", () => {
  it("computes progress from non-cancelled tasks", () => {
    const result = calculateGoalProgress({
      status: "active",
      tasks: [
        { status: "completed" },
        { status: "todo" },
        { status: "cancelled" },
      ],
      targetMinutes: 120,
      completedMinutes: 0,
    });
    expect(result).toEqual({
      totalTasks: 2,
      completedTasks: 1,
      progressPct: 50,
    });
  });

  it("handles goals without tasks consistently", () => {
    expect(
      calculateGoalProgress({
        status: "completed",
        tasks: [],
        targetMinutes: 0,
        completedMinutes: 0,
      }).progressPct
    ).toBe(100);

    expect(
      calculateGoalProgress({
        status: "active",
        tasks: [],
        targetMinutes: 200,
        completedMinutes: 50,
      }).progressPct
    ).toBe(25);

    expect(
      calculateGoalProgress({
        status: "active",
        tasks: [],
        targetMinutes: 0,
        completedMinutes: 0,
      }).progressPct
    ).toBe(0);
  });
});

describe("Timestamp-based focus timer", () => {
  const baseTimer: ActiveTimerState = {
    sessionId: "s-1",
    sessionType: "pomodoro",
    taskId: null,
    taskTitle: null,
    subjectId: null,
    subjectName: null,
    startedAt: 1_000_000,
    pausedAt: null,
    accumulatedPauseMs: 0,
    targetDurationMs: 25 * 60_000,
    endedAt: null,
    isBreak: false,
  };

  it("excludes paused duration from elapsed study time", () => {
    const timer: ActiveTimerState = {
      ...baseTimer,
      accumulatedPauseMs: 5 * 60_000,
    };
    const now = baseTimer.startedAt + 15 * 60_000;
    expect(calculateElapsedMs(timer, now)).toBe(10 * 60_000);
    expect(calculateRemainingMs(timer, now)).toBe(15 * 60_000);
  });

  it("caps elapsed time at targetDurationMs so background tabs cannot inflate study time", () => {
    const farFuture = baseTimer.startedAt + 120 * 60_000;
    expect(calculateElapsedMs(baseTimer, farFuture)).toBe(25 * 60_000);
    expect(calculateRemainingMs(baseTimer, farFuture)).toBe(0);
  });

  it("formats countdown cleanly", () => {
    expect(formatCountdownMs(90_000)).toBe("01:30");
    expect(formatCountdownMs(3_600_000)).toBe("01:00:00");
  });

  it("identifies break sessions accurately", () => {
    expect(isBreakSession("short_break")).toBe(true);
    expect(isBreakSession("long_break")).toBe(true);
    expect(isBreakSession("pomodoro")).toBe(false);
    expect(isStudySessionType("short_break")).toBe(false);
    expect(isStudySessionType("deep_work")).toBe(true);
  });
});

describe("Streak calculation", () => {
  it("computes current and longest streaks respecting minimum minutes and missed days", () => {
    const map = new Map<string, number>([
      ["2026-12-20", 30],
      ["2026-12-21", 20],
      ["2026-12-22", 25],
      ["2026-12-23", 10], // below threshold of 15 -> breaks streak!
      ["2026-12-26", 40],
      ["2026-12-27", 35],
    ]);

    const result = computeStreaksFromDailyMinutes(map, "2026-12-28", 15);
    expect(result).toEqual({ currentStreak: 2, longestStreak: 3 });
  });

  it("resets current streak when last qualifying day is older than yesterday", () => {
    const map = new Map<string, number>([
      ["2026-12-20", 45],
      ["2026-12-21", 45],
    ]);
    const result = computeStreaksFromDailyMinutes(map, "2026-12-28", 15);
    expect(result).toEqual({ currentStreak: 0, longestStreak: 2 });
  });
});

describe("Auth redirect sanitization", () => {
  it("blocks open redirect attempts", () => {
    expect(sanitizeNextPath("https://evil.com")).toBe("/dashboard");
    expect(sanitizeNextPath("//evil.com")).toBe("/dashboard");
    expect(sanitizeNextPath("/\\evil")).toBe("/dashboard");
    expect(sanitizeNextPath("/planner?tab=goals")).toBe("/planner?tab=goals");
  });
});
