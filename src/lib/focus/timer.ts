import type { SessionType } from "@/types/database";
import type { ActiveTimerState } from "@/types/focus";

export const ACTIVE_TIMER_STORAGE_KEY = "eduflow.focus.activeTimer.v1";

export function isBreakSession(sessionType: SessionType): boolean {
  return sessionType === "short_break" || sessionType === "long_break";
}

/**
 * Pure timestamp-based elapsed time calculation.
 * Never depends on incrementing a setInterval counter.
 */
export function calculateElapsedMs(
  timer: ActiveTimerState,
  nowMs: number = Date.now()
): number {
  const effectiveEnd = timer.endedAt ?? timer.pausedAt ?? nowMs;
  const rawElapsed = effectiveEnd - timer.startedAt - timer.accumulatedPauseMs;
  return Math.max(0, Math.min(rawElapsed, timer.targetDurationMs));
}

export function calculateRemainingMs(
  timer: ActiveTimerState,
  nowMs: number = Date.now()
): number {
  return Math.max(0, timer.targetDurationMs - calculateElapsedMs(timer, nowMs));
}

export function formatCountdownMs(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  if (hrs > 0) {
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function persistTimerState(timer: ActiveTimerState | null): void {
  if (typeof window === "undefined") return;
  try {
    if (!timer) {
      window.localStorage.removeItem(ACTIVE_TIMER_STORAGE_KEY);
    } else {
      window.localStorage.setItem(
        ACTIVE_TIMER_STORAGE_KEY,
        JSON.stringify(timer)
      );
    }
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

export function loadPersistedTimerState(): ActiveTimerState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ACTIVE_TIMER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ActiveTimerState>;
    if (
      typeof parsed.startedAt !== "number" ||
      typeof parsed.targetDurationMs !== "number" ||
      parsed.targetDurationMs <= 0 ||
      typeof parsed.accumulatedPauseMs !== "number" ||
      !parsed.sessionType
    ) {
      return null;
    }
    return {
      sessionId: parsed.sessionId ?? null,
      sessionType: parsed.sessionType,
      taskId: parsed.taskId ?? null,
      taskTitle: parsed.taskTitle ?? null,
      subjectId: parsed.subjectId ?? null,
      subjectName: parsed.subjectName ?? null,
      startedAt: parsed.startedAt,
      pausedAt: typeof parsed.pausedAt === "number" ? parsed.pausedAt : null,
      accumulatedPauseMs: parsed.accumulatedPauseMs,
      targetDurationMs: parsed.targetDurationMs,
      endedAt: typeof parsed.endedAt === "number" ? parsed.endedAt : null,
      isBreak: Boolean(parsed.isBreak),
    };
  } catch {
    return null;
  }
}
