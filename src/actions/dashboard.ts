"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/lib/auth/server";
import { getErrorMessage, type ActionResult } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import {
  createGoalSchema,
  createTaskSchema,
} from "@/lib/validations/dashboard";

export async function createQuickGoal(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  try {
    const user = await requireAuthenticatedUser();
    const parsed = createGoalSchema.safeParse({
      title: formData.get("title"),
      description: formData.get("description") || "",
      priority: formData.get("priority") || "medium",
      targetDate: formData.get("targetDate") || "",
      targetMinutes: formData.get("targetMinutes") || 120,
    });

    if (!parsed.success) {
      return {
        success: false,
        error: "Please fix the highlighted fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    await prisma.goal.create({
      data: {
        userId: user.id,
        title: parsed.data.title,
        description: parsed.data.description || null,
        priority: parsed.data.priority,
        targetDate: parsed.data.targetDate
          ? new Date(`${parsed.data.targetDate}T00:00:00.000Z`)
          : null,
        status: "active",
      },
    });

    revalidatePath("/dashboard");
    revalidatePath("/planner");
    return { success: true, message: "Goal added to your study plan." };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function createQuickTask(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  try {
    const user = await requireAuthenticatedUser();
    const parsed = createTaskSchema.safeParse({
      title: formData.get("title"),
      description: formData.get("description") || "",
      priority: formData.get("priority") || "medium",
      estimatedMinutes: formData.get("estimatedMinutes") || 30,
      dueDate: formData.get("dueDate") || "",
      subjectId: formData.get("subjectId") || "",
      goalId: formData.get("goalId") || "",
    });

    if (!parsed.success) {
      return {
        success: false,
        error: "Please fix the highlighted fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const dueDate = parsed.data.dueDate
      ? new Date(`${parsed.data.dueDate}T23:59:59`)
      : new Date();

    await prisma.task.create({
      data: {
        userId: user.id,
        title: parsed.data.title,
        description: parsed.data.description || null,
        priority: parsed.data.priority,
        estimatedDuration: Math.round(parsed.data.estimatedMinutes),
        dueDate,
        subjectId: parsed.data.subjectId || null,
        goalId: parsed.data.goalId || null,
        status: "pending",
      },
    });

    revalidatePath("/dashboard");
    revalidatePath("/planner");
    return { success: true, message: "Task added to today's plan." };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function toggleTaskCompletion(
  taskId: string,
  completed: boolean
): Promise<ActionResult> {
  try {
    const user = await requireAuthenticatedUser();
    await prisma.task.updateMany({
      where: { id: taskId, userId: user.id },
      data: {
        status: completed ? "completed" : "pending",
        completedAt: completed ? new Date() : null,
      },
    });

    revalidatePath("/dashboard");
    revalidatePath("/planner");
    return { success: true };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}
