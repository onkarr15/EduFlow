import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  PlusCircle,
  ShieldCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { CtaSection } from "@/components/marketing/cta-section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata = {
  title: "Study Circle",
  description:
    "Stay accountable with private study groups, shared goals, weekly leaderboards, and challenges on EduFlow.",
};

const CREATE_STEPS = [
  {
    title: "Open your Study Circle workspace",
    description:
      "Sign in to EduFlow and navigate to Study Circle from the sidebar.",
  },
  {
    title: "Click Create Group",
    description:
      "Choose a clear group name (e.g. Finals Prep Squad) and add a short description.",
  },
  {
    title: "Set privacy & ownership",
    description:
      "Keep the group private (invite-only) or open. You are assigned the Owner role automatically.",
  },
  {
    title: "Invite classmates & launch a challenge",
    description:
      "Add friends by username, email, or a 7-day expiring link, then share goals or start a weekly challenge.",
  },
];

const JOIN_STEPS = [
  {
    title: "Get an invite or find a friend",
    description:
      "Receive a Study Circle invite link by email/message or search a classmate by username.",
  },
  {
    title: "Sign in or create your free account",
    description:
      "Log into EduFlow so your focus hours and goals stay securely linked to your profile.",
  },
  {
    title: "Accept the invitation",
    description:
      "Open the Friends or My Groups tab in Study Circle and accept your pending request.",
  },
  {
    title: "Configure privacy & start studying",
    description:
      "Choose what stats are visible (private notes and tasks always stay private) and opt into leaderboards if you like.",
  },
];

export default function StudyCircleOverviewPage() {
  return (
    <div className="pt-6 sm:pt-10">
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          {/* Copy */}
          <div className="space-y-5 lg:col-span-6">
            <Badge variant="secondary">Study Circle</Badge>
            <h1 className="font-display text-3xl font-bold tracking-tight text-foreground text-balance sm:text-5xl">
              Stay accountable with friends who share your goals
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed sm:text-base">
              Create private study groups, compare verified weekly focus
              consistency, run group challenges, and celebrate milestones
              together without noisy social feeds.
            </p>

            <ul className="space-y-3 text-sm text-foreground">
              {[
                "Private peer accountability rooms for courses and exams",
                "Friendly weekly & monthly focus leaderboards (opt-in only)",
                "Shared goals and challenges that reward consistency",
                "Granular privacy controls — private notes and tasks stay private",
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild>
                <Link href="/signup">
                  Join Study Circle
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/study-circle">Open App Workspace</Link>
              </Button>
            </div>
          </div>

          {/* Live Workspace Info Card (no demo data) */}
          <div className="lg:col-span-6">
            <Card className="p-6 sm:p-8 shadow-md space-y-5">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary-soft text-secondary">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-semibold text-foreground">
                    Your Real Study Groups Live Here
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Powered by your local PostgreSQL database
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-dashed border-border bg-muted/35 p-6 text-center space-y-2">
                <ShieldCheck
                  className="mx-auto h-7 w-7 text-accent"
                  aria-hidden="true"
                />
                <p className="text-sm font-semibold text-foreground">
                  No fabricated members or fake scores
                </p>
                <p className="mx-auto max-w-sm text-xs text-muted-foreground leading-relaxed">
                  Once you sign in and create or join a group, real members,
                  verified focus hours, shared goals, and challenges appear
                  inside your workspace.
                </p>
              </div>

              <Button variant="soft" size="sm" asChild className="w-full">
                <Link href="/study-circle">
                  Go to Study Circle Workspace
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </Card>
          </div>
        </div>
      </section>

      {/* Step-by-Step Guide: Create or Join a Study Circle */}
      <section className="border-y border-border bg-card/40 py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center space-y-3">
            <Badge variant="default">Getting Started</Badge>
            <h2 className="font-display text-3xl font-bold tracking-tight text-foreground text-balance sm:text-4xl">
              How to create or join a Study Circle
            </h2>
            <p className="text-sm text-muted-foreground text-balance leading-relaxed sm:text-base">
              Start your own accountability group in under a minute or accept an
              invite from a classmate.
            </p>
          </div>

          <div className="mt-10 grid items-stretch gap-6 lg:grid-cols-2">
            {/* Create Card */}
            <Card className="flex flex-col p-6 sm:p-7">
              <div className="flex items-center gap-3 pb-5 border-b border-border">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <PlusCircle className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-foreground">
                    Create a Study Circle
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    For group organizers and study leads
                  </p>
                </div>
              </div>

              <ol className="mt-5 flex-1 space-y-4">
                {CREATE_STEPS.map((step, index) => (
                  <li key={step.title} className="flex items-start gap-3.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold font-mono text-primary-foreground">
                      {index + 1}
                    </span>
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-sm font-semibold text-foreground">
                        {step.title}
                      </p>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-6 pt-5 border-t border-border">
                <Button size="sm" asChild className="w-full sm:w-auto">
                  <Link href="/study-circle">
                    Create a Group
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </Card>

            {/* Join Card */}
            <Card className="flex flex-col p-6 sm:p-7">
              <div className="flex items-center gap-3 pb-5 border-b border-border">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <UserPlus className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-foreground">
                    Join a Study Circle
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    For classmates accepting an invite
                  </p>
                </div>
              </div>

              <ol className="mt-5 flex-1 space-y-4">
                {JOIN_STEPS.map((step, index) => (
                  <li key={step.title} className="flex items-start gap-3.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold font-mono text-accent-foreground">
                      {index + 1}
                    </span>
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-sm font-semibold text-foreground">
                        {step.title}
                      </p>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-6 pt-5 border-t border-border">
                <Button
                  size="sm"
                  variant="outline"
                  asChild
                  className="w-full sm:w-auto"
                >
                  <Link href="/signup">
                    Sign Up to Join
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </section>

      <CtaSection />
    </div>
  );
}
