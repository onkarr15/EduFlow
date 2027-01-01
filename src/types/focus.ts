import type { SessionStatus, SessionType } from "@/types/database";

export type FocusModeTab = "pomodoro" | "custom" | "task" | "free";

export interface FocusSettingsData {
  focusDurationMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  sessionsBeforeLongBreak: number;
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
  soundEnabled: boolean;
}

export interface FocusTaskOption {
  id: string;
  title: string;
  subjectId: string | null;
  subjectName: string | null;
  subjectColor: string | null;
  estimatedMinutes: number;
}

export interface FocusSubjectOption {
  id: string;
  name: string;
  color: string;
}

export interface FocusSessionRecord {
  id: string;
  sessionType: SessionType;
  status: SessionStatus;
  plannedMinutes: number;
  durationMinutes: number;
  taskTitle: string | null;
  subjectName: string | null;
  subjectColor: string | null;
  startedAt: string | null;
  endedAt: string | null;
  createdAt: string;
}

export interface ActiveTimerState {
  sessionId: string | null;
  sessionType: SessionType;
  taskId: string | null;
  taskTitle: string | null;
  subjectId: string | null;
  subjectName: string | null;
  startedAt: number; // epoch ms
  pausedAt: number | null; // epoch ms
  accumulatedPauseMs: number;
  targetDurationMs: number;
  endedAt: number | null;
  isBreak: boolean;
}

export interface FocusPageData {
  configured: boolean;
  authenticated: boolean;
  error: string | null;
  timezone: string;
  settings: FocusSettingsData;
  tasks: FocusTaskOption[];
  subjects: FocusSubjectOption[];
  history: FocusSessionRecord[];
  initialTaskId: string | null;
}
