import type { GoalStatus, TaskStatus } from "@/types/database";

/**
 * Single source of truth for goal progress calculation across Planner & Dashboard.
 *
 * Rules:
 * - Cancelled tasks are excluded from denominator so they don't unfairly stall progress.
 * - If a goal has associated non-cancelled tasks: progress = completedTasks / totalTasks.
 * - If a goal has NO tasks yet:
 *   - `completed` status => 100%
 *   - Otherwise, if targetMinutes > 0 => min(100, completedMinutes / targetMinutes)
 *   - Otherwise => 0%
 */
export function calculateGoalProgress(params: {
  status: GoalStatus;
  tasks: Array<{ status: TaskStatus }>;
  targetMinutes: number;
  completedMinutes: number;
}): { totalTasks: number; completedTasks: number; progressPct: number } {
  const countable = params.tasks.filter((t) => t.status !== "cancelled");
  const totalTasks = countable.length;
  const completedTasks = countable.filter((t) => t.status === "completed").length;

  if (totalTasks > 0) {
    return {
      totalTasks,
      completedTasks,
      progressPct: Math.round((completedTasks / totalTasks) * 100),
    };
  }

  if (params.status === "completed") {
    return { totalTasks: 0, completedTasks: 0, progressPct: 100 };
  }

  if (params.targetMinutes > 0) {
    const pct = Math.min(
      100,
      Math.round((params.completedMinutes / params.targetMinutes) * 100)
    );
    return { totalTasks: 0, completedTasks: 0, progressPct: pct };
  }

  return { totalTasks: 0, completedTasks: 0, progressPct: 0 };
}
