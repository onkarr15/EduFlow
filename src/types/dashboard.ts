import type { GoalStatus, PriorityLevel, TaskStatus } from "@/types/database";

export interface DashboardProfile {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  timezone: string;
}

export interface DashboardMetrics {
  todayMinutes: number;
  weeklyMinutes: number;
  currentStreakDays: number;
  longestStreakDays: number;
  tasksCompleted: number;
  pendingTasks: number;
  activeGoals: number;
}

export interface DashboardSubjectOption {
  id: string;
  name: string;
  color: string;
}

export interface DashboardTaskItem {
  id: string;
  title: string;
  subjectName: string | null;
  subjectColor: string | null;
  goalId: string | null;
  estimatedMinutes: number;
  priority: PriorityLevel;
  status: TaskStatus;
  dueAt: string | null;
}

export interface DashboardGoalItem {
  id: string;
  title: string;
  status: GoalStatus;
  priority: Exclude<PriorityLevel, "urgent">;
  targetDate: string | null;
  targetMinutes: number;
  completedMinutes: number;
  totalTasks: number;
  completedTasks: number;
  completionPct: number;
}

export interface WeeklyBarPoint {
  dateKey: string;
  day: string;
  hours: number;
  minutes: number;
}

export interface SubjectDistributionPoint {
  name: string;
  minutes: number;
  hours: number;
  color: string;
}

export interface StreakPreviewDay {
  dateKey: string;
  label: string;
  minutes: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface RecentActivityItem {
  id: string;
  type: "task_completed" | "session_completed" | "goal_created" | "achievement";
  title: string;
  subtitle: string;
  timestamp: string;
}

export interface DashboardData {
  configured: boolean;
  authenticated: boolean;
  error: string | null;
  profile: DashboardProfile | null;
  greeting: string;
  displayDate: string;
  motivation: string;
  metrics: DashboardMetrics;
  todayTasks: DashboardTaskItem[];
  activeGoals: DashboardGoalItem[];
  subjects: DashboardSubjectOption[];
  weeklySeries: WeeklyBarPoint[];
  subjectDistribution: SubjectDistributionPoint[];
  streakPreview: StreakPreviewDay[];
  recentActivity: RecentActivityItem[];
}
