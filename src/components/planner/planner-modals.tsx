"use client";

import * as React from "react";
import { Loader2, Plus, Target } from "lucide-react";
import { toast } from "sonner";
import {
  createQuickGoal,
  createSubject,
  saveGoal,
  saveTask,
} from "@/actions/planner";
import { AuthFeedback } from "@/components/auth/auth-feedback";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type {
  PlannerGoal,
  PlannerSubject,
  PlannerTask,
} from "@/types/planner";

const SELECT_CLASS =
  "flex h-10 w-full rounded-lg border border-input bg-card px-3.5 py-0 text-sm leading-10 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const TEXTAREA_CLASS =
  "flex min-h-[76px] w-full rounded-lg border border-input bg-card px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const SUBJECT_COLORS = ["#56634d", "#78866b", "#b97858", "#d8b875", "#75899a", "#b9685e"];

function toDateInput(iso?: string | null): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

interface GoalFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  goal?: PlannerGoal | null;
  subjects: PlannerSubject[];
}

export function GoalFormModal({
  open,
  onOpenChange,
  goal,
  subjects,
}: GoalFormModalProps) {
  const [state, formAction, pending] = React.useActionState(saveGoal, null);

  React.useEffect(() => {
    if (state?.success) {
      toast.success(state.message || "Goal saved.");
      onOpenChange(false);
    }
  }, [state, onOpenChange]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Target className="h-4.5 w-4.5 text-primary" />
            {goal ? "Edit Goal" : "Create Goal"}
          </DialogTitle>
          <DialogDescription>
            Define your academic goal, timeline, and target subject.
          </DialogDescription>
        </DialogHeader>

        {state?.error ? (
          <AuthFeedback variant="error" message={state.error} />
        ) : null}

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="id" value={goal?.id || ""} />

          <div className="space-y-1.5">
            <Label htmlFor="p-goal-title">Title</Label>
            <Input
              id="p-goal-title"
              name="title"
              defaultValue={goal?.title || ""}
              placeholder="e.g. Master Data Structures before Finals"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="p-goal-desc">Description</Label>
            <textarea
              id="p-goal-desc"
              name="description"
              defaultValue={goal?.description || ""}
              placeholder="Outline milestones or chapters..."
              className={TEXTAREA_CLASS}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="p-goal-subject">Subject</Label>
              <select
                id="p-goal-subject"
                name="subjectId"
                defaultValue={goal?.subjectId || ""}
                className={SELECT_CLASS}
              >
                <option value="">No subject</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="p-goal-status">Status</Label>
              <select
                id="p-goal-status"
                name="status"
                defaultValue={goal?.status || "active"}
                className={SELECT_CLASS}
              >
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="completed">Completed</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="p-goal-priority">Priority</Label>
              <select
                id="p-goal-priority"
                name="priority"
                defaultValue={goal?.priority || "medium"}
                className={SELECT_CLASS}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="p-goal-start">Start date</Label>
              <DatePicker
                id="p-goal-start"
                name="startDate"
                defaultValue={toDateInput(goal?.startDate)}
                placeholder="Start date"
                align="left"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="p-goal-target">Target date</Label>
              <DatePicker
                id="p-goal-target"
                name="targetDate"
                defaultValue={toDateInput(goal?.targetDate)}
                placeholder="Target date"
                align="right"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : goal ? (
                "Update Goal"
              ) : (
                "Create Goal"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface TaskFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task?: PlannerTask | null;
  subjects: PlannerSubject[];
  goals: PlannerGoal[];
  defaultStatus?: PlannerTask["status"];
  defaultDueDate?: string;
}

export function TaskFormModal({
  open,
  onOpenChange,
  task,
  subjects,
  goals,
  defaultStatus = "todo",
  defaultDueDate = "",
}: TaskFormModalProps) {
  const [state, formAction, pending] = React.useActionState(saveTask, null);
  const [showNewSubject, setShowNewSubject] = React.useState(false);
  const [newSubjectName, setNewSubjectName] = React.useState("");
  const [newSubjectColor, setNewSubjectColor] = React.useState(SUBJECT_COLORS[0]);
  const [creatingSubject, setCreatingSubject] = React.useState(false);

  const [showNewGoal, setShowNewGoal] = React.useState(false);
  const [newGoalTitle, setNewGoalTitle] = React.useState("");
  const [newGoalTargetDate, setNewGoalTargetDate] = React.useState("");
  const [creatingGoal, setCreatingGoal] = React.useState(false);
  const taskKey = task?.id || "__new__";
  const [goalOverride, setGoalOverride] = React.useState<{
    taskKey: string;
    goalId: string;
  } | null>(null);
  const selectedGoalId =
    goalOverride && goalOverride.taskKey === taskKey
      ? goalOverride.goalId
      : task?.goalId || "";
  const [addedGoals, setAddedGoals] = React.useState<
    Array<{ id: string; title: string }>
  >([]);

  React.useEffect(() => {
    if (state?.success) {
      toast.success(state.message || "Task saved.");
      onOpenChange(false);
    }
  }, [state, onOpenChange]);

  const availableGoals = React.useMemo(() => {
    const active = goals
      .filter((g) => g.status !== "archived")
      .map((g) => ({ id: g.id, title: g.title }));
    const seen = new Set(active.map((g) => g.id));
    for (const g of addedGoals) {
      if (!seen.has(g.id)) {
        active.unshift(g);
        seen.add(g.id);
      }
    }
    return active;
  }, [goals, addedGoals]);

  const handleAddSubject = async () => {
    if (!newSubjectName.trim()) return;
    setCreatingSubject(true);
    try {
      const res = await createSubject(newSubjectName.trim(), newSubjectColor);
      if (res.success) {
        toast.success(`Added subject "${res.data?.name}".`);
        setNewSubjectName("");
        setShowNewSubject(false);
      } else {
        toast.error(res.error || "Could not add subject.");
      }
    } finally {
      setCreatingSubject(false);
    }
  };

  const handleAddGoal = async () => {
    if (!newGoalTitle.trim()) return;
    setCreatingGoal(true);
    try {
      const res = await createQuickGoal(
        newGoalTitle.trim(),
        newGoalTargetDate || undefined
      );
      if (res.success && res.data) {
        setAddedGoals((prev) => [
          { id: res.data!.id, title: res.data!.title },
          ...prev,
        ]);
        setGoalOverride({ taskKey, goalId: res.data.id });
        toast.success(`Added goal "${res.data.title}".`);
        setNewGoalTitle("");
        setNewGoalTargetDate("");
        setShowNewGoal(false);
      } else {
        toast.error(res.error || "Could not add goal.");
      }
    } finally {
      setCreatingGoal(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-4.5 w-4.5 text-accent" />
            {task ? "Edit Task" : "Quick Add Task"}
          </DialogTitle>
          <DialogDescription>
            Keep tasks concrete, estimated, and linked to a goal or subject.
          </DialogDescription>
        </DialogHeader>

        {state?.error ? (
          <AuthFeedback variant="error" message={state.error} />
        ) : null}

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="id" value={task?.id || ""} />

          <div className="space-y-1.5">
            <Label htmlFor="p-task-title">Title</Label>
            <Input
              id="p-task-title"
              name="title"
              defaultValue={task?.title || ""}
              placeholder="e.g. Solve 10 recursion practice problems"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="p-task-desc">Notes / Description (optional)</Label>
            <textarea
              id="p-task-desc"
              name="description"
              defaultValue={task?.description || ""}
              placeholder="Optional instructions or page numbers..."
              className={TEXTAREA_CLASS}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="p-task-subject">Subject</Label>
                <button
                  type="button"
                  onClick={() => {
                    setShowNewSubject((prev) => !prev);
                    setShowNewGoal(false);
                  }}
                  className="text-[11px] font-medium text-primary hover:underline cursor-pointer"
                >
                  {showNewSubject ? "Cancel" : "+ New subject"}
                </button>
              </div>
              <select
                id="p-task-subject"
                name="subjectId"
                defaultValue={task?.subjectId || ""}
                className={SELECT_CLASS}
              >
                <option value="">No subject</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="p-task-goal">Goal</Label>
                <button
                  type="button"
                  onClick={() => {
                    setShowNewGoal((prev) => !prev);
                    setShowNewSubject(false);
                  }}
                  className="text-[11px] font-medium text-primary hover:underline cursor-pointer"
                >
                  {showNewGoal ? "Cancel" : "+ New goal"}
                </button>
              </div>
              <select
                id="p-task-goal"
                name="goalId"
                value={selectedGoalId}
                onChange={(e) =>
                  setGoalOverride({ taskKey, goalId: e.target.value })
                }
                className={SELECT_CLASS}
              >
                <option value="">No linked goal</option>
                {availableGoals.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {showNewSubject ? (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 p-3">
              <Input
                value={newSubjectName}
                onChange={(e) => setNewSubjectName(e.target.value)}
                placeholder="Subject name (e.g. Physics)"
                className="flex-1 min-w-[160px] h-9"
              />
              <div className="flex items-center gap-1">
                {SUBJECT_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setNewSubjectColor(color)}
                    className={`h-6 w-6 rounded-full cursor-pointer ${newSubjectColor === color ? "ring-2 ring-foreground ring-offset-1" : ""}`}
                    style={{ backgroundColor: color }}
                    aria-label={`Select color ${color}`}
                  />
                ))}
              </div>
              <Button
                type="button"
                size="sm"
                disabled={creatingSubject || !newSubjectName.trim()}
                onClick={handleAddSubject}
              >
                Add
              </Button>
            </div>
          ) : null}

          {showNewGoal ? (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 p-3">
              <Input
                value={newGoalTitle}
                onChange={(e) => setNewGoalTitle(e.target.value)}
                placeholder="Goal title (e.g. Finish Calculus Ch. 5)"
                className="flex-1 min-w-[180px] h-9"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void handleAddGoal();
                  }
                }}
              />
              <Input
                value={newGoalTargetDate}
                onChange={(e) => setNewGoalTargetDate(e.target.value)}
                type="date"
                aria-label="Goal target date"
                className="w-[150px] h-9"
              />
              <Button
                type="button"
                size="sm"
                disabled={creatingGoal || !newGoalTitle.trim()}
                onClick={() => void handleAddGoal()}
              >
                {creatingGoal ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  "Add"
                )}
              </Button>
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-4">
            <div className="space-y-1.5">
              <Label htmlFor="p-task-est">Duration (m)</Label>
              <Input
                id="p-task-est"
                name="estimatedMinutes"
                type="number"
                min={5}
                max={720}
                defaultValue={task?.estimatedMinutes ?? 30}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="p-task-due">Due date</Label>
              <DatePicker
                id="p-task-due"
                name="dueDate"
                defaultValue={task ? toDateInput(task.dueAt) : defaultDueDate}
                placeholder="Select date"
                align="left"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="p-task-priority">Priority</Label>
              <select
                id="p-task-priority"
                name="priority"
                defaultValue={task?.priority || "medium"}
                className={SELECT_CLASS}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="p-task-status">Status</Label>
              <select
                id="p-task-status"
                name="status"
                defaultValue={task?.status || defaultStatus}
                className={SELECT_CLASS}
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : task ? (
                "Update Task"
              ) : (
                "Add Task"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
