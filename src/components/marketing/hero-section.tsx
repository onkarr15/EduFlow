"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  Bell,
  Check,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Target,
  Timer,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CircularProgress, Progress } from "@/components/ui/progress";
import {
  playCompletionAlarm,
  sendBrowserNotification,
} from "@/lib/focus/ambient";
import { cn } from "@/lib/utils";

interface PreviewTask {
  id: string;
  title: string;
  subject: string;
  duration: string;
  done: boolean;
}

const INITIAL_TASKS: PreviewTask[] = [
  {
    id: "t1",
    title: "Revise Linear Algebra notes",
    subject: "Mathematics",
    duration: "45m",
    done: true,
  },
  {
    id: "t2",
    title: "Draft Operating Systems lab",
    subject: "Computer Science",
    duration: "60m",
    done: false,
  },
  {
    id: "t3",
    title: "Practice Organic Chemistry deck",
    subject: "Chemistry",
    duration: "30m",
    done: false,
  },
];

const PRESET_DURATIONS = {
  focus: 25,
  short: 5,
  long: 15,
} as const;

type HeroTimerMode = keyof typeof PRESET_DURATIONS;

const MODE_LABELS: Record<HeroTimerMode, string> = {
  focus: "Focus",
  short: "Short",
  long: "Long",
};

