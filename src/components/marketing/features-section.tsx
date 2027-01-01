"use client";

import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarClock,
  FolderOpen,
  Timer,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const FEATURES = [
  {
    title: "Smart Planner",
    description: "Convert goals into actionable tasks.",
    detail:
      "Break semesters and exams into structured daily blocks with clear priorities.",
    icon: CalendarClock,
    href: "/planner",
    tone: "bg-primary-soft text-primary",
  },
  {
    title: "Focus Mode",
    description: "Concentrate using Pomodoro and custom timers.",
    detail:
      "Enter calm, distraction-free study intervals built for sustained deep work.",
    icon: Timer,
    href: "/focus",
    tone: "bg-accent-soft text-accent",
  },
  {
    title: "Analytics",
    description: "Track study hours, streaks and productivity.",
    detail:
      "Visualize trends across subjects and adjust your routine with confidence.",
    icon: BarChart3,
    href: "/analytics",
    tone: "bg-highlight-soft text-[#7d632c] dark:text-highlight",
  },
  {
    title: "Notes",
    description: "Organize academic notes.",
    detail:
      "Keep lecture outlines, summaries, and revision concepts neatly linked.",
    icon: BookOpen,
    href: "/notes",
    tone: "bg-primary-soft text-primary",
  },
  {
    title: "Resources",
    description: "Manage learning materials.",
    detail:
      "Centralize PDFs, syllabus files, and curated bookmarks in one place.",
    icon: FolderOpen,
    href: "/resources",
    tone: "bg-accent-soft text-accent",
  },
  {
    title: "Study Circle",
    description: "Collaborate and compete with friends.",
    detail:
      "Stay accountable with shared study sessions, streaks, and peer milestones.",
    icon: Users,
    href: "/study-circle",
    tone: "bg-highlight-soft text-[#7d632c] dark:text-highlight",
  },
];

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
    >
      <div data-reveal-heading className="mx-auto max-w-2xl text-center">
        <Badge variant="default">Platform Features</Badge>
        <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-foreground text-balance sm:text-4xl">
          Six focused tools working as one system
        </h2>
        <p className="mt-3 text-sm text-muted-foreground text-balance leading-relaxed sm:text-base">
          Stop switching between scattered apps. EduFlow brings planning,
          execution, and insight together in a calm student workspace.
        </p>
      </div>

      <div className="mt-12 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => {
          const Icon = feature.icon;
          return (
            <Link
              key={feature.title}
              href={feature.href}
              data-feature-card
              className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Card className="flex h-full flex-col p-6 transition-all duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-md">
                <div
                  className={cn(
                    "mb-4 flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105",
                    feature.tone
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-semibold text-foreground transition-colors group-hover:text-primary">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-sm font-medium text-foreground/85">
                  {feature.description}
                </p>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {feature.detail}
                </p>
                <div className="mt-auto pt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                  Explore {feature.title}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
