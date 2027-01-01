"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Columns3,
  List,
  Pencil,
  Play,
  Plus,
  Search,
  Target,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { deleteTask, updateTaskStatus } from "@/actions/planner";
import { CalendarView } from "@/components/planner/calendar-view";
import { GoalsPanel } from "@/components/planner/goals-panel";
import { KanbanBoard } from "@/components/planner/kanban-board";
import {
  GoalFormModal,
  TaskFormModal,
} from "@/components/planner/planner-modals";
import { FadeIn } from "@/components/shared/motion-primitives";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDateKeyInTimezone } from "@/lib/date";
import { cn } from "@/lib/utils";
import type { TaskStatus } from "@/types/database";
import type {
  PlannerData,
  PlannerGoal,
  PlannerTask,
} from "@/types/planner";

type PlannerView = "list" | "kanban" | "calendar";

interface FilterOption {
  value: string;
  label: string;
  dotColor?: string;
}

function FilterSelect({
  ariaLabel,
  value,
  onChange,
  options,
  menuAlign = "left",
}: {
  ariaLabel: string;
  value: string;
  onChange: (value: string) => void;
  options: FilterOption[];
  menuAlign?: "left" | "right";
}) {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value) ?? options[0];

  React.useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "inline-flex h-9 items-center justify-between gap-2 whitespace-nowrap rounded-lg border bg-card px-3 text-xs font-medium text-foreground shadow-xs transition-colors hover:border-border hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
          open ? "border-primary ring-2 ring-ring/40" : "border-input"
        )}
      >
        <span className="inline-flex items-center gap-2 leading-none">
          {selected?.dotColor ? (
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: selected.dotColor }}
              aria-hidden="true"
            />
          ) : null}
          <span>{selected?.label}</span>
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-150",
            open && "rotate-180 text-primary"
          )}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className={cn(
            "absolute top-[calc(100%+6px)] z-50 min-w-[180px] rounded-xl border border-border bg-popover p-1.5 shadow-lg",
            menuAlign === "right" ? "right-0" : "left-0"
          )}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer",
                  isSelected
                    ? "bg-primary-soft font-semibold text-primary"
                    : "font-medium text-foreground hover:bg-muted"
                )}
              >
                <span className="inline-flex items-center gap-2 min-w-0">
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

const PRIORITY_RANK: Record<PlannerTask["priority"], number> = {
  urgent: 4,
  high: 3,
  medium: 2,
  low: 1,
};

const PRIORITY_VARIANT: Record<
  PlannerTask["priority"],
  "muted" | "default" | "warning" | "destructive"
> = {
  low: "muted",
  medium: "default",
  high: "warning",
  urgent: "destructive",
};

interface PlannerClientProps {
  initialData: PlannerData;
}

