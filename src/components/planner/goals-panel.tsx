"use client";

import * as React from "react";
import {
  Archive,
  ArchiveRestore,
  Calendar,
  Pencil,
  Plus,
  Target,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { deleteGoal, updateGoalStatus } from "@/actions/planner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { PlannerGoal } from "@/types/planner";

interface GoalsPanelProps {
  goals: PlannerGoal[];
  onCreateGoal: () => void;
  onEditGoal: (goal: PlannerGoal) => void;
}

export function GoalsPanel({
  goals,
  onCreateGoal,
  onEditGoal,
}: GoalsPanelProps) {
  const activeGoals = goals.filter((g) => g.status === "active");
  const historyGoals = goals.filter((g) => g.status !== "active");

  const handleStatusChange = async (
    goalId: string,
    status: PlannerGoal["status"],
    successMsg: string
  ) => {
    const res = await updateGoalStatus(goalId, status);
    if (res.success) toast.success(successMsg);
    else toast.error(res.error || "Could not update goal.");
  };

  const handleDelete = async (goalId: string) => {
    const res = await deleteGoal(goalId);
    if (res.success) toast.success("Goal deleted.");
    else toast.error(res.error || "Could not delete goal.");
  };

  const renderGoalCard = (goal: PlannerGoal) => (
    <Card
      key={goal.id}
      className="p-4 transition-all duration-200 hover:border-primary/30 hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {goal.subjectName ? (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{
                    backgroundColor: goal.subjectColor || "var(--primary)",
                  }}
                />
                {goal.subjectName}
              </span>
            ) : null}
            <Badge
              variant={
                goal.priority === "high"
                  ? "warning"
                  : goal.priority === "low"
                    ? "muted"
                    : "default"
              }
              className="text-[10px] capitalize px-2 py-0"
            >
              {goal.priority}
            </Badge>
            {goal.status !== "active" ? (
              <Badge variant="outline" className="text-[10px] capitalize px-2 py-0">
                {goal.status}
              </Badge>
            ) : null}
          </div>

          <h3 className="font-display text-sm font-semibold text-foreground leading-snug">
            {goal.title}
          </h3>
          {goal.description ? (
            <p className="text-xs text-muted-foreground line-clamp-2">
              {goal.description}
            </p>
          ) : null}
        </div>

        <span className="font-mono text-sm font-bold text-primary shrink-0">
          {goal.progressPct}%
        </span>
      </div>

      <Progress
        value={goal.progressPct}
        className="mt-3"
        indicatorClassName={
          goal.progressPct === 100 ? "bg-accent" : "bg-primary"
        }
      />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <div className="flex flex-wrap items-center gap-3">
          <span>
            {goal.completedTasks} / {goal.totalTasks} tasks
          </span>
          {goal.targetDate ? (
            <span className="inline-flex items-center gap-1 font-mono text-[11px]">
              <Calendar className="h-3 w-3" />
              {goal.targetDate}
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onEditGoal(goal)}
            aria-label={`Edit goal ${goal.title}`}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          {goal.status === "archived" ? (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() =>
                handleStatusChange(goal.id, "active", "Goal restored.")
              }
              aria-label={`Restore goal ${goal.title}`}
            >
              <ArchiveRestore className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() =>
                handleStatusChange(goal.id, "archived", "Goal archived.")
              }
              aria-label={`Archive goal ${goal.title}`}
            >
              <Archive className="h-3.5 w-3.5" />
            </Button>
          )}
          <ConfirmDialog
            title="Delete this goal?"
            description="Associated tasks will be preserved and simply unlinked from this goal."
            confirmLabel="Delete"
            variant="destructive"
            onConfirm={() => handleDelete(goal.id)}
            trigger={
              <Button
                variant="ghost"
                size="icon-sm"
                className="text-destructive hover:bg-destructive-soft hover:text-destructive"
                aria-label={`Delete goal ${goal.title}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            }
          />
        </div>
      </div>
    </Card>
  );

  return (
    <Tabs defaultValue="active" className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabsList>
          <TabsTrigger value="active">
            Active Goals ({activeGoals.length})
          </TabsTrigger>
          <TabsTrigger value="history">
            History ({historyGoals.length})
          </TabsTrigger>
        </TabsList>

        <Button size="sm" variant="outline" onClick={onCreateGoal}>
          <Plus className="h-4 w-4" />
          New Goal
        </Button>
      </div>

      <TabsContent value="active">
        {activeGoals.length === 0 ? (
          <EmptyState
            icon={Target}
            title="No active goals yet"
            description="Create a goal to break exams and projects into trackable tasks."
            action={
              <Button size="sm" onClick={onCreateGoal}>
                <Plus className="h-4 w-4" />
                Create First Goal
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {activeGoals.map(renderGoalCard)}
          </div>
        )}
      </TabsContent>

      <TabsContent value="history">
        {historyGoals.length === 0 ? (
          <EmptyState
            icon={Archive}
            title="Goal history is empty"
            description="Completed, paused, and archived goals will appear here."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {historyGoals.map(renderGoalCard)}
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
}
