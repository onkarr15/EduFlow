import { formatDateKeyInTimezone } from "@/lib/date";
import type { SessionType } from "@/types/database";

const BREAK_TYPES = new Set<SessionType>(["short_break", "long_break"]);

export function isStudySessionType(sessionType: SessionType): boolean {
  return !BREAK_TYPES.has(sessionType);
}

export function getHeatmapIntensity(minutes: number): 0 | 1 | 2 | 3 | 4 {
  if (minutes <= 0) return 0;
  if (minutes < 30) return 1;
  if (minutes < 60) return 2;
  if (minutes < 120) return 3;
  return 4;
}

/**
 * Computes current & longest study streaks from a map of YYYY-MM-DD -> study minutes.
 * Respects a configurable minimum study duration threshold per day.
 */
export function computeStreaksFromDailyMinutes(
  minutesByDate: Map<string, number>,
  todayKey: string,
  minStudyMinutes: number
): { currentStreak: number; longestStreak: number } {
  const threshold = Math.max(1, minStudyMinutes);
  const qualifyingDates = Array.from(minutesByDate.entries())
    .filter(([, mins]) => mins >= threshold)
    .map(([dateKey]) => dateKey)
    .sort();

  if (qualifyingDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const toDayNumber = (dateKey: string): number => {
    const [y, m, d] = dateKey.split("-").map(Number);
    return Math.floor(Date.UTC(y, (m || 1) - 1, d || 1) / 86_400_000);
  };

  let longestStreak = 1;
  let running = 1;

  for (let i = 1; i < qualifyingDates.length; i++) {
    const diff = toDayNumber(qualifyingDates[i]) - toDayNumber(qualifyingDates[i - 1]);
    if (diff === 1) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else if (diff > 1) {
      running = 1;
    }
  }

  // Current streak stays alive if today OR yesterday met the threshold
  const todayNum = toDayNumber(todayKey);
  const lastNum = toDayNumber(qualifyingDates[qualifyingDates.length - 1]);
  if (todayNum - lastNum > 1) {
    return { currentStreak: 0, longestStreak };
  }

  let currentStreak = 1;
  for (let i = qualifyingDates.length - 2; i >= 0; i--) {
    const diff = toDayNumber(qualifyingDates[i + 1]) - toDayNumber(qualifyingDates[i]);
    if (diff === 1) {
      currentStreak += 1;
    } else if (diff > 1) {
      break;
    }
  }

  return { currentStreak, longestStreak };
}

/**
 * Generates an inclusive list of YYYY-MM-DD keys between fromKey and toKey (capped at 366 days).
 */
export function enumerateDateKeys(fromKey: string, toKey: string): string[] {
  const [fy, fm, fd] = fromKey.split("-").map(Number);
  const [ty, tm, td] = toKey.split("-").map(Number);
  const start = Date.UTC(fy, (fm || 1) - 1, fd || 1);
  const end = Date.UTC(ty, (tm || 1) - 1, td || 1);

  if (Number.isNaN(start) || Number.isNaN(end) || start > end) {
    return [toKey];
  }

  const keys: string[] = [];
  const maxDays = 366;
  for (let t = start, count = 0; t <= end && count < maxDays; t += 86_400_000, count++) {
    keys.push(formatDateKeyInTimezone(new Date(t), "UTC"));
  }
  return keys;
}

export function formatShortDateLabel(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  return dt.toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
  });
}

export function getWeekdayName(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  return dt.toLocaleDateString("en-US", { timeZone: "UTC", weekday: "long" });
}
