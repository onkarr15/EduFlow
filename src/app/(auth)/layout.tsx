import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      {/* Left Brand Panel (Desktop) — Obsidian & Champagne Gold Editorial Surface */}
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-border bg-card p-10 text-card-foreground lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-primary/10 blur-3xl"
        />
        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-primary/55 bg-primary-soft text-primary">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 12.5C6.5 7 9.5 7 12 12C14.5 17 17.5 17 20 11.5"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="19.5" cy="7.5" r="2" fill="currentColor" />
              </svg>
            </span>
            <span className="font-display text-[17px] font-bold uppercase tracking-[0.06em] text-foreground">
              Edu<span className="text-primary">Flow</span>
            </span>
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-4">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
            <span className="h-px w-6 bg-primary/70" />
            Workspace
          </div>
          <h2 className="font-display text-3xl font-bold leading-tight tracking-tight text-foreground">
            {siteConfig.tagline}
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Your dedicated workspace for smart study planning, deep focus
            sessions, structured notes, and measurable academic growth.
          </p>
        </div>

        <p className="relative z-10 text-xs text-muted-foreground">
          {siteConfig.category}
        </p>
      </div>

      {/* Right Form Column */}
      <div className="flex flex-col">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6">
          <div className="lg:hidden">
            <BrandLogo href="/" />
          </div>
          <Button variant="ghost" size="sm" asChild className="hidden lg:inline-flex">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
              Back to home
            </Link>
          </Button>
          <ThemeToggle />
        </div>

        <div className="flex flex-1 items-center justify-center px-4 pb-12 pt-4 sm:px-6">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
}
