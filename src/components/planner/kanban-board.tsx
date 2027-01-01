"use client";

import * as React from "react";
import Link from "next/link";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  AlertTriangle,
  Clock,
  GripVertical,
  Pencil,
  Play,
  Plus,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { TaskStatus } from "@/types/database";
import type { PlannerTask } from "@/types/planner";

type KanbanStatus = "todo" | "in_progress" | "completed";

const COLUMNS: Array<{ id: KanbanStatus; label: string; accent: string }> = [
  { id: "todo", label: "To Do", accent: "bg-muted-foreground" },
  { id: "in_progress", label: "In Progress", accent: "bg-primary" },
  { id: "completed", label: "Completed", accent: "bg-accent" },
];

const PRIORITY_VARIANT: Record<
  PlannerTask["priority"],
  "muted" | "default" | "warning" | "destructive"
> = {
  low: "muted",
  medium: "default",
  high: "warning",
  urgent: "destructive",
};

function KanbanCardContent({
  task,
  onEdit,
  dragHandleProps,
  isOverlay = false,
}: {
  task: PlannerTask;
  onEdit: (task: PlannerTask) => void;
  dragHandleProps?: React.HTMLAttributes<HTMLButtonElement>;
  isOverlay?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card p-3.5 shadow-xs transition-all",
        isOverlay ? "rotate-1 shadow-lg ring-2 ring-primary/40" : "hover:border-primary/35"
      )}
    >
      <div className="flex items-start gap-2">
        <button
          type="button"
          className="mt-0.5 cursor-grab text-muted-foreground hover:text-foreground active:cursor-grabbing touch-none"
          aria-label={`Drag ${task.title}`}
          {...dragHandleProps}
        >
          <GripVertical className="h-4 w-4" />
        </button>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <p
              className={cn(
                "text-sm font-medium leading-snug",
                task.status === "completed"
                  ? "text-muted-foreground line-through"
                  : "text-foreground"
              )}
            >
              {task.title}
            </p>
            <Button
              variant="ghost"
              size="icon-sm"
              className="h-6 w-6 shrink-0"
              onClick={() => onEdit(task)}
              aria-label={`Edit ${task.title}`}
            >
              <Pencil className="h-3 w-3" />
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
            {task.subjectName ? (
              <span className="inline-flex items-center gap-1">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{
                    backgroundColor: task.subjectColor || "var(--primary)",
                  }}
                />
                {task.subjectName}
              </span>
            ) : null}
            <Badge
              variant={PRIORITY_VARIANT[task.priority]}
              className="text-[10px] capitalize px-1.5 py-0"
            >
              {task.priority}
            </Badge>
            <span className="inline-flex items-center gap-0.5 font-mono">
              <Clock className="h-3 w-3" />
              {task.estimatedMinutes}m
            </span>
          </div>

          {task.isOverdue ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-destructive">
              <AlertTriangle className="h-3 w-3" />
              Overdue
            </span>
          ) : null}

          {task.status !== "completed" ? (
            <Button
              variant="soft"
              size="sm"
              asChild
              className="h-7 w-full text-xs"
            >
              <Link href={`/focus?taskId=${encodeURIComponent(task.id)}`}>
                <Play className="h-3 w-3" />
                Start Focus
              </Link>
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function DraggableTaskCard({
  task,
  onEdit,
}: {
  task: PlannerTask;
  onEdit: (task: PlannerTask) => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: task.id,
    data: { task },
  });

  return (
    <div ref={setNodeRef} className={cn(isDragging && "opacity-35")}>
      <KanbanCardContent
        task={task}
        onEdit={onEdit}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </div>
  );
}

function KanbanColumn({
  id,
  label,
  accent,
  tasks,
  onEdit,
  onAddInColumn,
}: {
  id: KanbanStatus;
  label: string;
  accent: string;
  tasks: PlannerTask[];
  onEdit: (task: PlannerTask) => void;
  onAddInColumn: (status: KanbanStatus) => void;
}) {
  const { isOver, setNodeRef } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex min-h-[280px] flex-col rounded-2xl border bg-muted/35 p-3 transition-colors",
        isOver ? "border-primary bg-primary-soft/35" : "border-border"
      )}
    >
      <div className="mb-3 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className={cn("h-2.5 w-2.5 rounded-full", accent)} />
          <h3 className="font-display text-sm font-semibold text-foreground">
            {label}
          </h3>
          <span className="rounded-full bg-card px-2 py-0.5 font-mono text-[11px] text-muted-foreground border border-border">
            {tasks.length}
          </span>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          className="h-7 w-7"
          onClick={() => onAddInColumn(id)}
          aria-label={`Add task to ${label}`}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex-1 space-y-2.5">
        {tasks.length === 0 ? (
          <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-border text-xs text-muted-foreground">
            Drop tasks here
          </div>
        ) : (
          tasks.map((task) => (
            <DraggableTaskCard key={task.id} task={task} onEdit={onEdit} />
          ))
        )}
      </div>
    </div>
  );
}

interface KanbanBoardProps {
  tasks: PlannerTask[];
  onMoveTask: (taskId: string, nextStatus: TaskStatus) => void;
  onEditTask: (task: PlannerTask) => void;
  onAddInColumn: (status: KanbanStatus) => void;
}

export function KanbanBoard({
  tasks,
  onMoveTask,
  onEditTask,
  onAddInColumn,
}: KanbanBoardProps) {
  const [activeTask, setActiveTask] = React.useState<PlannerTask | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const found = tasks.find((t) => t.id === event.active.id);
    setActiveTask(found ?? null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const targetStatus = over.id as KanbanStatus;
    if (!COLUMNS.some((col) => col.id === targetStatus)) return;

    const task = tasks.find((t) => t.id === active.id);
    if (!task || task.status === targetStatus) return;

    onMoveTask(task.id, targetStatus);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="grid gap-4 lg:grid-cols-3">
        {COLUMNS.map((col) => (
          <KanbanColumn
            key={col.id}
            id={col.id}
            label={col.label}
            accent={col.accent}
            tasks={tasks.filter((t) => t.status === col.id)}
            onEdit={onEditTask}
            onAddInColumn={onAddInColumn}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask ? (
          <KanbanCardContent task={activeTask} onEdit={() => {}} isOverlay />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