export function PlannerClient({ initialData }: PlannerClientProps) {
  const [, startTransition] = React.useTransition();
  const [tasks, applyOptimistic] = React.useOptimistic(
    initialData.tasks,
    (
      current: PlannerTask[],
      action:
        | { type: "move"; taskId: string; status: TaskStatus }
        | { type: "delete"; taskId: string }
    ) => {
      if (action.type === "delete") {
        return current.filter((t) => t.id !== action.taskId);
      }
      return current.map((t) =>
        t.id === action.taskId ? { ...t, status: action.status } : t
      );
    }
  );
  const [view, setView] = React.useState<PlannerView>("list");

  // Filters & sorting
  const [search, setSearch] = React.useState("");
  const [subjectFilter, setSubjectFilter] = React.useState("all");
  const [priorityFilter, setPriorityFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [deadlineFilter, setDeadlineFilter] = React.useState("all");
  const [sortBy, setSortBy] = React.useState<"due" | "priority" | "newest">("due");

  // Modals
  const [goalModalOpen, setGoalModalOpen] = React.useState(false);
  const [editingGoal, setEditingGoal] = React.useState<PlannerGoal | null>(null);
  const [taskModalOpen, setTaskModalOpen] = React.useState(false);
  const [editingTask, setEditingTask] = React.useState<PlannerTask | null>(null);
  const [defaultTaskStatus, setDefaultTaskStatus] =
    React.useState<TaskStatus>("todo");
  const [defaultTaskDueDate, setDefaultTaskDueDate] = React.useState("");

  const todayKey = formatDateKeyInTimezone(new Date(), initialData.timezone);

  const filteredTasks = React.useMemo(() => {
    const query = search.trim().toLowerCase();

    const list = tasks.filter((task) => {
      if (
        query &&
        !task.title.toLowerCase().includes(query) &&
        !(task.description || "").toLowerCase().includes(query) &&
        !(task.subjectName || "").toLowerCase().includes(query) &&
        !(task.goalTitle || "").toLowerCase().includes(query)
      ) {
        return false;
      }

      if (subjectFilter !== "all" && task.subjectId !== subjectFilter) {
        return false;
      }
      if (priorityFilter !== "all" && task.priority !== priorityFilter) {
        return false;
      }
      if (statusFilter !== "all" && task.status !== statusFilter) {
        return false;
      }
      if (deadlineFilter === "overdue" && !task.isOverdue) {
        return false;
      }
      if (deadlineFilter === "today") {
        if (!task.dueAt) return false;
        const dueKey = formatDateKeyInTimezone(
          new Date(task.dueAt),
          initialData.timezone
        );
        if (dueKey !== todayKey) return false;
      }
      if (deadlineFilter === "upcoming") {
        if (!task.dueAt) return false;
        const dueKey = formatDateKeyInTimezone(
          new Date(task.dueAt),
          initialData.timezone
        );
        if (dueKey <= todayKey) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "priority") {
        return PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
      }
      if (sortBy === "newest") {
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      }
      // due date ascending, nulls last
      if (!a.dueAt && !b.dueAt) return 0;
      if (!a.dueAt) return 1;
      if (!b.dueAt) return -1;
      return new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
    });
  }, [
    tasks,
    search,
    subjectFilter,
    priorityFilter,
    statusFilter,
    deadlineFilter,
    sortBy,
    initialData.timezone,
    todayKey,
  ]);

  const handleMoveTask = async (taskId: string, nextStatus: TaskStatus) => {
    startTransition(async () => {
      applyOptimistic({ type: "move", taskId, status: nextStatus });
      const res = await updateTaskStatus(taskId, nextStatus);
      if (!res.success) {
        toast.error(res.error || "Could not update task status.");
      } else {
        toast.success(
          nextStatus === "completed"
            ? "Task completed!"
            : nextStatus === "in_progress"
              ? "Moved to In Progress."
              : "Moved to To Do."
        );
      }
    });
  };

  const handleDeleteTask = async (taskId: string) => {
    startTransition(async () => {
      applyOptimistic({ type: "delete", taskId });
      const res = await deleteTask(taskId);
      if (!res.success) {
        toast.error(res.error || "Could not delete task.");
      } else {
        toast.success("Task deleted.");
      }
    });
  };

  const openCreateTask = (status: TaskStatus = "todo", dueDate = "") => {
    setEditingTask(null);
    setDefaultTaskStatus(status);
    setDefaultTaskDueDate(dueDate);
    setTaskModalOpen(true);
  };

  const openEditTask = (task: PlannerTask) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const openCreateGoal = () => {
    setEditingGoal(null);
    setGoalModalOpen(true);
  };

  const openEditGoal = (goal: PlannerGoal) => {
    setEditingGoal(goal);
    setGoalModalOpen(true);
  };

  const overdueCount = tasks.filter((t) => t.isOverdue).length;

  return (
    <div className="space-y-6">
      {initialData.error ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-warning/30 bg-warning-soft p-4 text-sm text-foreground sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-warning" />
            <span>{initialData.error}</span>
          </div>
          {!initialData.authenticated && initialData.configured ? (
            <Button size="sm" asChild className="shrink-0">
              <Link href="/login">Sign in</Link>
            </Button>
          ) : null}
        </div>
      ) : null}

      <FadeIn>
        <PageHeader
          badge="Smart Planner"
          title="Planner & Goals"
          description="Turn academic goals into prioritized tasks, drag work across your Kanban board, and jump straight into Focus Mode."
          actions={
            <>
              <Button variant="outline" size="sm" onClick={openCreateGoal}>
                <Target className="h-4 w-4" />
                Add Goal
              </Button>
              <Button size="sm" onClick={() => openCreateTask()}>
                <Plus className="h-4 w-4" />
                Quick Add Task
              </Button>
            </>
          }
        />
      </FadeIn>

      <Tabs defaultValue="tasks" className="w-full space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList>
            <TabsTrigger value="tasks">
              Tasks ({tasks.length})
              {overdueCount > 0 ? (
                <span className="ml-1.5 rounded-full bg-destructive-soft px-1.5 py-0.5 font-mono text-[10px] text-destructive">
                  {overdueCount}
                </span>
              ) : null}
            </TabsTrigger>
            <TabsTrigger value="goals">
              Goals ({initialData.goals.length})
            </TabsTrigger>
          </TabsList>

          {/* View Switcher */}
          <div className="inline-flex items-center rounded-xl border border-border bg-card p-1">
            {(
              [
                { id: "list", label: "List", icon: List },
                { id: "kanban", label: "Kanban", icon: Columns3 },
                { id: "calendar", label: "Calendar", icon: Calendar },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setView(opt.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    view === opt.id
                      ? "bg-primary-soft text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* TASKS TAB */}
        <TabsContent value="tasks" className="space-y-4">
          {/* Smart Search & Filter Bar */}
          <Card className="p-3.5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative flex-1 min-w-0">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tasks, subjects, or goals..."
                  className="h-9 pl-9 text-xs sm:text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <FilterSelect
                  ariaLabel="Filter by subject"
                  value={subjectFilter}
                  onChange={setSubjectFilter}
                  options={[
                    { value: "all", label: "All Subjects" },
                    ...initialData.subjects.map((s) => ({
                      value: s.id,
                      label: s.name,
                      dotColor: s.color,
                    })),
                  ]}
                />

                <FilterSelect
                  ariaLabel="Filter by priority"
                  value={priorityFilter}
                  onChange={setPriorityFilter}
                  options={[
                    { value: "all", label: "All Priorities" },
                    { value: "urgent", label: "Urgent", dotColor: "var(--destructive)" },
                    { value: "high", label: "High", dotColor: "var(--warning)" },
                    { value: "medium", label: "Medium", dotColor: "var(--primary)" },
                    { value: "low", label: "Low", dotColor: "var(--muted-foreground)" },
                  ]}
                />

                <FilterSelect
                  ariaLabel="Filter by status"
                  value={statusFilter}
                  onChange={setStatusFilter}
                  options={[
                    { value: "all", label: "Status" },
                    { value: "todo", label: "To Do", dotColor: "var(--muted-foreground)" },
                    { value: "in_progress", label: "In Progress", dotColor: "var(--warning)" },
                    { value: "completed", label: "Completed", dotColor: "var(--success)" },
                  ]}
                />

                <FilterSelect
                  ariaLabel="Filter by deadline"
                  value={deadlineFilter}
                  onChange={setDeadlineFilter}
                  options={[
                    { value: "all", label: "Any Deadline" },
                    { value: "overdue", label: "Overdue", dotColor: "var(--destructive)" },
                    { value: "today", label: "Due Today", dotColor: "var(--primary)" },
                    { value: "upcoming", label: "Upcoming", dotColor: "var(--info)" },
                  ]}
                />

                <FilterSelect
                  ariaLabel="Sort tasks"
                  value={sortBy}
                  onChange={(value) =>
                    setSortBy(value as "due" | "priority" | "newest")
                  }
                  menuAlign="right"
                  options={[
                    { value: "due", label: "Sort: Due Date" },
                    { value: "priority", label: "Sort: Priority" },
                    { value: "newest", label: "Sort: Newest" },
                  ]}
                />
              </div>
            </div>
          </Card>

          {/* Active View */}
          {view === "list" ? (
            filteredTasks.length === 0 ? (
              <EmptyState
                icon={List}
                title="No matching tasks found"
                description="Create a task or adjust your active filters to see your study plan."
                action={
                  <Button size="sm" onClick={() => openCreateTask()}>
                    <Plus className="h-4 w-4" />
                    Add Task
                  </Button>
                }
              />
            ) : (
              <div className="space-y-2.5">
                {filteredTasks.map((task) => {
                  const isCompleted = task.status === "completed";
                  return (
                    <Card
                      key={task.id}
                      className={cn(
                        "flex flex-col gap-3 p-4 transition-all hover:border-primary/30 sm:flex-row sm:items-center sm:justify-between",
                        isCompleted && "bg-accent-soft/25 border-accent/30"
                      )}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() =>
                            handleMoveTask(
                              task.id,
                              isCompleted ? "todo" : "completed"
                            )
                          }
                          aria-label={
                            isCompleted
                              ? `Reopen ${task.title}`
                              : `Complete ${task.title}`
                          }
                          className={cn(
                            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors cursor-pointer",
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
                          <div className="flex flex-wrap items-center gap-2">
                            <p
                              className={cn(
                                "text-sm font-semibold leading-snug",
                                isCompleted
                                  ? "text-muted-foreground line-through"
                                  : "text-foreground"
                              )}
                            >
                              {task.title}
                            </p>
                            {task.isOverdue ? (
                              <Badge
                                variant="destructive"
                                className="gap-1 text-[10px] px-2 py-0"
                              >
                                <AlertTriangle className="h-3 w-3" />
                                Overdue
                              </Badge>
                            ) : null}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            {task.subjectName ? (
                              <span className="inline-flex items-center gap-1.5">
                                <span
                                  className="h-2 w-2 rounded-full"
                                  style={{
                                    backgroundColor:
                                      task.subjectColor || "var(--primary)",
                                  }}
                                />
                                {task.subjectName}
                              </span>
                            ) : null}
                            {task.goalTitle ? (
                              <span className="inline-flex items-center gap-1">
                                <Target className="h-3 w-3 text-secondary" />
                                {task.goalTitle}
                              </span>
                            ) : null}
                            <span className="inline-flex items-center gap-1 font-mono">
                              <Clock className="h-3 w-3" />
                              {task.estimatedMinutes}m
                            </span>
                            {task.dueAt ? (
                              <span className="font-mono text-[11px]">
                                Due {task.dueAt.slice(0, 10)}
                              </span>
                            ) : null}
                            <Badge
                              variant={PRIORITY_VARIANT[task.priority]}
                              className="text-[10px] capitalize px-2 py-0"
                            >
                              {task.priority}
                            </Badge>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {!isCompleted ? (
                          <Button variant="soft" size="sm" asChild>
                            <Link
                              href={`/focus?taskId=${encodeURIComponent(task.id)}`}
                            >
                              <Play className="h-3.5 w-3.5" />
                              Start Focus
                            </Link>
                          </Button>
                        ) : null}
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => openEditTask(task)}
                          aria-label={`Edit ${task.title}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <ConfirmDialog
                          title="Delete this task?"
                          description="This permanently removes the task from your planner."
                          confirmLabel="Delete"
                          variant="destructive"
                          onConfirm={() => handleDeleteTask(task.id)}
                          trigger={
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="text-destructive hover:bg-destructive-soft hover:text-destructive"
                              aria-label={`Delete ${task.title}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          }
                        />
                      </div>
                    </Card>
                  );
                })}
              </div>
            )
          ) : view === "kanban" ? (
            <KanbanBoard
              tasks={filteredTasks}
              onMoveTask={handleMoveTask}
              onEditTask={openEditTask}
              onAddInColumn={(status) => openCreateTask(status)}
            />
          ) : (
            <CalendarView
              tasks={filteredTasks}
              timezone={initialData.timezone}
              onEditTask={openEditTask}
              onAddTaskOnDate={(dateKey) => openCreateTask("todo", dateKey)}
            />
          )}
        </TabsContent>

        {/* GOALS TAB */}
        <TabsContent value="goals">
          <GoalsPanel
            goals={initialData.goals}
            onCreateGoal={openCreateGoal}
            onEditGoal={openEditGoal}
          />
        </TabsContent>
      </Tabs>

      {/* Modals */}
      <GoalFormModal
        key={editingGoal?.id || "new-goal"}
        open={goalModalOpen}
        onOpenChange={setGoalModalOpen}
        goal={editingGoal}
        subjects={initialData.subjects}
      />
      <TaskFormModal
        key={editingTask?.id || `new-task-${defaultTaskStatus}-${defaultTaskDueDate}`}
        open={taskModalOpen}
        onOpenChange={setTaskModalOpen}
        task={editingTask}
        subjects={initialData.subjects}
        goals={initialData.goals}
        defaultStatus={defaultTaskStatus}
        defaultDueDate={defaultTaskDueDate}
      />
    </div>
  );
}
