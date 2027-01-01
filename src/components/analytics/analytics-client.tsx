"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertCircle,
  BarChart3,
  Calendar,
  CheckSquare,
  Flame,
  Lightbulb,
  Target,
  Timer,
  TrendingUp,
} from "lucide-react";
import { DashboardCard } from "@/components/shared/dashboard-card";
import {
  FadeIn,
  StaggerContainer,
  StaggerItem,
} from "@/components/shared/motion-primitives";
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
import { useMounted } from "@/hooks/use-mounted";
import { formatMinutesToHours } from "@/lib/date";
import { cn } from "@/lib/utils";
import type { AnalyticsData, AnalyticsRange } from "@/types/analytics";

interface AnalyticsClientProps {
  data: AnalyticsData;
}

const HEATMAP_CLASSES = [
  "bg-muted",
  "bg-primary/25",
  "bg-primary/45",
  "bg-primary/70",
  "bg-accent",
];

const RANGE_OPTIONS: Array<{ id: AnalyticsRange; label: string }> = [
  { id: "7d", label: "Last 7 days" },
  { id: "30d", label: "Last 30 days" },
  { id: "90d", label: "Last 90 days" },
  { id: "custom", label: "Custom" },
];

export function AnalyticsClient({ data }: AnalyticsClientProps) {
  const router = useRouter();
  const mounted = useMounted();
  const [fromInput, setFromInput] = React.useState(data.fromDate);
  const [toInput, setToInput] = React.useState(data.toDate);
  const [minStreakInput, setMinStreakInput] = React.useState(
    String(data.minStreakMinutes)
  );
  const [hoveredDay, setHoveredDay] = React.useState<{
    dateKey: string;
    minutes: number;
  } | null>(null);

  const navigateWithFilters = (
    range: AnalyticsRange,
    from?: string,
    to?: string,
    minStreak?: string
  ) => {
    const params = new URLSearchParams();
    params.set("range", range);
    if (range === "custom" && from && to) {
      params.set("from", from);
      params.set("to", to);
    }
    const threshold = Number.parseInt(minStreak ?? minStreakInput, 10);
    if (threshold >= 1 && threshold <= 240) {
      params.set("minStreak", String(threshold));
    }
    router.push(`/analytics?${params.toString()}`);
  };

  const hasDailyStudy = data.dailySeries.some((d) => d.minutes > 0);
  const hasMonthlyStudy = data.monthlySeries.some((m) => m.minutes > 0);

  return (
    <div className="space-y-6 lg:space-y-8">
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

      <FadeIn>
        <PageHeader
          badge={`Timezone: ${data.timezone}`}
          title="Analytics & Productivity"
          description="Accurate study time, streaks, subject distribution, and goal progress aggregated from completed focus sessions (breaks excluded)."
        />
      </FadeIn>

      {/* Date Range & Streak Threshold Controls */}
      <Card className="p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {RANGE_OPTIONS.map((opt) => (
              <Button
                key={opt.id}
                variant={data.range === opt.id ? "default" : "outline"}
                size="sm"
                onClick={() => navigateWithFilters(opt.id, fromInput, toInput)}
              >
                {opt.label}
              </Button>
            ))}
          </div>

          <div className="flex flex-wrap items-end gap-3">
            {data.range === "custom" ? (
              <>
                <div className="space-y-1">
                  <Label htmlFor="an-from" className="text-[11px]">
                    From
                  </Label>
                  <Input
                    id="an-from"
                    type="date"
                    value={fromInput}
                    onChange={(e) => setFromInput(e.target.value)}
                    className="h-9 w-36 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="an-to" className="text-[11px]">
                    To
                  </Label>
                  <Input
                    id="an-to"
                    type="date"
                    value={toInput}
                    onChange={(e) => setToInput(e.target.value)}
                    className="h-9 w-36 text-xs"
                  />
                </div>
              </>
            ) : null}

            <div className="space-y-1">
              <Label htmlFor="an-streak-min" className="text-[11px]">
                Min streak (min/day)
              </Label>
              <Input
                id="an-streak-min"
                type="number"
                min={1}
                max={240}
                value={minStreakInput}
                onChange={(e) => setMinStreakInput(e.target.value)}
                className="h-9 w-28 text-xs"
              />
            </div>

            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                navigateWithFilters(
                  data.range,
                  fromInput,
                  toInput,
                  minStreakInput
                )
              }
            >
              Apply
            </Button>
          </div>
        </div>
      </Card>

      {/* 1. Analytics Overview KPIs (8 real metrics) */}
      <StaggerContainer className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StaggerItem>
          <DashboardCard
            label="Total Study Hours"
            value={formatMinutesToHours(data.overview.totalMinutes)}
            icon={Timer}
            tone="primary"
          />
        </StaggerItem>
        <StaggerItem>
          <DashboardCard
            label="Today's Study Time"
            value={formatMinutesToHours(data.overview.todayMinutes)}
            icon={Calendar}
            tone="accent"
          />
        </StaggerItem>
        <StaggerItem>
          <DashboardCard
            label="Weekly Study Time"
            value={formatMinutesToHours(data.overview.weeklyMinutes)}
            icon={TrendingUp}
            tone="secondary"
          />
        </StaggerItem>
        <StaggerItem>
          <DashboardCard
            label="Monthly Study Time"
            value={formatMinutesToHours(data.overview.monthlyMinutes)}
            icon={BarChart3}
            tone="primary"
          />
        </StaggerItem>
        <StaggerItem>
          <DashboardCard
            label="Completed Tasks"
            value={String(data.overview.completedTasks)}
            icon={CheckSquare}
            tone="accent"
          />
        </StaggerItem>
        <StaggerItem>
          <DashboardCard
            label="Current Streak"
            value={`${data.overview.currentStreakDays}d`}
            icon={Flame}
            tone="secondary"
            description={`≥${data.minStreakMinutes}m/day threshold`}
          />
        </StaggerItem>
        <StaggerItem>
          <DashboardCard
            label="Longest Streak"
            value={`${data.overview.longestStreakDays}d`}
            icon={Flame}
            tone="neutral"
          />
        </StaggerItem>
        <StaggerItem>
          <DashboardCard
            label="Avg Daily Study"
            value={formatMinutesToHours(data.overview.averageDailyMinutes)}
            icon={Target}
            tone="primary"
            description="Selected range"
          />
        </StaggerItem>
      </StaggerContainer>

      {/* 2. Study Time Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Daily Study Hours Bar Chart */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Daily Study Hours</CardTitle>
            <CardDescription>
              {data.fromDate} to {data.toDate}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!hasDailyStudy ? (
              <EmptyState
                icon={BarChart3}
                title="No study sessions in this range"
                description="Complete a focus session to populate daily bar charts."
                className="min-h-[260px]"
              />
            ) : (
              <div className="h-[260px] w-full">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.dailySeries}
                      margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="var(--border)"
                      />
                      <XAxis
                        dataKey="label"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                        interval="preserveStartEnd"
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                        unit="h"
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--popover)",
                          border: "1px solid var(--border)",
                          borderRadius: "10px",
                          fontSize: "12px",
                        }}
                        formatter={(value) => [`${String(value)} hrs`, "Study"]}
                      />
                      <Bar
                        dataKey="hours"
                        fill="var(--primary)"
                        radius={[6, 6, 0, 0]}
                        maxBarSize={36}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : null}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Weekly Productivity Line Chart */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Weekly Productivity Trend</CardTitle>
            <CardDescription>Study hours grouped by week.</CardDescription>
          </CardHeader>
          <CardContent>
            {!hasDailyStudy ? (
              <EmptyState
                icon={TrendingUp}
                title="No trend data yet"
                description="Your weekly line trend will appear once sessions are logged."
                className="min-h-[260px]"
              />
            ) : (
              <div className="h-[260px] w-full">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={data.weeklySeries}
                      margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="var(--border)"
                      />
                      <XAxis
                        dataKey="weekLabel"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                        unit="h"
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--popover)",
                          border: "1px solid var(--border)",
                          borderRadius: "10px",
                          fontSize: "12px",
                        }}
                        formatter={(value) => [`${String(value)} hrs`, "Week"]}
                      />
                      <Line
                        type="monotone"
                        dataKey="hours"
                        stroke="var(--accent)"
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: "var(--accent)" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : null}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Monthly Trends */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Monthly Study Trends</CardTitle>
            <CardDescription>Last 6 active months.</CardDescription>
          </CardHeader>
          <CardContent>
            {!hasMonthlyStudy ? (
              <EmptyState
                icon={Calendar}
                title="No monthly history yet"
                description="Monthly totals build automatically over time."
                className="min-h-[230px]"
              />
            ) : (
              <div className="h-[230px] w-full">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.monthlySeries}
                      margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="var(--border)"
                      />
                      <XAxis
                        dataKey="monthLabel"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                        unit="h"
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--popover)",
                          border: "1px solid var(--border)",
                          borderRadius: "10px",
                          fontSize: "12px",
                        }}
                        formatter={(value) => [`${String(value)} hrs`, "Month"]}
                      />
                      <Bar
                        dataKey="hours"
                        fill="var(--secondary)"
                        radius={[6, 6, 0, 0]}
                        maxBarSize={42}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : null}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Subject Donut Chart */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Subject Share</CardTitle>
            <CardDescription>Distribution in range.</CardDescription>
          </CardHeader>
          <CardContent>
            {data.subjectRows.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border bg-muted/40 py-14 text-center text-xs text-muted-foreground">
                No subject sessions yet.
              </p>
            ) : (
              <div className="h-[230px] w-full">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.subjectRows}
                        dataKey="totalMinutes"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={48}
                        outerRadius={78}
                        paddingAngle={3}
                      >
                        {data.subjectRows.map((entry) => (
                          <Cell key={entry.id} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--popover)",
                          border: "1px solid var(--border)",
                          borderRadius: "10px",
                          fontSize: "12px",
                        }}
                        formatter={(value) => [
                          `${String(value)} min`,
                          "Study",
                        ]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : null}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Goal Completion Chart */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Goal Completion</CardTitle>
            <CardDescription>Progress across tracked goals.</CardDescription>
          </CardHeader>
          <CardContent>
            {data.goalCompletion.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border bg-muted/40 py-14 text-center text-xs text-muted-foreground">
                Create goals in Planner to track completion.
              </p>
            ) : (
              <div className="h-[230px] w-full">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.goalCompletion}
                      layout="vertical"
                      margin={{ top: 4, right: 16, left: 4, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        horizontal={false}
                        stroke="var(--border)"
                      />
                      <XAxis
                        type="number"
                        domain={[0, 100]}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                        unit="%"
                      />
                      <YAxis
                        type="category"
                        dataKey="title"
                        width={96}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: "var(--foreground)", fontSize: 11 }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--popover)",
                          border: "1px solid var(--border)",
                          borderRadius: "10px",
                          fontSize: "12px",
                        }}
                        formatter={(value) => [`${String(value)}%`, "Complete"]}
                      />
                      <Bar
                        dataKey="completionPct"
                        fill="var(--accent)"
                        radius={[0, 6, 6, 0]}
                        barSize={18}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : null}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 4. GitHub-style Study Activity Heatmap */}
      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Study Activity Heatmap</CardTitle>
            <CardDescription>
              Last 16 weeks of daily study duration ({data.timezone}).
            </CardDescription>
          </div>
          <Badge variant="outline" className="font-mono text-xs w-fit">
            {hoveredDay
              ? `${hoveredDay.dateKey}: ${formatMinutesToHours(hoveredDay.minutes)}`
              : "Hover a square for details"}
          </Badge>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto pb-2">
            <div className="inline-flex gap-1.5 min-w-[540px]">
              {data.heatmapWeeks.map((week, wIdx) => (
                <div key={`hw-${wIdx}`} className="flex flex-col gap-1.5">
                  {week.map((day) => (
                    <button
                      key={day.dateKey}
                      type="button"
                      onMouseEnter={() =>
                        setHoveredDay({
                          dateKey: day.dateKey,
                          minutes: day.minutes,
                        })
                      }
                      onFocus={() =>
                        setHoveredDay({
                          dateKey: day.dateKey,
                          minutes: day.minutes,
                        })
                      }
                      title={`${day.dateKey}: ${day.minutes} min`}
                      aria-label={`${day.dateKey}: ${day.minutes} minutes`}
                      className={cn(
                        "h-4.5 w-4.5 rounded-[4px] transition-transform hover:scale-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
                        HEATMAP_CLASSES[day.level]
                      )}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 flex items-center justify-end gap-1.5 text-[11px] text-muted-foreground">
            <span>Less</span>
            {HEATMAP_CLASSES.map((cls, i) => (
              <span key={i} className={cn("h-3 w-3 rounded-[3px]", cls)} />
            ))}
            <span>More</span>
          </div>
        </CardContent>
      </Card>

      {/* 3. Subject Analytics Table & 6. Productivity Insights */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader>
            <CardTitle>Subject Analytics</CardTitle>
            <CardDescription>
              Breakdown for {data.fromDate} to {data.toDate}.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.subjectRows.length === 0 ? (
              <EmptyState
                icon={BarChart3}
                title="No subject analytics yet"
                description="Log focus sessions linked to subjects to compare study hours and averages."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[540px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
                      <th className="pb-3 font-medium">Subject</th>
                      <th className="pb-3 font-medium">Hours</th>
                      <th className="pb-3 font-medium">Sessions</th>
                      <th className="pb-3 font-medium">Avg Session</th>
                      <th className="pb-3 font-medium">Tasks Done</th>
                      <th className="pb-3 font-medium text-right">Share</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {data.subjectRows.map((row) => (
                      <tr key={row.id} className="hover:bg-muted/35">
                        <td className="py-3 font-medium text-foreground">
                          <span className="inline-flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: row.color }}
                            />
                            {row.name}
                          </span>
                        </td>
                        <td className="py-3 font-mono text-xs">
                          {row.totalHours}h
                        </td>
                        <td className="py-3 font-mono text-xs">
                          {row.sessionCount}
                        </td>
                        <td className="py-3 font-mono text-xs">
                          {row.avgSessionMinutes}m
                        </td>
                        <td className="py-3 font-mono text-xs">
                          {row.completedTasks}
                        </td>
                        <td className="py-3 text-right font-mono text-xs text-primary">
                          {row.sharePct}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-4.5 w-4.5 text-warning" />
              Productivity Insights
            </CardTitle>
            <CardDescription>
              Facts computed directly from your recorded sessions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.insights.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border bg-muted/40 p-6 text-center text-xs text-muted-foreground">
                Log a few study sessions and goals to generate factual insights.
              </p>
            ) : (
              <ul className="space-y-3">
                {data.insights.map((insight) => (
                  <li
                    key={insight.id}
                    className="rounded-xl border border-border bg-background/60 p-3.5"
                  >
                    <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      {insight.label}
                    </p>
                    <p className="mt-1 font-display text-lg font-bold text-foreground">
                      {insight.value}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {insight.detail}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
