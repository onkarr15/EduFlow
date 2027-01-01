"use client";

import * as React from "react";
import Link from "next/link";
import { CalendarClock, Check, Clock, Play, Plus } from "lucide-react";
import { toast } from "sonner";
import { toggleTaskCompletion } from "@/actions/dashboard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import type { DashboardTaskItem } from "@/types/dashboard";

interface TodayStudyPlanProps {
  tasks: DashboardTaskItem[];
  onAddTask: () => void;
}

const PRIORITY_BADGE: Record<
  DashboardTaskItem["priority"],
  "muted" | "default" | "warning" | "destructive"
> = {
  low: "muted",
  medium: "default",
  high: "warning",
  urgent: "destructive",
};

export function TodayStudyPlan({ tasks, onAddTask }: TodayStudyPlanProps) {
  const [pendingId, setPendingId] = React.useState<string | null>(null);

  const handleToggle = async (task: DashboardTaskItem) => {
    const nextCompleted = task.status !== "completed";
    setPendingId(task.id);
    try {
      const result = await toggleTaskCompletion(task.id, nextCompleted);
      if (!result.success) {
        toast.error(result.error || "Could not update task.");
      } else {
        toast.success(
          nextCompleted ? "Task marked complete!" : "Task reopened."
        );
      }
    } finally {
      setPendingId(null);
    }
  };

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
        <div className="space-y-1">
          <CardTitle className="flex items-center gap-2">
            <CalendarClock className="h-4.5 w-4.5 text-primary" />
            Today&apos;s Study Plan
          </CardTitle>
          <CardDescription>
            Tasks scheduled or due today in your timezone.
          </CardDescription>
        </div>
        <Button variant="outline" size="sm" onClick={onAddTask}>
          <Plus className="h-3.5 w-3.5" />
          Add Task
        </Button>
      </CardHeader>
      <CardContent>
        {tasks.length === 0 ? (
          <EmptyState
            icon={CalendarClock}
            title="Your schedule is clear today"
            description="Add a task to start building today's focused study plan."
            action={
              <Button size="sm" onClick={onAddTask}>
                <Plus className="h-4 w-4" />
                Add First Task
              </Button>
            }
          />
        ) : (
          <ul className="space-y-2.5">
            {tasks.map((task) => {
              const isCompleted = task.status === "completed";
              return (
                <li
                  key={task.id}
                  className={cn(
                    "flex flex-col gap-3 rounded-xl border p-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between",
                    isCompleted
                      ? "border-accent/30 bg-accent-soft/40"
                      : "border-border bg-background/60 hover:border-primary/30"
                  )}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      disabled={pendingId === task.id}
                      onClick={() => handleToggle(task)}
                      aria-label={
                        isCompleted
                          ? `Mark ${task.title} incomplete`
                          : `Mark ${task.title} complete`
                      }
                      className={cn(
                        "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors cursor-pointer disabled:opacity-50",
                        isCompleted
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border bg-card hover:border-primary"
                      )}
                    >
                      {isCompleted ? (
                        <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                      ) : null}
                    </button>

                    <div className="min-w-0 space-y-1">
                      <p
                        className={cn(
                          "text-sm font-medium leading-snug",
                          isCompleted
                            ? "text-muted-foreground line-through"
                            : "text-foreground"
                        )}
                      >
                        {task.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        {task.subjectName ? (
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{
                                backgroundColor:
                                  task.subjectColor ?? "var(--primary)",
                              }}
                            />
                            {task.subjectName}
                          </span>
                        ) : null}
                        <span className="inline-flex items-center gap-1 font-mono">
                          <Clock className="h-3 w-3" />
                          {task.estimatedMinutes}m
                        </span>
                        <Badge
                          variant={PRIORITY_BADGE[task.priority]}
                          className="text-[10px] capitalize px-2 py-0"
                        >
                          {task.priority}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {!isCompleted ? (
                    <Button
                      variant="soft"
                      size="sm"
                      asChild
                      className="shrink-0 w-full sm:w-auto"
                    >
                      <Link href={`/focus?taskId=${encodeURIComponent(task.id)}`}>
                        <Play className="h-3.5 w-3.5" />
                        Start Focus
                      </Link>
                    </Button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
