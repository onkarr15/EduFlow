"use client";

import * as React from "react";
import { Check, ChevronDown, Loader2, Plus, Target } from "lucide-react";
import { toast } from "sonner";
import { createQuickGoal, createQuickTask } from "@/actions/dashboard";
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
import { cn } from "@/lib/utils";
import type {
  DashboardGoalItem,
  DashboardSubjectOption,
} from "@/types/dashboard";

const FIELD_INPUT_CLASS =
  "h-10 w-full rounded-lg border border-input bg-card px-3.5 py-0 text-sm leading-10 text-foreground shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background";

interface StyledSelectOption {
  value: string;
  label: string;
  dotColor?: string;
}

function StyledSelect({
  id,
  name,
  defaultValue = "",
  options,
}: {
  id: string;
  name: string;
  defaultValue?: string;
  options: StyledSelectOption[];
}) {
  const [open, setOpen] = React.useState(false);
  const [selectedValue, setSelectedValue] = React.useState(defaultValue);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const selected =
    options.find((o) => o.value === selectedValue) ?? options[0];

  React.useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative w-full">
      <input type="hidden" name={name} value={selectedValue} />
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "flex h-10 w-full items-center justify-between gap-2 rounded-lg border bg-card px-3 text-left text-sm text-foreground shadow-xs transition-colors hover:border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
          open ? "border-primary ring-2 ring-ring/40" : "border-input"
        )}
      >
        <span className="inline-flex min-w-0 items-center gap-2 leading-none">
          {selected?.dotColor ? (
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: selected.dotColor }}
              aria-hidden="true"
            />
          ) : null}
          <span className="truncate">{selected?.label}</span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150",
            open && "rotate-180 text-primary"
          )}
        />
      </button>

      {open ? (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-[100] max-h-56 overflow-y-auto rounded-xl border border-border bg-popover p-1.5 shadow-lg"
        >
          {options.map((opt) => {
            const isSelected = opt.value === selectedValue;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  setSelectedValue(opt.value);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors cursor-pointer",
                  isSelected
                    ? "bg-primary-soft font-semibold text-primary"
                    : "font-medium text-foreground hover:bg-muted"
                )}
              >
                <span className="inline-flex min-w-0 items-center gap-2">
                  {opt.dotColor ? (
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: opt.dotColor }}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="truncate">{opt.label}</span>
                </span>
                {isSelected ? (
                  <Check
                    className="h-3.5 w-3.5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

interface AddGoalModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddGoalModal({ open, onOpenChange }: AddGoalModalProps) {
  const [state, formAction, pending] = React.useActionState(
    createQuickGoal,
    null
  );

  React.useEffect(() => {
    if (state?.success) {
      toast.success(state.message || "Goal created.");
      onOpenChange(false);
    }
  }, [state, onOpenChange]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px] p-6 sm:p-7 gap-5">
        <DialogHeader className="space-y-1.5 text-center sm:text-left">
          <DialogTitle className="flex items-center gap-2 text-lg leading-none">
            <Target className="h-5 w-5 shrink-0 text-primary" />
            <span>Add Study Goal</span>
          </DialogTitle>
          <DialogDescription>
            Create a clear academic goal and link tasks to track your progress.
          </DialogDescription>
        </DialogHeader>

        {state?.error ? (
          <AuthFeedback variant="error" message={state.error} />
        ) : null}

        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="goal-title">Goal title</Label>
            <Input
              id="goal-title"
              name="title"
              placeholder="e.g. Finish Calculus Midterm Revision"
              className={FIELD_INPUT_CLASS}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="goal-description">Description (optional)</Label>
            <Input
              id="goal-description"
              name="description"
              placeholder="Key chapters or milestones"
              className={FIELD_INPUT_CLASS}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3 items-end">
            <div className="space-y-2">
              <Label htmlFor="goal-priority">Priority</Label>
              <StyledSelect
                id="goal-priority"
                name="priority"
                defaultValue="medium"
                options={[
                  { value: "low", label: "Low", dotColor: "var(--muted-foreground)" },
                  { value: "medium", label: "Medium", dotColor: "var(--primary)" },
                  { value: "high", label: "High", dotColor: "var(--warning)" },
                ]}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="goal-target-mins">Target (min)</Label>
              <Input
                id="goal-target-mins"
                name="targetMinutes"
                type="number"
                min={0}
                defaultValue={180}
                className={FIELD_INPUT_CLASS}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="goal-target-date">Deadline</Label>
              <DatePicker
                id="goal-target-date"
                name="targetDate"
                placeholder="Select date"
                align="right"
              />
            </div>
          </div>

          <DialogFooter className="pt-2 gap-2.5">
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
              ) : (
                "Save Goal"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface AddTaskModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subjects: DashboardSubjectOption[];
  goals: DashboardGoalItem[];
}

export function AddTaskModal({
  open,
  onOpenChange,
  subjects,
  goals,
}: AddTaskModalProps) {
  const [state, formAction, pending] = React.useActionState(
    createQuickTask,
    null
  );

  React.useEffect(() => {
    if (state?.success) {
      toast.success(state.message || "Task created.");
      onOpenChange(false);
    }
  }, [state, onOpenChange]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[540px] p-6 sm:p-7 gap-5">
        <DialogHeader className="space-y-1.5 text-center sm:text-left">
          <DialogTitle className="flex items-center gap-2 text-lg leading-none">
            <Plus className="h-5 w-5 shrink-0 text-accent" />
            <span>Add Study Task</span>
          </DialogTitle>
          <DialogDescription>
            Add an actionable task to today&apos;s study plan.
          </DialogDescription>
        </DialogHeader>

        {state?.error ? (
          <AuthFeedback variant="error" message={state.error} />
        ) : null}

        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="task-title">Task title</Label>
            <Input
              id="task-title"
              name="title"
              placeholder="e.g. Complete Chapter 4 problem set"
              className={FIELD_INPUT_CLASS}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3 items-end">
            <div className="space-y-2">
              <Label htmlFor="task-priority">Priority</Label>
              <StyledSelect
                id="task-priority"
                name="priority"
                defaultValue="medium"
                options={[
                  { value: "low", label: "Low", dotColor: "var(--muted-foreground)" },
                  { value: "medium", label: "Medium", dotColor: "var(--primary)" },
                  { value: "high", label: "High", dotColor: "var(--warning)" },
                  { value: "urgent", label: "Urgent", dotColor: "var(--destructive)" },
                ]}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="task-est">Duration (min)</Label>
              <Input
                id="task-est"
                name="estimatedMinutes"
                type="number"
                min={5}
                max={720}
                defaultValue={30}
                className={FIELD_INPUT_CLASS}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="task-due">Due date</Label>
              <DatePicker
                id="task-due"
                name="dueDate"
                placeholder="Select date"
                align="right"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 items-end">
            <div className="space-y-2">
              <Label htmlFor="task-subject">Subject (optional)</Label>
              <StyledSelect
                id="task-subject"
                name="subjectId"
                defaultValue=""
                options={[
                  { value: "", label: "No subject" },
                  ...subjects.map((subject) => ({
                    value: subject.id,
                    label: subject.name,
                    dotColor: subject.color,
                  })),
                ]}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="task-goal">Link to Goal (optional)</Label>
              <StyledSelect
                id="task-goal"
                name="goalId"
                defaultValue=""
                options={[
                  { value: "", label: "No goal" },
                  ...goals.map((goal) => ({
                    value: goal.id,
                    label: goal.title,
                  })),
                ]}
              />
            </div>
          </div>

          <DialogFooter className="pt-2 gap-2.5">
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
              ) : (
                "Save Task"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
