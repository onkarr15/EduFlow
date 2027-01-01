"use client";

import * as React from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function parseIsoDate(value?: string): Date | null {
  if (!value) return null;
  const parts = value.slice(0, 10).split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  const [y, m, d] = parts;
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
    return null;
  }
  return dt;
}

function formatDisplayDate(value: string): string {
  const dt = parseIsoDate(value);
  if (!dt) return "";
  return dt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function buildMonthGrid(year: number, month: number) {
  const firstDay = new Date(year, month, 1);
  const startWeekday = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const cells: Array<{ date: Date; inMonth: boolean }> = [];

  for (let i = startWeekday - 1; i >= 0; i--) {
    cells.push({
      date: new Date(year, month - 1, daysInPrevMonth - i),
      inMonth: false,
    });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({
      date: new Date(year, month, d),
      inMonth: true,
    });
  }

  const remaining = 42 - cells.length;
  for (let d = 1; d <= remaining; d++) {
    cells.push({
      date: new Date(year, month + 1, d),
      inMonth: false,
    });
  }

  return cells;
}

export interface DatePickerProps {
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (isoDate: string) => void;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
  align?: "left" | "right";
}

export function DatePicker({
  id,
  name,
  value,
  defaultValue = "",
  onChange,
  placeholder = "Select date",
  className,
  ariaLabel,
  align = "right",
}: DatePickerProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const selectedIso = isControlled ? value : internalValue;

  const today = React.useMemo(() => new Date(), []);
  const todayIso = React.useMemo(() => toIsoDate(today), [today]);

  const [open, setOpen] = React.useState(false);
  const [viewYear, setViewYear] = React.useState(() => {
    const parsed = parseIsoDate(selectedIso);
    return parsed ? parsed.getFullYear() : today.getFullYear();
  });
  const [viewMonth, setViewMonth] = React.useState(() => {
    const parsed = parseIsoDate(selectedIso);
    return parsed ? parsed.getMonth() : today.getMonth();
  });

  const openCalendar = () => {
    const parsed = parseIsoDate(selectedIso) ?? today;
    setViewYear(parsed.getFullYear());
    setViewMonth(parsed.getMonth());
    setOpen((prev) => !prev);
  };

  const commitDate = (iso: string) => {
    if (!isControlled) {
      setInternalValue(iso);
    }
    onChange?.(iso);
    setOpen(false);
  };

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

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
        e.stopPropagation();
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [open]);

  const cells = React.useMemo(
    () => buildMonthGrid(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const displayText = formatDisplayDate(selectedIso);

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      {name ? <input type="hidden" name={name} value={selectedIso} /> : null}

      <button
        id={id}
        type="button"
        onClick={openCalendar}
        aria-label={ariaLabel || placeholder}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={cn(
          "flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-input bg-card px-3 text-sm shadow-xs transition-colors hover:border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background cursor-pointer",
          displayText ? "text-foreground" : "text-muted-foreground"
        )}
      >
        <span className="truncate leading-none">
          {displayText || placeholder}
        </span>
        <Calendar
          className="h-4 w-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Choose date"
          className={cn(
            "absolute top-[calc(100%+6px)] z-[100] w-[268px] rounded-xl border border-border bg-popover p-3 shadow-lg",
            align === "right" ? "right-0" : "left-0"
          )}
        >
          {/* Month navigation */}
          <div className="mb-2.5 flex items-center justify-between">
            <button
              type="button"
              onClick={prevMonth}
              aria-label="Previous month"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs font-semibold text-foreground">
              {MONTHS[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              onClick={nextMonth}
              aria-label="Next month"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Weekday labels */}
          <div className="mb-1 grid grid-cols-7 text-center">
            {WEEKDAYS.map((day) => (
              <span
                key={day}
                className="py-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground"
              >
                {day}
              </span>
            ))}
          </div>

          {/* Calendar days */}
          <div className="grid grid-cols-7 gap-0.5">
            {cells.map(({ date, inMonth }) => {
              const iso = toIsoDate(date);
              const isSelected = iso === selectedIso;
              const isToday = iso === todayIso;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => commitDate(iso)}
                  className={cn(
                    "flex h-8 w-full items-center justify-center rounded-lg text-xs transition-colors cursor-pointer",
                    isSelected
                      ? "bg-primary font-semibold text-primary-foreground"
                      : isToday
                        ? "border border-primary/50 font-semibold text-primary hover:bg-primary-soft"
                        : inMonth
                          ? "text-foreground hover:bg-muted"
                          : "text-muted-foreground/45 hover:bg-muted/60"
                  )}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>

          {/* Footer quick actions */}
          <div className="mt-2.5 flex items-center justify-between border-t border-border/70 pt-2">
            <button
              type="button"
              onClick={() => commitDate("")}
              className="rounded-md px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => commitDate(todayIso)}
              className="rounded-md bg-primary-soft px-2.5 py-1 text-[11px] font-semibold text-primary transition-colors hover:opacity-90 cursor-pointer"
            >
              Today
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
