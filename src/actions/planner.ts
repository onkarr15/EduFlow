"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/lib/auth/server";
import { getErrorMessage, type ActionResult } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import {
  goalFormSchema,
  subjectFormSchema,
  taskFormSchema,
} from "@/lib/validations/planner";
import type { GoalStatus, TaskStatus } from "@/types/database";

function revalidatePlannerViews() {
  revalidatePath("/planner");
  revalidatePath("/dashboard");
  revalidatePath("/notes");
}

function toDbTaskStatus(
  status: TaskStatus
): "pending" | "in_progress" | "completed" | "cancelled" {
  return status === "todo" ? "pending" : status;
}

export async function createSubject(
  name: string,
  color: string
): Promise<ActionResult<{ id: string; name: string; color: string }>> {
  try {
    const user = await requireAuthenticatedUser();
    const parsed = subjectFormSchema.safeParse({ name, color });
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Invalid subject.",
      };
    }

    const created = await prisma.subject.create({
      data: {
        userId: user.id,
        subjectName: parsed.data.name,
        subjectColor: parsed.data.color,
      },
    });

    revalidatePlannerViews();
    return {
      success: true,
      data: {
        id: created.id,
        name: created.subjectName,
        color: created.subjectColor,
      },
    };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function deleteSubject(subjectId: string): Promise<ActionResult> {
  try {
    const user = await requireAuthenticatedUser();
    if (!subjectId) {
      return { success: false, error: "Invalid subject." };
    }

    await prisma.subject.deleteMany({
      where: { id: subjectId, userId: user.id },
    });

    revalidatePlannerViews();
    return { success: true, message: "Subject deleted." };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function createQuickGoal(
  title: string,
  targetDate?: string
): Promise<
  ActionResult<{ id: string; title: string; targetDate: string | null }>
> {
  try {
    const user = await requireAuthenticatedUser();
    const parsed = goalFormSchema.safeParse({
      id: "",
      title,
      description: "",
      subjectId: "",
      startDate: "",
      targetDate: targetDate || "",
      priority: "medium",
      status: "active",
      targetMinutes: 120,
    });

    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Invalid goal title.",
      };
    }

    const created = await prisma.goal.create({
      data: {
        userId: user.id,
        title: parsed.data.title,
        description: null,
        subjectId: null,
        startDate: null,
        targetDate: parsed.data.targetDate
          ? new Date(`${parsed.data.targetDate}T00:00:00.000Z`)
          : null,
        priority: "medium",
        status: "active",
      },
    });

    revalidatePlannerViews();
    return {
      success: true,
      data: {
        id: created.id,
        title: created.title,
        targetDate: created.targetDate
          ? created.targetDate.toISOString()
          : null,
      },
    };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function saveGoal(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  try {
    const user = await requireAuthenticatedUser();
    const parsed = goalFormSchema.safeParse({
      id: formData.get("id") || "",
      title: formData.get("title"),
      description: formData.get("description") || "",
      subjectId: formData.get("subjectId") || "",
      startDate: formData.get("startDate") || "",
      targetDate: formData.get("targetDate") || "",
      priority: formData.get("priority") || "medium",
      status: formData.get("status") || "active",
      targetMinutes: formData.get("targetMinutes") || 120,
    });

    if (!parsed.success) {
      return {
        success: false,
        error: "Please fix the highlighted fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const data = {
      title: parsed.data.title,
      description: parsed.data.description || null,
      subjectId: parsed.data.subjectId || null,
      startDate: parsed.data.startDate
        ? new Date(`${parsed.data.startDate}T00:00:00.000Z`)
        : null,
      targetDate: parsed.data.targetDate
        ? new Date(`${parsed.data.targetDate}T00:00:00.000Z`)
        : null,
      priority: parsed.data.priority,
      status: parsed.data.status,
    };

    if (parsed.data.id) {
      await prisma.goal.updateMany({
        where: { id: parsed.data.id, userId: user.id },
        data,
      });
      revalidatePlannerViews();
      return { success: true, message: "Goal updated." };
    }

    await prisma.goal.create({ data: { userId: user.id, ...data } });
    revalidatePlannerViews();
    return { success: true, message: "Goal created." };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function updateGoalStatus(
  goalId: string,
  status: GoalStatus
): Promise<ActionResult> {
  try {
    const user = await requireAuthenticatedUser();
    await prisma.goal.updateMany({
      where: { id: goalId, userId: user.id },
      data: { status },
    });
    revalidatePlannerViews();
    return { success: true };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function deleteGoal(goalId: string): Promise<ActionResult> {
  try {
    const user = await requireAuthenticatedUser();
    await prisma.goal.deleteMany({
      where: { id: goalId, userId: user.id },
    });
    revalidatePlannerViews();
    return { success: true, message: "Goal deleted." };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function saveTask(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  try {
    const user = await requireAuthenticatedUser();
    const parsed = taskFormSchema.safeParse({
      id: formData.get("id") || "",
      title: formData.get("title"),
      description: formData.get("description") || "",
      goalId: formData.get("goalId") || "",
      subjectId: formData.get("subjectId") || "",
      estimatedMinutes: formData.get("estimatedMinutes") || 30,
      dueDate: formData.get("dueDate") || "",
      priority: formData.get("priority") || "medium",
      status: formData.get("status") || "todo",
    });

    if (!parsed.success) {
      return {
        success: false,
        error: "Please fix the highlighted fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const dbStatus = toDbTaskStatus(parsed.data.status);
    const data = {
      title: parsed.data.title,
      description: parsed.data.description || null,
      goalId: parsed.data.goalId || null,
      subjectId: parsed.data.subjectId || null,
      estimatedDuration: Math.round(parsed.data.estimatedMinutes),
      dueDate: parsed.data.dueDate
        ? new Date(`${parsed.data.dueDate}T23:59:59`)
        : null,
      priority: parsed.data.priority,
      status: dbStatus,
      completedAt: dbStatus === "completed" ? new Date() : null,
    };

    if (parsed.data.id) {
      await prisma.task.updateMany({
        where: { id: parsed.data.id, userId: user.id },
        data,
      });
      revalidatePlannerViews();
      return { success: true, message: "Task updated." };
    }

    await prisma.task.create({ data: { userId: user.id, ...data } });
    revalidatePlannerViews();
    return { success: true, message: "Task created." };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function updateTaskStatus(
  taskId: string,
  status: TaskStatus
): Promise<ActionResult> {
  try {
    const user = await requireAuthenticatedUser();
    const dbStatus = toDbTaskStatus(status);
    await prisma.task.updateMany({
      where: { id: taskId, userId: user.id },
      data: {
        status: dbStatus,
        completedAt: dbStatus === "completed" ? new Date() : null,
      },
    });
    revalidatePlannerViews();
    return { success: true };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function deleteTask(taskId: string): Promise<ActionResult> {
  try {
    const user = await requireAuthenticatedUser();
    await prisma.task.deleteMany({
      where: { id: taskId, userId: user.id },
    });
    revalidatePlannerViews();
    return { success: true, message: "Task deleted." };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}
