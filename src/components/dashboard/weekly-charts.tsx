"use client";

import * as React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, Flame, PieChart as PieChartIcon } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { useMounted } from "@/hooks/use-mounted";
import { cn } from "@/lib/utils";
import type {
  StreakPreviewDay,
  SubjectDistributionPoint,
  WeeklyBarPoint,
} from "@/types/dashboard";

interface WeeklyChartsProps {
  weeklySeries: WeeklyBarPoint[];
  subjectDistribution: SubjectDistributionPoint[];
  streakPreview: StreakPreviewDay[];
  currentStreakDays: number;
}

const STREAK_LEVEL_CLASSES = [
  "bg-muted",
  "bg-primary/25",
  "bg-primary/45",
  "bg-primary/70",
  "bg-accent",
];

export function WeeklyCharts({
  weeklySeries,
  subjectDistribution,
  streakPreview,
  currentStreakDays,
}: WeeklyChartsProps) {
  const mounted = useMounted();
  const hasWeeklyData = weeklySeries.some((p) => p.minutes > 0);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Weekly Study Hours Bar Chart */}
      <Card className="lg:col-span-7">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-4.5 w-4.5 text-primary" />
            Weekly Study Hours
          </CardTitle>
          <CardDescription>
            Daily focus duration over the last 7 days in your timezone.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!hasWeeklyData ? (
            <EmptyState
              icon={BarChart3}
              title="No focus hours logged yet"
              description="Complete a focus session to see your daily study bar chart populate automatically."
              className="min-h-[240px]"
            />
          ) : (
            <div className="h-[240px] w-full min-w-0">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={weeklySeries}
                    margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="var(--border)"
                    />
                    <XAxis
                      dataKey="day"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                      unit="h"
                    />
                    <Tooltip
                      cursor={{ fill: "var(--muted)", opacity: 0.45 }}
                      contentStyle={{
                        backgroundColor: "var(--popover)",
                        border: "1px solid var(--border)",
                        borderRadius: "12px",
                        fontSize: "12px",
                        color: "var(--popover-foreground)",
                      }}
                      itemStyle={{ color: "var(--popover-foreground)" }}
                      labelStyle={{ color: "var(--popover-foreground)" }}
                      formatter={(value) => [`${String(value)} hrs`, "Focus"]}
                    />
                    <Bar
                      dataKey="hours"
                      fill="var(--primary)"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={42}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : null}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Subject-wise Distribution + Streak Preview */}
      <div className="space-y-6 lg:col-span-5">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChartIcon className="h-4.5 w-4.5 text-secondary" />
              Subject Distribution
            </CardTitle>
            <CardDescription>Last 7 days by subject.</CardDescription>
          </CardHeader>
          <CardContent>
            {subjectDistribution.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border bg-muted/40 px-4 py-8 text-center text-xs text-muted-foreground">
                No completed subject sessions yet.
              </p>
            ) : (
              <div className="flex flex-col items-center gap-4 sm:flex-row">
                <div className="h-[150px] w-[150px] shrink-0">
                  {mounted ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={subjectDistribution}
                          dataKey="minutes"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={42}
                          outerRadius={66}
                          paddingAngle={3}
                        >
                          {subjectDistribution.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "var(--popover)",
                            border: "1px solid var(--border)",
                            borderRadius: "10px",
                            fontSize: "12px",
                            color: "var(--popover-foreground)",
                          }}
                          itemStyle={{ color: "var(--popover-foreground)" }}
                          formatter={(value) => [
                            `${String(value)} min`,
                            "Study",
                          ]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : null}
                </div>
                <ul className="w-full space-y-2 text-xs">
                  {subjectDistribution.map((item) => (
                    <li
                      key={item.name}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="truncate font-medium text-foreground">
                          {item.name}
                        </span>
                      </span>
                      <span className="font-mono text-muted-foreground shrink-0">
                        {item.hours}h
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between gap-2 text-sm">
              <span className="inline-flex items-center gap-2">
                <Flame className="h-4 w-4 text-warning" />
                14-Day Streak Preview
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                {currentStreakDays} day{currentStreakDays === 1 ? "" : "s"}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-14">
              {streakPreview.map((day) => (
                <div
                  key={day.dateKey}
                  title={`${day.dateKey}: ${day.minutes}m`}
                  className={cn(
                    "aspect-square rounded-md transition-transform hover:scale-110",
                    STREAK_LEVEL_CLASSES[day.level]
                  )}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
