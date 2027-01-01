"use client";

import * as React from "react";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  CheckSquare,
  Flame,
  FolderOpen,
  ListTodo,
  Plus,
  Target,
  Timer,
  Trophy,
} from "lucide-react";
import {
  AddGoalModal,
  AddTaskModal,
} from "@/components/dashboard/quick-action-modals";
import { TodayStudyPlan } from "@/components/dashboard/today-study-plan";
import { WeeklyCharts } from "@/components/dashboard/weekly-charts";
import { DashboardCard } from "@/components/shared/dashboard-card";
import {
  FadeIn,
  StaggerContainer,
  StaggerItem,
} from "@/components/shared/motion-primitives";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { Progress } from "@/components/ui/progress";
import { useMounted } from "@/hooks/use-mounted";
import {
  formatDisplayDate,
  formatMinutesToHours,
  getGreetingForHour,
} from "@/lib/date";
import type { DashboardData, RecentActivityItem } from "@/types/dashboard";

interface DashboardClientProps {
  data: DashboardData;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "EF";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getActivityIcon(type: RecentActivityItem["type"]) {
  switch (type) {
    case "task_completed":
      return { icon: CheckCircle2, cls: "bg-accent-soft text-accent" };
    case "session_completed":
      return { icon: Timer, cls: "bg-primary-soft text-primary" };
    case "goal_created":
      return { icon: Target, cls: "bg-secondary-soft text-secondary" };
    case "achievement":
      return { icon: Trophy, cls: "bg-warning-soft text-warning" };
  }
}

export function DashboardClient({ data }: DashboardClientProps) {
  const mounted = useMounted();
  const [goalModalOpen, setGoalModalOpen] = React.useState(false);
  const [taskModalOpen, setTaskModalOpen] = React.useState(false);

  const localNow = mounted ? new Date() : null;
  const greeting = localNow
    ? getGreetingForHour(localNow.getHours())
    : data.greeting;
  const displayDate = localNow
    ? formatDisplayDate(
        Intl.DateTimeFormat().resolvedOptions().timeZone ||
          data.profile?.timezone ||
          "UTC",
        localNow
      )
    : data.displayDate;

  const firstName = data.profile?.fullName?.split(" ")[0] || "Student";
  const initials = getInitials(data.profile?.fullName || "Student");

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Error / Configuration Notice */}
      {data.error ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-warning/30 bg-warning-soft p-4 text-sm text-foreground sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-warning" />
            <span>{data.error}</span>
          </div>
          {!data.authenticated && data.configured ? (
            <Button size="sm" asChild className="shrink-0">
              <Link href="/login">Sign in</Link>
            </Button>
          ) : null}
        </div>
      ) : null}

      {/* 1. Welcome Section */}
      <FadeIn>
        <Card className="relative overflow-hidden border-primary/15 bg-gradient-to-br from-card via-card to-primary-soft/45 p-5 sm:p-6">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-start gap-4 min-w-0">
              <Avatar className="h-12 w-12 shrink-0 border-2 border-primary/20 sm:h-14 sm:w-14">
                {data.profile?.avatarUrl ? (
                  <AvatarImage
                    src={data.profile.avatarUrl}
                    alt={data.profile.fullName}
                  />
                ) : null}
                <AvatarFallback className="text-sm font-bold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="space-y-1 min-w-0">
                <p className="text-xs font-medium text-muted-foreground">
                  {displayDate}
                </p>
                <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {greeting}, {firstName}
                </h1>
                <p className="max-w-xl text-sm text-muted-foreground leading-relaxed">
                  {data.motivation}
                </p>
              </div>
            </div>

            {/* 6. Quick Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={() => setTaskModalOpen(true)}>
                <Plus className="h-4 w-4" />
                Add Task
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setGoalModalOpen(true)}
              >
                <Target className="h-4 w-4" />
                Add Goal
              </Button>
              <Button variant="soft" size="sm" asChild>
                <Link href="/focus">
                  <Timer className="h-4 w-4" />
                  Start Focus
                </Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/notes">
                  <BookOpen className="h-4 w-4" />
                  Add Note
                </Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/resources">
                  <FolderOpen className="h-4 w-4" />
                  Add Resource
                </Link>
              </Button>
            </div>
          </div>
        </Card>
      </FadeIn>

      {/* 2. Productivity Overview Cards (6 real metrics) */}
      <StaggerContainer className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StaggerItem>
          <DashboardCard
            label="Today's Study Hours"
            value={formatMinutesToHours(data.metrics.todayMinutes)}
            icon={Timer}
            tone="primary"
            description={
              data.metrics.todayMinutes === 0
                ? "Start a focus session today"
                : "Logged today"
            }
          />
        </StaggerItem>
        <StaggerItem>
          <DashboardCard
            label="Weekly Study Hours"
            value={formatMinutesToHours(data.metrics.weeklyMinutes)}
            icon={CalendarClock}
            tone="secondary"
            description="Last 7 days total"
          />
        </StaggerItem>
        <StaggerItem>
          <DashboardCard
            label="Current Study Streak"
            value={`${data.metrics.currentStreakDays} day${data.metrics.currentStreakDays === 1 ? "" : "s"}`}
            icon={Flame}
            tone="accent"
            description={`Best: ${data.metrics.longestStreakDays} day${data.metrics.longestStreakDays === 1 ? "" : "s"}`}
          />
        </StaggerItem>
        <StaggerItem>
          <DashboardCard
            label="Tasks Completed"
            value={String(data.metrics.tasksCompleted)}
            icon={CheckSquare}
            tone="accent"
            description="All-time completed"
          />
        </StaggerItem>
        <StaggerItem>
          <DashboardCard
            label="Pending Tasks"
            value={String(data.metrics.pendingTasks)}
            icon={ListTodo}
            tone="neutral"
            description="Todo & in progress"
          />
        </StaggerItem>
        <StaggerItem>
          <DashboardCard
            label="Active Goals"
            value={String(data.metrics.activeGoals)}
            icon={Target}
            tone="primary"
            description="Currently tracking"
          />
        </StaggerItem>
      </StaggerContainer>

      {/* 3. Today's Study Plan & 4. Goal Progress */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <TodayStudyPlan
            tasks={data.todayTasks}
            onAddTask={() => setTaskModalOpen(true)}
          />
        </div>

        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <Target className="h-4.5 w-4.5 text-secondary" />
                Active Goals
              </CardTitle>
              <CardDescription>
                Progress calculated from linked tasks and study time.
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setGoalModalOpen(true)}
            >
              <Plus className="h-3.5 w-3.5" />
              New
            </Button>
          </CardHeader>
          <CardContent>
            {data.activeGoals.length === 0 ? (
              <EmptyState
                icon={Target}
                title="No active goals yet"
                description="Set an academic goal to organize related tasks and visualize progress."
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setGoalModalOpen(true)}
                  >
                    Create Goal
                  </Button>
                }
              />
            ) : (
              <ul className="space-y-3.5">
                {data.activeGoals.map((goal) => (
                  <li
                    key={goal.id}
                    className="rounded-xl border border-border bg-background/60 p-3.5 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">
                          {goal.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {goal.completedTasks} / {goal.totalTasks} tasks
                          {goal.targetDate ? ` · Due ${goal.targetDate}` : ""}
                        </p>
                      </div>
                      <Badge variant="default" className="font-mono text-[11px]">
                        {goal.completionPct}%
                      </Badge>
                    </div>
                    <Progress
                      value={goal.completionPct}
                      indicatorClassName="bg-secondary"
                    />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 5. Weekly Activity Charts (Recharts) */}
      <WeeklyCharts
        weeklySeries={data.weeklySeries}
        subjectDistribution={data.subjectDistribution}
        streakPreview={data.streakPreview}
        currentStreakDays={data.metrics.currentStreakDays}
      />

      {/* 7. Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-4.5 w-4.5 text-accent" />
            Recent Activity
          </CardTitle>
          <CardDescription>
            Completed tasks, finished focus sessions, created goals, and
            milestones.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.recentActivity.length === 0 ? (
            <EmptyState
              icon={Activity}
              title="No recent activity yet"
              description="Once you complete tasks, log focus sessions, or create goals, your timeline will appear here."
            />
          ) : (
            <ul className="divide-y divide-border">
              {data.recentActivity.map((item) => {
                const { icon: Icon, cls } = getActivityIcon(item.type);
                return (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${cls}`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {item.title}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                      {new Date(item.timestamp).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Working Quick-Action Modals */}
      <AddGoalModal open={goalModalOpen} onOpenChange={setGoalModalOpen} />
      <AddTaskModal
        open={taskModalOpen}
        onOpenChange={setTaskModalOpen}
        subjects={data.subjects}
        goals={data.activeGoals}
      />
    </div>
  );
}
