import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface DashboardCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  change?: string;
  trend?: "up" | "down" | "neutral";
  description?: string;
  progress?: number;
  tone?: "primary" | "secondary" | "accent" | "neutral";
  className?: string;
}

const TONE_STYLES: Record<
  NonNullable<DashboardCardProps["tone"]>,
  { iconBg: string; bar: string }
> = {
  primary: {
    iconBg: "bg-primary-soft text-primary",
    bar: "bg-sage",
  },
  secondary: {
    iconBg: "bg-highlight-soft text-[#7d632c] dark:text-highlight",
    bar: "bg-highlight",
  },
  accent: {
    iconBg: "bg-accent-soft text-accent",
    bar: "bg-accent",
  },
  neutral: {
    iconBg: "bg-muted text-muted-foreground",
    bar: "bg-primary",
  },
};

export function DashboardCard({
  label,
  value,
  icon: Icon,
  change,
  trend = "neutral",
  description,
  progress,
  tone = "primary",
  className,
}: DashboardCardProps) {
  const styles = TONE_STYLES[tone];

  return (
    <Card
      className={cn(
        "p-5 transition-all duration-200 hover:border-primary/25 hover:shadow-sm",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
          <p className="font-display text-2xl font-bold tracking-tight text-card-foreground sm:text-[26px]">
            {value}
          </p>
        </div>
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
            styles.iconBg
          )}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>

      {typeof progress === "number" ? (
        <div className="mt-4">
          <Progress value={progress} indicatorClassName={styles.bar} />
        </div>
      ) : null}

      {change || description ? (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {change ? (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 font-medium",
                trend === "up" && "text-success",
                trend === "down" && "text-destructive",
                trend === "neutral" && "text-muted-foreground"
              )}
            >
              {trend === "up" ? (
                <ArrowUpRight className="h-3.5 w-3.5" />
              ) : trend === "down" ? (
                <ArrowDownRight className="h-3.5 w-3.5" />
              ) : (
                <Minus className="h-3.5 w-3.5" />
              )}
              {change}
            </span>
          ) : null}
          {description ? (
            <span className="text-muted-foreground">{description}</span>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}
