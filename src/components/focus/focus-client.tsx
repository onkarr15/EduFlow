"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  Bell,
  BellOff,
  Check,
  CheckCircle2,
  ChevronDown,
  Coffee,
  History,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  SlidersHorizontal,
  Square,
  Timer,
  Volume2,
  VolumeX,
} from "lucide-react";
import { toast } from "sonner";
import {
  finishFocusSession,
  saveFocusSettings,
  startFocusSession,
} from "@/actions/focus";
import { FadeIn } from "@/components/shared/motion-primitives";
import { PageHeader } from "@/components/shared/page-header";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CircularProgress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ambientSound,
  playCompletionAlarm,
  sendBrowserNotification,
} from "@/lib/focus/ambient";
import {
  calculateElapsedMs,
  calculateRemainingMs,
  formatCountdownMs,
  isBreakSession,
  loadPersistedTimerState,
  persistTimerState,
} from "@/lib/focus/timer";
import { cn } from "@/lib/utils";
import type { SessionType } from "@/types/database";
import type {
  ActiveTimerState,
  FocusModeTab,
  FocusPageData,
} from "@/types/focus";

interface FocusClientProps {
  initialData: FocusPageData;
}

interface SetupDropdownOption {
  value: string;
  label: string;
  hint?: string;
  dotColor?: string;
}