export function HeroSection() {
  const [tasks, setTasks] = React.useState<PreviewTask[]>(INITIAL_TASKS);
  const [timerMode, setTimerMode] = React.useState<HeroTimerMode>("focus");
  const [durations, setDurations] = React.useState<Record<HeroTimerMode, number>>({
    ...PRESET_DURATIONS,
  });
  const [secondsLeft, setSecondsLeft] = React.useState(
    PRESET_DURATIONS.focus * 60
  );
  const [running, setRunning] = React.useState(false);

  const totalSeconds = durations[timerMode] * 60;

  React.useEffect(() => {
    if (!running) return;
    if (secondsLeft <= 0) {
      const title =
        timerMode === "focus"
          ? "Pomodoro focus session complete!"
          : "Break finished!";
      const body =
        timerMode === "focus"
          ? `Great job completing ${durations[timerMode]} minutes of focus.`
          : "Ready to start your next focus session?";

      playCompletionAlarm(5);
      sendBrowserNotification(title, body);
      toast.success(`${title} ${body}`, { duration: 6000 });

      const raf = window.requestAnimationFrame(() => {
        setRunning(false);
        setSecondsLeft(totalSeconds);
      });
      return () => window.cancelAnimationFrame(raf);
    }

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, secondsLeft, totalSeconds, timerMode, durations]);

  const handleToggleRun = async () => {
    if (
      !running &&
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "default"
    ) {
      try {
        await Notification.requestPermission();
      } catch {
        // Ignore if denied or blocked
      }
    }
    setRunning((prev) => !prev);
  };

  const handleModeChange = (nextMode: HeroTimerMode) => {
    setRunning(false);
    setTimerMode(nextMode);
    setSecondsLeft(durations[nextMode] * 60);
  };

  const updateDuration = (nextMinutes: number) => {
    const clamped = Math.max(1, Math.min(180, Math.round(nextMinutes)));
    setRunning(false);
    setDurations((prev) => ({ ...prev, [timerMode]: clamped }));
    setSecondsLeft(clamped * 60);
  };

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    );
  };

  const completedCount = tasks.filter((t) => t.done).length;
  const completionPct = Math.round((completedCount / tasks.length) * 100);
  const timerPct =
    totalSeconds > 0
      ? Math.round(((totalSeconds - secondsLeft) / totalSeconds) * 100)
      : 0;
  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  return (
    <section className="relative overflow-hidden">
      {/* Subtle Editorial Dark Grid + Warm Gold Corner Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-grid-subtle [mask-image:radial-gradient(ellipse_80%_70%_at_50%_20%,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 -z-10 h-[520px] w-[520px] rounded-full bg-primary/6 blur-[120px]"
      />

      <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 sm:pt-16 lg:px-8 lg:pb-24 lg:pt-20">
        {/* Centered Editorial Hero Copy */}
        <div className="mx-auto max-w-4xl text-center">
          <div
            data-hero-reveal
            className="mb-6 inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary"
          >
            <span className="h-px w-8 bg-primary/70" aria-hidden="true" />
            <span>Smart Student Productivity Platform</span>
            <span className="h-px w-8 bg-primary/70" aria-hidden="true" />
          </div>

          <h1
            data-hero-reveal
            className="font-display text-4xl font-extrabold uppercase tracking-tight text-foreground sm:text-6xl lg:text-[4.5rem] leading-[0.98]"
          >
            <span className="block">Your Goals.</span>
            <span className="block text-primary">Your Focus.</span>
            <span className="block text-stroke-editorial">Your Progress.</span>
          </h1>

          <p
            data-hero-reveal
            className="mx-auto mt-5 max-w-2xl text-sm text-muted-foreground text-balance leading-relaxed sm:text-base lg:text-lg"
          >
            Everything you need to plan smarter, study consistently, and achieve
            your academic goals — all in one place.
          </p>

          <div
            data-hero-reveal
            className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center"
          >
            <Button size="lg" asChild className="w-full sm:w-auto">
              <Link href="/signup">
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              variant="outline"
              size="lg"
              asChild
              className="w-full sm:w-auto"
            >
              <Link href="/features">Explore Features</Link>
            </Button>
          </div>

          <p
            data-hero-reveal
            className="mt-4 text-xs text-muted-foreground"
          >
            Interactive preview below — try toggling tasks or starting the
            focus timer.
          </p>
        </div>

        {/* Interactive Dashboard Preview Composition */}
        <div
          data-hero-reveal
          className="relative mx-auto mt-12 max-w-5xl sm:mt-16"
        >
          {/* Floating Desktop Badge — Top Left */}
          <motion.div
            aria-hidden="true"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            className="hidden lg:flex absolute -left-8 -top-11 z-20 items-center gap-2.5 rounded-2xl border border-border bg-card px-4 py-2.5 shadow-md"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Flame className="h-4 w-4" />
            </span>
            <div className="leading-tight">
              <p className="text-xs font-semibold text-foreground">
                14-day streak
              </p>
              <p className="text-[11px] text-muted-foreground">Study consistency</p>
            </div>
          </motion.div>

          {/* Floating Desktop Badge — Bottom Right */}
          <motion.div
            aria-hidden="true"
            animate={{ y: [0, 6, 0] }}
            transition={{
              duration: 5.2,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.4,
            }}
            className="hidden lg:flex absolute -right-6 -bottom-5 z-20 items-center gap-2.5 rounded-2xl border border-border bg-card px-4 py-2.5 shadow-md"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-secondary-soft text-secondary">
              <Target className="h-4 w-4" />
            </span>
            <div className="leading-tight">
              <p className="text-xs font-semibold text-foreground">
                Weekly goal: 82%
              </p>
              <p className="text-[11px] text-muted-foreground">
                On track this week
              </p>
            </div>
          </motion.div>

          {/* Main Dashboard Frame */}
          <div className="rounded-2xl border border-border bg-card/85 p-2.5 shadow-lg sm:rounded-3xl sm:p-4">
            {/* Window Chrome */}
            <div className="mb-3 flex items-center justify-between px-2 pt-1">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-destructive/60" />
                <span className="h-2.5 w-2.5 rounded-full bg-warning/60" />
                <span className="h-2.5 w-2.5 rounded-full bg-success/60" />
              </div>
              <span className="font-mono text-[11px] text-muted-foreground">
                eduflow.app/dashboard
              </span>
              <Badge variant="muted" className="text-[10px] px-2 py-0">
                Interactive Preview
              </Badge>
            </div>

            {/* Inner Workspace Grid (clean 3-column layout from md+ up, equal height cards) */}
            <div className="grid items-stretch gap-3 rounded-xl border border-border bg-background p-3 sm:gap-4 sm:rounded-2xl sm:p-5 md:grid-cols-12">
              {/* Task Preview Column */}
              <Card className="flex flex-col p-4 sm:p-5 md:col-span-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Today&apos;s Plan
                    </p>
                    <p className="mt-0.5 font-display text-sm font-semibold text-foreground">
                      {completedCount} of {tasks.length} tasks done
                    </p>
                  </div>
                  <Badge variant="success" className="font-mono text-[11px]">
                    {completionPct}%
                  </Badge>
                </div>

                <Progress
                  value={completionPct}
                  className="mt-3"
                  indicatorClassName="bg-accent"
                />

                <ul className="mt-4 space-y-2.5">
                  {tasks.map((task) => (
                    <li key={task.id}>
                      <button
                        type="button"
                        onClick={() => toggleTask(task.id)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer",
                          task.done
                            ? "border-accent/30 bg-accent-soft/50"
                            : "border-border bg-card hover:border-primary/30"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                            task.done
                              ? "border-accent bg-accent text-accent-foreground"
                              : "border-border bg-background"
                          )}
                        >
                          {task.done ? (
                            <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                          ) : null}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p
                            className={cn(
                              "text-xs font-medium truncate sm:text-sm",
                              task.done
                                ? "text-muted-foreground line-through"
                                : "text-foreground"
                            )}
                          >
                            {task.title}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {task.subject}
                          </p>
                        </div>
                        <span className="font-mono text-[11px] text-muted-foreground shrink-0">
                          {task.duration}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </Card>

              {/* Focus Timer Column */}
              <Card className="flex flex-col items-center justify-between p-4 text-center sm:p-5 md:col-span-4">
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    <Timer className="h-3.5 w-3.5 text-primary" />
                    Pomodoro
                  </span>
                  <div className="inline-flex rounded-lg bg-muted p-0.5">
                    {(Object.keys(MODE_LABELS) as HeroTimerMode[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => handleModeChange(m)}
                        className={cn(
                          "rounded-md px-2 py-0.5 text-[10px] font-medium transition-colors cursor-pointer",
                          timerMode === m
                            ? "bg-card text-foreground shadow-xs"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {MODE_LABELS[m]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="my-3.5">
                  <CircularProgress
                    value={timerPct > 0 ? timerPct : 65}
                    size={126}
                    strokeWidth={9}
                    indicatorClassName={
                      running
                        ? timerMode === "focus"
                          ? "stroke-accent"
                          : "stroke-secondary"
                        : "stroke-primary"
                    }
                  >
                    <div className="text-center">
                      <p className="font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums">
                        {minutes}:{seconds}
                      </p>
                      <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                        {running
                          ? timerMode === "focus"
                            ? "Focusing"
                            : "Break"
                          : "Custom"}
                      </p>
                    </div>
                  </CircularProgress>
                </div>

                {/* Editable Duration Stepper */}
                <div className="mb-3 flex items-center justify-center gap-1.5">
                  <button
                    type="button"
                    disabled={running || durations[timerMode] <= 1}
                    onClick={() => updateDuration(durations[timerMode] - 5)}
                    aria-label="Decrease minutes by 5"
                    className="h-7 w-7 rounded-md border border-border bg-background text-xs font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-40 cursor-pointer"
                  >
                    −
                  </button>
                  <label className="sr-only" htmlFor="hero-pomodoro-mins">
                    Custom duration in minutes
                  </label>
                  <input
                    id="hero-pomodoro-mins"
                    type="number"
                    min={1}
                    max={180}
                    disabled={running}
                    value={durations[timerMode]}
                    onChange={(e) => {
                      const val = Number.parseInt(e.target.value, 10);
                      if (!Number.isNaN(val)) updateDuration(val);
                    }}
                    className="h-7 w-12 rounded-md border border-border bg-background px-1 text-center font-mono text-xs font-semibold tabular-nums text-foreground [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                  />
                  <span className="text-[11px] text-muted-foreground">min</span>
                  <button
                    type="button"
                    disabled={running || durations[timerMode] >= 180}
                    onClick={() => updateDuration(durations[timerMode] + 5)}
                    aria-label="Increase minutes by 5"
                    className="h-7 w-7 rounded-md border border-border bg-background text-xs font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-40 cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    onClick={() => void handleToggleRun()}
                  >
                    {running ? (
                      <>
                        <Pause className="h-3.5 w-3.5" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" />
                        Start
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    onClick={() => {
                      setRunning(false);
                      setSecondsLeft(totalSeconds);
                    }}
                    aria-label="Reset preview timer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => {
                      playCompletionAlarm(5);
                      toast.info("Playing 5-second completion sound preview.");
                    }}
                    aria-label="Test 5-second completion sound"
                    title="Test 5s alert sound"
                  >
                    <Bell className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </Card>

              {/* Progress Overview Column */}
              <Card className="flex flex-col justify-between p-4 sm:p-5 md:col-span-3">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Study Progress
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-foreground">
                  18.5 hrs
                </p>
                <p className="text-xs text-muted-foreground">
                  Weekly focus summary
                </p>

                <div className="mt-5 space-y-3.5">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-foreground font-medium">Math</span>
                      <span className="font-mono text-muted-foreground">82%</span>
                    </div>
                    <Progress value={82} indicatorClassName="bg-primary" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-foreground font-medium">CS</span>
                      <span className="font-mono text-muted-foreground">68%</span>
                    </div>
                    <Progress value={68} indicatorClassName="bg-secondary" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-foreground font-medium">Chem</span>
                      <span className="font-mono text-muted-foreground">54%</span>
                    </div>
                    <Progress value={54} indicatorClassName="bg-accent" />
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* Mobile Compact Highlights Row (replaces floating desktop badges) */}
          <div className="mt-3 grid grid-cols-2 gap-3 lg:hidden">
            <Card className="flex items-center gap-2.5 p-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                <Flame className="h-4 w-4" />
              </span>
              <div className="min-w-0 leading-tight">
                <p className="text-xs font-semibold text-foreground truncate">
                  14-day streak
                </p>
                <p className="text-[11px] text-muted-foreground">Consistency</p>
              </div>
            </Card>
            <Card className="flex items-center gap-2.5 p-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary-soft text-secondary">
                <Target className="h-4 w-4" />
              </span>
              <div className="min-w-0 leading-tight">
                <p className="text-xs font-semibold text-foreground truncate">
                  82% goal
                </p>
                <p className="text-[11px] text-muted-foreground">Weekly</p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
