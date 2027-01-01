"use client";

import Link from "next/link";
import { Monitor, Moon, ShieldCheck, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { FadeIn } from "@/components/shared/motion-primitives";
import { PageHeader } from "@/components/shared/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { useMounted } from "@/hooks/use-mounted";
import { cn } from "@/lib/utils";

const THEME_OPTIONS = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "system", label: "System", icon: Monitor },
] as const;

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();

  return (
    <div className="space-y-6">
      <FadeIn>
        <PageHeader
          badge="Workspace Preferences"
          title="Settings"
          description="Customize your EduFlow theme, display preferences, and notification defaults."
        />
      </FadeIn>

      <FadeIn delay={0.06} className="grid gap-6 lg:max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>
              Switch between light mode, deep-navy dark mode, or your system
              preference.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3">
              {THEME_OPTIONS.map((option) => {
                const Icon = option.icon;
                const active = mounted && theme === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setTheme(option.id)}
                    className={cn(
                      "flex flex-col items-center justify-center gap-2 rounded-xl border p-4 text-sm font-medium transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active
                        ? "border-primary bg-primary-soft text-primary shadow-xs"
                        : "border-border bg-background text-muted-foreground hover:border-primary/30 hover:text-foreground"
                    )}
                    aria-pressed={active}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notifications &amp; Accessibility</CardTitle>
            <CardDescription>
              Preference toggles prepared for backend persistence in later
              phases.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <Label htmlFor="pref-reminders">Study session reminders</Label>
                <p className="text-xs text-muted-foreground">
                  Receive prompts before scheduled focus blocks begin.
                </p>
              </div>
              <Switch id="pref-reminders" defaultChecked />
            </div>
            <Separator />
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <Label htmlFor="pref-digest">Weekly progress digest</Label>
                <p className="text-xs text-muted-foreground">
                  Summary of completed tasks and total focus hours.
                </p>
              </div>
              <Switch id="pref-digest" />
            </div>
            <Separator />
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <Label htmlFor="pref-compact">Compact sidebar default</Label>
                <p className="text-xs text-muted-foreground">
                  Start desktop sessions with the navigation rail collapsed.
                </p>
              </div>
              <Switch id="pref-compact" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-4.5 w-4.5 text-primary" />
              Privacy &amp; Legal
            </CardTitle>
            <CardDescription>
              Review how EduFlow collects, stores, and protects your study data,
              or manage your account information.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-3">
            <Link
              href="/privacy-policy"
              className="inline-flex h-9 items-center rounded-lg border border-border bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
            >
              Read Privacy Policy (v1.0)
            </Link>
            <Link
              href="/terms-and-conditions"
              className="inline-flex h-9 items-center rounded-lg border border-border bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
            >
              Read Terms &amp; Conditions (v1.0)
            </Link>
            <Link
              href="/profile"
              className="inline-flex h-9 items-center rounded-lg border border-border bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
            >
              Manage Profile &amp; Account
            </Link>
          </CardContent>
        </Card>
      </FadeIn>
    </div>
  );
}
