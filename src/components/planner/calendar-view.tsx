"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDateKeyInTimezone } from "@/lib/date";
import { cn } from "@/lib/utils";
import type { PlannerTask } from "@/types/planner";

interface CalendarViewProps {
  tasks: PlannerTask[];
  timezone: string;
  onEditTask: (task: PlannerTask) => void;
  onAddTaskOnDate: (dateKey: string) => void;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function CalendarView({
  tasks,
  timezone,
  onEditTask,
  onAddTaskOnDate,
}: CalendarViewProps) {
  const [cursor, setCursor] = React.useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const todayKey = formatDateKeyInTimezone(new Date(), timezone);

  const firstDayOffset = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const tasksByDate = React.useMemo(() => {
    const map = new Map<string, PlannerTask[]>();
    for (const task of tasks) {
      if (!task.dueAt) continue;
      const key = formatDateKeyInTimezone(new Date(task.dueAt), timezone);
      const list = map.get(key) ?? [];
      list.push(task);
      map.set(key, list);
    }
    return map;
  }, [tasks, timezone]);

  const monthLabel = cursor.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const cells: Array<{ day: number | null; dateKey: string | null }> = [];
  for (let i = 0; i < firstDayOffset; i++) cells.push({ day: null, dateKey: null });
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    cells.push({ day: d, dateKey: key });
  }

  return (
    <Card className="p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="font-display text-base font-semibold text-foreground sm:text-lg">
          {monthLabel}
        </h3>
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const now = new Date();
              setCursor(new Date(now.getFullYear(), now.getMonth(), 1));
            }}
          >
            Today
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[640px]">
          <div className="grid grid-cols-7 gap-1.5 pb-2 text-center text-xs font-medium text-muted-foreground">
            {WEEKDAYS.map((wd) => (
              <div key={wd}>{wd}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {cells.map((cell, idx) => {
              if (!cell.day || !cell.dateKey) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="min-h-[96px] rounded-xl bg-muted/20"
                  />
                );
              }
              const dayTasks = tasksByDate.get(cell.dateKey) ?? [];
              const isToday = cell.dateKey === todayKey;

              return (
                <div
                  key={cell.dateKey}
                  className={cn(
                    "group flex min-h-[96px] flex-col rounded-xl border p-2 transition-colors",
                    isToday
                      ? "border-primary bg-primary-soft/25"
                      : "border-border bg-background/60"
                  )}
                >
                  <div className="mb-1.5 flex items-center justify-between">
                    <span
                      className={cn(
                        "inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-semibold",
                        isToday
                          ? "bg-primary text-primary-foreground"
                          : "text-foreground"
                      )}
                    >
                      {cell.day}
                    </span>
                    <button
                      type="button"
                      onClick={() => onAddTaskOnDate(cell.dateKey!)}
                      className="opacity-0 group-hover:opacity-100 rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-opacity cursor-pointer"
                      aria-label={`Add task on ${cell.dateKey}`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="space-y-1">
                    {dayTasks.slice(0, 3).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => onEditTask(t)}
                        className={cn(
                          "w-full truncate rounded-md px-1.5 py-1 text-left text-[11px] font-medium transition-colors cursor-pointer",
                          t.status === "completed"
                            ? "bg-accent-soft text-accent line-through"
                            : t.isOverdue
                              ? "bg-destructive-soft text-destructive"
                              : "bg-primary-soft text-primary hover:bg-primary/20"
                        )}
                      >
                        {t.title}
                      </button>
                    ))}
                    {dayTasks.length > 3 ? (
                      <p className="px-1 text-[10px] text-muted-foreground">
                        +{dayTasks.length - 3} more
                      </p>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Card>
  );
}
