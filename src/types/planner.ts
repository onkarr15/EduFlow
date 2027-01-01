import type { GoalStatus, PriorityLevel, TaskStatus } from "@/types/database";

export interface PlannerSubject {
  id: string;
  name: string;
  color: string;
}

export interface PlannerGoal {
  id: string;
  title: string;
  description: string | null;
  subjectId: string | null;
  subjectName: string | null;
  subjectColor: string | null;
  startDate: string | null;
  targetDate: string | null;
  priority: Exclude<PriorityLevel, "urgent">;
  status: GoalStatus;
  targetMinutes: number;
  completedMinutes: number;
  totalTasks: number;
  completedTasks: number;
  progressPct: number;
  createdAt: string;
}

export interface PlannerTask {
  id: string;
  title: string;
  description: string | null;
  goalId: string | null;
  goalTitle: string | null;
  subjectId: string | null;
  subjectName: string | null;
  subjectColor: string | null;
  estimatedMinutes: number;
  actualMinutes: number;
  dueAt: string | null;
  priority: PriorityLevel;
  status: TaskStatus;
  createdAt: string;
  isOverdue: boolean;
}

export interface PlannerData {
  configured: boolean;
  authenticated: boolean;
  error: string | null;
  timezone: string;
  subjects: PlannerSubject[];
  goals: PlannerGoal[];
  tasks: PlannerTask[];
}