function SetupDropdown({
  id,
  value,
  disabled,
  onChange,
  options,
}: {
  id: string;
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
  options: SetupDropdownOption[];
}) {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value) ?? options[0];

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
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "flex h-10 w-full items-center justify-between gap-2 rounded-lg border bg-card px-3 text-left text-sm text-foreground shadow-xs transition-colors hover:border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer",
          open ? "border-primary ring-2 ring-ring/40" : "border-input"
        )}
      >
        <span className="inline-flex min-w-0 items-center gap-2">
          {selected?.dotColor ? (
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: selected.dotColor }}
              aria-hidden="true"
            />
          ) : null}
          <span className="truncate leading-none">{selected?.label}</span>
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150",
            open && "rotate-180 text-primary"
          )}
          aria-hidden="true"
        />
      </button>

      {open && !disabled ? (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 max-h-60 overflow-y-auto rounded-xl border border-border bg-popover p-1.5 shadow-lg"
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
                <span className="inline-flex shrink-0 items-center gap-1.5">
                  {opt.hint ? (
                    <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                      {opt.hint}
                    </span>
                  ) : null}
                  {isSelected ? (
                    <Check
                      className="h-3.5 w-3.5 text-primary"
                      aria-hidden="true"
                    />
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

export function FocusClient({ initialData }: FocusClientProps) {
  const initialTask = initialData.initialTaskId
    ? initialData.tasks.find((t) => t.id === initialData.initialTaskId) ?? null
    : null;

  const [mode, setMode] = React.useState<FocusModeTab>(
    initialTask ? "task" : "pomodoro"
  );
  const [pomodoroPhase, setPomodoroPhase] = React.useState<
    "pomodoro" | "short_break" | "long_break"
  >("pomodoro");
  const [focusMins, setFocusMins] = React.useState(
    initialData.settings.focusDurationMinutes
  );
  const [shortBreakMins, setShortBreakMins] = React.useState(
    initialData.settings.shortBreakMinutes
  );
  const [longBreakMins, setLongBreakMins] = React.useState(
    initialData.settings.longBreakMinutes
  );
  const [customMins, setCustomMins] = React.useState(45);
  const [selectedTaskId, setSelectedTaskId] = React.useState<string>(
    initialTask?.id ?? ""
  );
  const [selectedSubjectId, setSelectedSubjectId] = React.useState<string>(
    initialTask?.subjectId ?? ""
  );

  // Active timestamp-based timer state (persisted across refreshes!)
  const [activeTimer, setActiveTimer] =
    React.useState<ActiveTimerState | null>(null);
  const [remainingMs, setRemainingMs] = React.useState(
    initialData.settings.focusDurationMinutes * 60_000
  );
  const [fullscreen, setFullscreen] = React.useState(false);
  const [ambientEnabled, setAmbientEnabled] = React.useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(false);
  const [showSettings, setShowSettings] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const completingRef = React.useRef(false);

  // Compute configured target duration in minutes when idle
  const configuredMinutes = React.useMemo(() => {
    if (mode === "pomodoro") {
      if (pomodoroPhase === "short_break") return shortBreakMins;
      if (pomodoroPhase === "long_break") return longBreakMins;
      return focusMins;
    }
    if (mode === "custom") return Math.max(1, Math.min(480, customMins));
    if (mode === "task") {
      const task = initialData.tasks.find((t) => t.id === selectedTaskId);
      return task?.estimatedMinutes || focusMins;
    }
    return focusMins;
  }, [
    mode,
    pomodoroPhase,
    focusMins,
    shortBreakMins,
    longBreakMins,
    customMins,
    selectedTaskId,
    initialData.tasks,
  ]);

  const sendCompletionNotification = React.useCallback(
    (title: string, body: string) => {
      playCompletionAlarm(5);
      toast.success(`${title} — ${body}`, { duration: 6000 });
      if (notificationsEnabled) {
        sendBrowserNotification(title, body);
      }
    },
    [notificationsEnabled]
  );

  const finalizeSession = React.useCallback(
    async (
      timer: ActiveTimerState,
      status: "completed" | "abandoned"
    ) => {
      if (completingRef.current) return;
      completingRef.current = true;
      setSubmitting(true);

      const nowMs = Date.now();
      const elapsedMs = calculateElapsedMs(timer, nowMs);
      const actualMinutes = elapsedMs / 60_000;
      const plannedMinutes = timer.targetDurationMs / 60_000;

      // Clear local active timer & ambient sound immediately
      persistTimerState(null);
      setActiveTimer(null);
      if (ambientEnabled) {
        ambientSound.stop();
        setAmbientEnabled(false);
      }

      if (initialData.authenticated) {
        const res = await finishFocusSession({
          sessionId: timer.sessionId,
          sessionType: timer.sessionType,
          plannedMinutes,
          actualMinutes,
          taskId: timer.taskId,
          subjectId: timer.subjectId,
          startedAtIso: new Date(timer.startedAt).toISOString(),
          endedAtIso: new Date(nowMs).toISOString(),
          status,
        });

        if (!res.success) {
          toast.error(res.error || "Failed to save session.");
        } else if (status === "completed") {
          sendCompletionNotification(
            timer.isBreak ? "Break finished!" : "Focus session complete!",
            timer.isBreak
              ? "Ready to start your next study block?"
              : `Logged ${Math.round(res.data?.savedMinutes ?? actualMinutes)} min to your analytics.`
          );
        } else {
          toast.info(
            timer.isBreak
              ? "Break ended."
              : `Session ended (${Math.round(res.data?.savedMinutes ?? actualMinutes)} min saved).`
          );
        }
      } else if (status === "completed") {
        sendCompletionNotification(
          timer.isBreak ? "Break finished!" : "Focus session complete!",
          "Sign in to save study sessions to Supabase."
        );
      }

      completingRef.current = false;
      setSubmitting(false);
    },
    [ambientEnabled, initialData.authenticated, sendCompletionNotification]
  );

  // Restore persisted active timer on mount (handles refresh recovery)
  React.useEffect(() => {
    const saved = loadPersistedTimerState();
    if (!saved) return;
    const raf = window.requestAnimationFrame(() => {
      setActiveTimer(saved);
      setRemainingMs(calculateRemainingMs(saved, Date.now()));
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  // Stop ambient sound on unmount
  React.useEffect(() => {
    return () => ambientSound.stop();
  }, []);

  // Timestamp-based ticker + visibilitychange recalculation
  React.useEffect(() => {
    if (!activeTimer) return;

    const syncFromTimestamp = () => {
      const rem = calculateRemainingMs(activeTimer, Date.now());
      setRemainingMs(rem);
      if (rem <= 0 && !activeTimer.pausedAt && !completingRef.current) {
        void finalizeSession(activeTimer, "completed");
      }
    };

    syncFromTimestamp();
    const interval = activeTimer.pausedAt
      ? null
      : window.setInterval(syncFromTimestamp, 500);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        syncFromTimestamp();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      if (interval !== null) window.clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [activeTimer, finalizeSession]);

  const handleStart = async () => {
    if (activeTimer) {
      toast.info("A focus session is already active.");
      return;
    }

    const sessionType: SessionType =
      mode === "pomodoro"
        ? pomodoroPhase
        : mode === "custom"
          ? "custom"
          : "deep_work";

    const isBreak = isBreakSession(sessionType);
    const task =
      !isBreak && selectedTaskId
        ? initialData.tasks.find((t) => t.id === selectedTaskId) ?? null
        : null;
    const subjectId = isBreak
      ? null
      : task?.subjectId || selectedSubjectId || null;
    const subject = subjectId
      ? initialData.subjects.find((s) => s.id === subjectId) ?? null
      : null;

    const nowMs = Date.now();
    const targetDurationMs = Math.max(1, configuredMinutes) * 60_000;
    let sessionId: string | null = null;

    if (initialData.authenticated) {
      setSubmitting(true);
      const res = await startFocusSession({
        sessionType,
        plannedMinutes: configuredMinutes,
        taskId: task?.id ?? null,
        subjectId,
        startedAtIso: new Date(nowMs).toISOString(),
      });
      setSubmitting(false);

      if (!res.success) {
        toast.error(res.error || "Could not start focus session.");
        return;
      }
      sessionId = res.data?.sessionId ?? null;
    }

    const nextTimer: ActiveTimerState = {
      sessionId,
      sessionType,
      taskId: task?.id ?? null,
      taskTitle: task?.title ?? null,
      subjectId,
      subjectName: subject?.name ?? null,
      startedAt: nowMs,
      pausedAt: null,
      accumulatedPauseMs: 0,
      targetDurationMs,
      endedAt: null,
      isBreak,
    };

    persistTimerState(nextTimer);
    setActiveTimer(nextTimer);
    setRemainingMs(targetDurationMs);
    toast.success(isBreak ? "Break started." : "Focus session started!");
  };

  const handlePause = () => {
    if (!activeTimer || activeTimer.pausedAt) return;
    const updated: ActiveTimerState = {
      ...activeTimer,
      pausedAt: Date.now(),
    };
    persistTimerState(updated);
    setActiveTimer(updated);
  };

  const handleResume = () => {
    if (!activeTimer || !activeTimer.pausedAt) return;
    const pauseDelta = Math.max(0, Date.now() - activeTimer.pausedAt);
    const updated: ActiveTimerState = {
      ...activeTimer,
      pausedAt: null,
      accumulatedPauseMs: activeTimer.accumulatedPauseMs + pauseDelta,
    };
    persistTimerState(updated);
    setActiveTimer(updated);
  };

  const handleToggleAmbient = () => {
    if (ambientEnabled) {
      ambientSound.stop();
      setAmbientEnabled(false);
    } else {
      ambientSound.start(0.06);
      setAmbientEnabled(true);
      toast.info("Gentle ambient sound enabled.");
    }
  };

  const handleRequestNotifications = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      toast.info(
        "Browser notifications are unavailable. In-app alerts will be used instead."
      );
      return;
    }

    if (notificationsEnabled) {
      setNotificationsEnabled(false);
      return;
    }

    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      setNotificationsEnabled(true);
      toast.success("Browser notifications enabled.");
    } else {
      toast.info(
        "Permission declined. EduFlow will show in-app alerts when timers finish."
      );
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!initialData.authenticated) {
      toast.success("Timer durations updated for this session.");
      setShowSettings(false);
      return;
    }
    const res = await saveFocusSettings({
      focusDurationMinutes: focusMins,
      shortBreakMinutes: shortBreakMins,
      longBreakMinutes: longBreakMins,
      sessionsBeforeLongBreak: initialData.settings.sessionsBeforeLongBreak,
      autoStartBreaks: initialData.settings.autoStartBreaks,
      autoStartFocus: initialData.settings.autoStartFocus,
      soundEnabled: ambientEnabled,
    });
    if (res.success) {
      toast.success("Focus preferences saved.");
      setShowSettings(false);
    } else {
      toast.error(res.error || "Could not save settings.");
    }
  };

  const displayRemainingMs = activeTimer
    ? remainingMs
    : configuredMinutes * 60_000;
  const displayProgressPct = activeTimer
    ? Math.round(
        (calculateElapsedMs(activeTimer) / activeTimer.targetDurationMs) * 100
      )
    : 0;

  const activeTaskLabel = activeTimer
    ? activeTimer.taskTitle
    : initialData.tasks.find((t) => t.id === selectedTaskId)?.title ?? null;

  const activeSubjectLabel = activeTimer
    ? activeTimer.subjectName
    : initialData.subjects.find((s) => s.id === selectedSubjectId)?.name ?? null;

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
          badge="Focus Mode"
          title="Deep Focus Timer"
          description="Timestamp-accurate study sessions that survive refreshes, tab switches, and device sleep."
          actions={
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={handleRequestNotifications}
              >
                {notificationsEnabled ? (
                  <Bell className="h-4 w-4 text-accent" />
                ) : (
                  <BellOff className="h-4 w-4" />
                )}
                {notificationsEnabled ? "Alerts On" : "Enable Alerts"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowSettings((prev) => !prev)}
              >
                <SlidersHorizontal className="h-4 w-4" />
                Durations
              </Button>
              <Button
                variant="soft"
                size="sm"
                onClick={() => setFullscreen(true)}
              >
                <Maximize2 className="h-4 w-4" />
                Distraction-Free
              </Button>
            </>
          }
        />
      </FadeIn>

      {/* Main Timer Surface */}
      <div
        className={cn(
          fullscreen
            ? "fixed inset-0 z-50 flex flex-col items-center justify-center bg-background p-6 overflow-y-auto"
            : "grid gap-6 lg:grid-cols-12"
        )}
      >
        {fullscreen ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,var(--primary-soft),transparent)] opacity-80"
          />
        ) : null}

        {fullscreen ? (
          <div className="absolute right-5 top-5 flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleToggleAmbient}
              aria-label="Toggle ambient sound"
            >
              {ambientEnabled ? (
                <Volume2 className="h-4 w-4 text-accent" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
              {ambientEnabled ? "Sound On" : "Sound Off"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setFullscreen(false)}
            >
              <Minimize2 className="h-4 w-4" />
              Exit Focus Mode
            </Button>
          </div>
        ) : null}

        {/* Timer Card */}
        <Card
          className={cn(
            "flex flex-col items-center justify-center p-6 sm:p-10 text-center",
            fullscreen ? "w-full max-w-xl border-primary/20 shadow-lg" : "lg:col-span-7"
          )}
        >
          {/* Mode Tabs (hidden when active or fullscreen) */}
          {!activeTimer && !fullscreen ? (
            <Tabs
              value={mode}
              onValueChange={(v) => setMode(v as FocusModeTab)}
              className="mb-6 w-full max-w-md"
            >
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="pomodoro" className="text-xs">
                  Pomodoro
                </TabsTrigger>
                <TabsTrigger value="custom" className="text-xs">
                  Custom
                </TabsTrigger>
                <TabsTrigger value="task" className="text-xs">
                  Task
                </TabsTrigger>
                <TabsTrigger value="free" className="text-xs">
                  Free
                </TabsTrigger>
              </TabsList>
            </Tabs>
          ) : null}

          {/* Pomodoro Phase Selector */}
          {mode === "pomodoro" && !activeTimer && !fullscreen ? (
            <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
              {(
                [
                  { id: "pomodoro", label: `Study ${focusMins}m`, icon: Timer },
                  { id: "short_break", label: `Short Break ${shortBreakMins}m`, icon: Coffee },
                  { id: "long_break", label: `Long Break ${longBreakMins}m`, icon: Coffee },
                ] as const
              ).map((phase) => {
                const Icon = phase.icon;
                return (
                  <Button
                    key={phase.id}
                    variant={pomodoroPhase === phase.id ? "soft" : "ghost"}
                    size="sm"
                    onClick={() => setPomodoroPhase(phase.id)}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {phase.label}
                  </Button>
                );
              })}
            </div>
          ) : null}

          {/* Selected Context Badges */}
          <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
            <Badge
              variant={activeTimer?.isBreak ? "accent" : "default"}
              className="capitalize"
            >
              {activeTimer
                ? activeTimer.sessionType.replace("_", " ")
                : `${configuredMinutes}m target`}
            </Badge>
            {activeTaskLabel ? (
              <Badge variant="outline" className="max-w-[260px] truncate">
                {activeTaskLabel}
              </Badge>
            ) : null}
            {activeSubjectLabel ? (
              <Badge variant="secondary">{activeSubjectLabel}</Badge>
            ) : null}
          </div>

          {/* Circular Progress Countdown */}
          <div className="my-4">
            <CircularProgress
              value={displayProgressPct}
              size={fullscreen ? 260 : 228}
              strokeWidth={11}
              indicatorClassName={
                activeTimer?.isBreak
                  ? "stroke-accent"
                  : activeTimer?.pausedAt
                    ? "stroke-warning"
                    : "stroke-primary"
              }
            >
              <div className="space-y-1 text-center">
                <p
                  className={cn(
                    "font-mono font-bold tracking-tight text-foreground tabular-nums",
                    fullscreen ? "text-5xl sm:text-6xl" : "text-4xl sm:text-5xl"
                  )}
                >
                  {formatCountdownMs(displayRemainingMs)}
                </p>
                <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                  {activeTimer
                    ? activeTimer.pausedAt
                      ? "Paused"
                      : activeTimer.isBreak
                        ? "Break Time"
                        : "Deep Focus"
                    : "Ready"}
                </p>
              </div>
            </CircularProgress>
          </div>

          {/* Controls */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {!activeTimer ? (
              <Button size="lg" onClick={handleStart} disabled={submitting}>
                <Play className="h-4.5 w-4.5" />
                Start Session
              </Button>
            ) : (
              <>
                {activeTimer.pausedAt ? (
                  <Button size="lg" onClick={handleResume}>
                    <Play className="h-4.5 w-4.5" />
                    Resume
                  </Button>
                ) : (
                  <Button size="lg" variant="secondary" onClick={handlePause}>
                    <Pause className="h-4.5 w-4.5" />
                    Pause
                  </Button>
                )}
                <Button
                  size="lg"
                  variant="outline"
                  disabled={submitting}
                  onClick={() => void finalizeSession(activeTimer, "abandoned")}
                >
                  <Square className="h-4 w-4" />
                  End Session
                </Button>
              </>
            )}
          </div>

          {activeTimer?.isBreak ? (
            <p className="mt-4 text-xs text-muted-foreground">
              Break time is not counted toward study hours or streaks.
            </p>
          ) : null}
        </Card>

        {/* Session Setup Panel (hidden in fullscreen) */}
        {!fullscreen ? (
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Session Setup</CardTitle>
              <CardDescription>
                Link a planner task, pick a subject, or set a custom duration.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {mode === "custom" ? (
                <div className="space-y-1.5">
                  <Label htmlFor="focus-custom-mins">
                    Custom duration (minutes)
                  </Label>
                  <Input
                    id="focus-custom-mins"
                    type="number"
                    min={1}
                    max={480}
                    value={customMins}
                    disabled={Boolean(activeTimer)}
                    onChange={(e) =>
                      setCustomMins(Math.max(1, Number(e.target.value) || 25))
                    }
                  />
                </div>
              ) : null}

              <div className="space-y-2">
                <Label htmlFor="focus-task-select">
                  Associated task (optional)
                </Label>
                <SetupDropdown
                  id="focus-task-select"
                  value={selectedTaskId}
                  disabled={Boolean(activeTimer)}
                  onChange={(id) => {
                    setSelectedTaskId(id);
                    const found = initialData.tasks.find((t) => t.id === id);
                    if (found?.subjectId) setSelectedSubjectId(found.subjectId);
                  }}
                  options={[
                    { value: "", label: "Free focus (no task)" },
                    ...initialData.tasks.map((t) => ({
                      value: t.id,
                      label: t.title,
                      hint: `${t.estimatedMinutes}m`,
                    })),
                  ]}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="focus-subject-select">Subject (optional)</Label>
                <SetupDropdown
                  id="focus-subject-select"
                  value={selectedSubjectId}
                  disabled={Boolean(activeTimer)}
                  onChange={setSelectedSubjectId}
                  options={[
                    { value: "", label: "General study" },
                    ...initialData.subjects.map((s) => ({
                      value: s.id,
                      label: s.name,
                      dotColor: s.color,
                    })),
                  ]}
                />
              </div>

              {showSettings ? (
                <form
                  onSubmit={handleSaveSettings}
                  className="space-y-3 rounded-xl border border-dashed border-border bg-muted/40 p-4"
                >
                  <p className="text-xs font-semibold text-foreground">
                    Pomodoro Durations (minutes)
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <Label htmlFor="set-focus" className="text-[11px]">
                        Focus
                      </Label>
                      <Input
                        id="set-focus"
                        type="number"
                        min={5}
                        max={180}
                        value={focusMins}
                        onChange={(e) =>
                          setFocusMins(Number(e.target.value) || 25)
                        }
                        className="h-9"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="set-short" className="text-[11px]">
                        Short
                      </Label>
                      <Input
                        id="set-short"
                        type="number"
                        min={1}
                        max={60}
                        value={shortBreakMins}
                        onChange={(e) =>
                          setShortBreakMins(Number(e.target.value) || 5)
                        }
                        className="h-9"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="set-long" className="text-[11px]">
                        Long
                      </Label>
                      <Input
                        id="set-long"
                        type="number"
                        min={5}
                        max={90}
                        value={longBreakMins}
                        onChange={(e) =>
                          setLongBreakMins(Number(e.target.value) || 15)
                        }
                        className="h-9"
                      />
                    </div>
                  </div>
                  <Button type="submit" size="sm" className="w-full">
                    Save Durations
                  </Button>
                </form>
              ) : null}
            </CardContent>
          </Card>
        ) : null}
      </div>

      {/* Session History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-4.5 w-4.5 text-primary" />
            Session History
          </CardTitle>
          <CardDescription>
            Recent focus and break sessions recorded in Supabase.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {initialData.history.length === 0 ? (
            <EmptyState
              icon={Timer}
              title="No sessions recorded yet"
              description="Complete your first focus session to start tracking deep work history and streaks."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
                    <th className="pb-3 font-medium">Date</th>
                    <th className="pb-3 font-medium">Task</th>
                    <th className="pb-3 font-medium">Subject</th>
                    <th className="pb-3 font-medium">Type</th>
                    <th className="pb-3 font-medium">Duration</th>
                    <th className="pb-3 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {initialData.history.map((session) => (
                    <tr key={session.id} className="hover:bg-muted/35">
                      <td className="py-3 font-mono text-xs text-muted-foreground">
                        {new Date(session.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </td>
                      <td className="py-3 font-medium text-foreground">
                        {session.taskTitle || "Free focus"}
                      </td>
                      <td className="py-3 text-muted-foreground">
                        {session.subjectName ? (
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{
                                backgroundColor:
                                  session.subjectColor || "var(--primary)",
                              }}
                            />
                            {session.subjectName}
                          </span>
                        ) : (
                          "General"
                        )}
                      </td>
                      <td className="py-3 capitalize text-xs text-muted-foreground">
                        {session.sessionType.replace("_", " ")}
                      </td>
                      <td className="py-3 font-mono text-xs text-foreground">
                        {Math.round(session.durationMinutes)}m /{" "}
                        {Math.round(session.plannedMinutes)}m
                      </td>
                      <td className="py-3 text-right">
                        <Badge
                          variant={
                            session.status === "completed"
                              ? "success"
                              : session.status === "in_progress"
                                ? "default"
                                : "muted"
                          }
                          className="capitalize text-[10px]"
                        >
                          {session.status === "completed" ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : null}
                          {session.status.replace("_", " ")}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
