"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CtaSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="relative overflow-hidden rounded-2xl border border-primary/30 bg-card px-6 py-14 text-center text-card-foreground shadow-md sm:px-12 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-primary/10 blur-3xl"
        />
        <div className="relative z-10 mx-auto max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary-soft px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            Ready to build your study rhythm?
          </div>

          <h2 className="font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl leading-tight">
            Start planning smarter with{" "}
            <span className="text-primary">EduFlow</span> today
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground leading-relaxed sm:text-base">
            Create your account in seconds and organize every course, focus
            session, and academic goal in one distraction-free workspace.
          </p>

          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Button size="lg" asChild>
              <Link href="/signup">
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/dashboard">Explore Workspace</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
