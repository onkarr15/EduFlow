"use client";

import { ArrowRight, BarChart3, ListTodo, Timer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    step: "01",
    label: "PLAN",
    title: "Create academic goals and break them into tasks.",
    description:
      "Turn upcoming exams, projects, and weekly targets into realistic study blocks organized by subject and priority.",
    icon: ListTodo,
    tone: "bg-primary-soft text-primary",
  },
  {
    step: "02",
    label: "FOCUS",
    title: "Start a timer and complete your study sessions.",
    description:
      "Launch Pomodoro or custom deep-work sessions, stay free from distractions, and check off tasks as you finish.",
    icon: Timer,
    tone: "bg-accent-soft text-accent",
  },
  {
    step: "03",
    label: "TRACK",
    title: "Analyze progress and improve consistency.",
    description:
      "Review focus hours, streaks, and subject balance each week to build sustainable study momentum.",
    icon: BarChart3,
    tone: "bg-secondary-soft text-secondary",
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 border-y border-border bg-card/40 py-16 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div data-reveal-heading className="mx-auto max-w-2xl text-center">
          <Badge variant="secondary">How It Works</Badge>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-foreground text-balance sm:text-4xl">
            A simple rhythm built for real consistency
          </h2>
          <p className="mt-3 text-sm text-muted-foreground text-balance leading-relaxed sm:text-base">
            Three effortless stages take you from scattered deadlines to calm,
            measurable academic progress.
          </p>
        </div>

        {/* Vertical on mobile, horizontal 3-column flow on desktop */}
        <div className="relative mt-12 grid gap-6 md:grid-cols-3 md:gap-8">
          {/* Connecting Line (Desktop) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[16%] right-[16%] top-12 hidden h-px bg-gradient-to-r from-primary/30 via-accent/40 to-secondary/30 md:block"
          />

          {STEPS.map((item, index) => {
            const Icon = item.icon;
            return (
              <div key={item.label} data-step-card className="relative">
                <Card className="relative h-full p-6 transition-all duration-200 hover:border-primary/30 hover:shadow-sm">
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "flex h-12 w-12 items-center justify-center rounded-2xl",
                        item.tone
                      )}
                    >
                      <Icon className="h-5.5 w-5.5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-2xl font-bold text-muted-foreground/35">
                      {item.step}
                    </span>
                  </div>

                  <p className="mt-5 font-display text-xs font-bold uppercase tracking-[0.18em] text-primary">
                    {item.label}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </Card>

                {index < STEPS.length - 1 ? (
                  <div
                    aria-hidden="true"
                    className="flex justify-center py-2 text-muted-foreground/60 md:hidden"
                  >
                    <ArrowRight className="h-4 w-4 rotate-90" />
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
