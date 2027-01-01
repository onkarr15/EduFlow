"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ChevronDown,
  FileText,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export const PRIVACY_POLICY_VERSION = "1.0";
export const PRIVACY_POLICY_LAST_UPDATED = "December 29, 2026";

const TOC_ITEMS = [
  { id: "introduction", label: "1. Introduction" },
  { id: "information-we-collect", label: "2. Information We Collect" },
  { id: "how-we-use", label: "3. How We Use Your Information" },
  { id: "how-we-store", label: "4. How We Store Your Information" },
  { id: "data-security", label: "5. Data Security" },
  { id: "cookies-storage", label: "6. Cookies and Browser Storage" },
  { id: "third-party-services", label: "7. Third-Party Services" },
  { id: "sharing-disclosure", label: "8. Sharing and Disclosure" },
  { id: "retention-deletion", label: "9. Data Retention and Deletion" },
  { id: "privacy-rights", label: "10. Your Privacy Rights and Choices" },
  { id: "childrens-privacy", label: "11. Children's Privacy" },
  { id: "international-transfers", label: "12. International Data Transfers" },
  { id: "policy-changes", label: "13. Changes to This Privacy Policy" },
  { id: "contact", label: "14. Contact Information" },
] as const;

function SectionHeading({
  id,
  number,
  title,
}: {
  id: string;
  number: string;
  title: string;
}) {
  return (
    <h2
      id={id}
      className="scroll-mt-24 font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
    >
      <span className="mr-2 text-primary">{number}.</span>
      {title}
    </h2>
  );
}

export function PrivacyPolicyContent() {
  const [mobileTocOpen, setMobileTocOpen] = React.useState(false);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to EduFlow Home
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="default" className="gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Privacy Policy
          </Badge>
          <Badge variant="muted" className="font-mono text-[11px]">
            Version {PRIVACY_POLICY_VERSION}
          </Badge>
          <Badge variant="muted" className="text-[11px]">
            Last updated: {PRIVACY_POLICY_LAST_UPDATED}
          </Badge>
        </div>

        <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          Privacy Policy
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          Understand how EduFlow collects, processes, stores, protects, and
          manages your personal and academic information.
        </p>

        {/* Draft / Administrator Notice */}
        <div
          role="note"
          className="flex items-start gap-3 rounded-xl border border-warning/35 bg-warning-soft/70 p-4 text-xs leading-relaxed text-foreground sm:text-sm"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-warning"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">
              Pre-publication notice — Administrator details required
            </p>
            <p className="mt-0.5 text-muted-foreground">
              This policy accurately describes EduFlow&apos;s current technical
              implementation. Bracketed items in Sections 9, 11, and 14 (such as
              organization name, official privacy email, retention duration, and
              age policy) must be completed by the administrator prior to public
              publication.
            </p>
          </div>
        </div>
      </div>

      <Separator className="my-10" />

      {/* Mobile Collapsible Table of Contents */}
      <div className="mb-8 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTocOpen((prev) => !prev)}
          aria-expanded={mobileTocOpen}
          className="flex w-full items-center justify-between rounded-xl border border-border bg-card px-4 py-3 text-sm font-semibold text-foreground cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" aria-hidden="true" />
            Table of Contents
          </span>
          <ChevronDown
            className={cn(
              "h-4 w-4 text-muted-foreground transition-transform duration-200",
              mobileTocOpen && "rotate-180"
            )}
            aria-hidden="true"
          />
        </button>
        {mobileTocOpen ? (
          <nav
            aria-label="Privacy Policy table of contents"
            className="mt-2 rounded-xl border border-border bg-card p-3"
          >
            <ul className="space-y-1">
              {TOC_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={() => setMobileTocOpen(false)}
                    className="block rounded-lg px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-10 lg:grid-cols-12">
        {/* Sticky Desktop TOC */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-2xl border border-border bg-card p-5 shadow-xs">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-primary">
              Contents
            </p>
            <nav aria-label="Privacy Policy table of contents">
              <ul className="space-y-1">
                {TOC_ITEMS.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="block rounded-lg px-2.5 py-1.5 text-[13px] leading-snug text-muted-foreground transition-colors hover:bg-primary-soft/60 hover:text-primary"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </aside>

        {/* Policy Document */}
        <article className="space-y-10 text-sm leading-relaxed text-foreground/90 sm:text-[15px] lg:col-span-9">
          {/* 1. Introduction */}
          <section className="space-y-3">
            <SectionHeading id="introduction" number="1" title="Introduction" />
            <p>
              <strong>EduFlow</strong> (&ldquo;EduFlow&rdquo;, &ldquo;we&rdquo;,
              &ldquo;our&rdquo;, or &ldquo;us&rdquo;) is a smart student
              productivity and study management web application designed to help
              learners organize academic goals, tasks, schedules, focus
              sessions, study notes, learning resources, and optional study
              groups.
            </p>
            <p>
              This Privacy Policy explains what information is collected when
              you visit EduFlow or create an account, how that information is
              used and stored, the safeguards currently implemented, and the
              choices available to you. It applies to both unauthenticated
              visitors browsing our public pages and registered users accessing
              the EduFlow workspace.
            </p>
          </section>

          <Separator />

          {/* 2. Information We Collect */}
          <section className="space-y-4">
            <SectionHeading
              id="information-we-collect"
              number="2"
              title="Information We Collect"
            />
            <p>
              Based on EduFlow&apos;s current implementation, we collect the
              following categories of information:
            </p>

            <div className="space-y-4 rounded-xl border border-border bg-card p-5">
              <div>
                <h3 className="font-display text-base font-semibold text-foreground">
                  A. Personal &amp; Account Information (User-Provided)
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
                  <li>Full name and optional username.</li>
                  <li>Email address used for authentication and account access.</li>
                  <li>
                    Password — stored exclusively as a cryptographic{" "}
                    <strong className="text-foreground">bcrypt</strong> hash
                    (cost factor 12), never in plaintext.
                  </li>
                  <li>
                    Optional profile details such as timezone and profile avatar
                    URL if provided.
                  </li>
                  <li>
                    Policy acknowledgement records stored in our audit log
                    (policy version and acceptance timestamp) when you register.
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-display text-base font-semibold text-foreground">
                  B. Academic &amp; Study Information (User-Provided)
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
                  <li>Subjects (names, colors, and optional descriptions).</li>
                  <li>Academic goals, target dates, priorities, and statuses.</li>
                  <li>
                    Study tasks, descriptions, estimated and actual durations,
                    priorities, due dates, subtasks, and completion timestamps.
                  </li>
                  <li>
                    Rich-text notes stored as structured JSON and plain text,
                    pinned state, and subject associations.
                  </li>
                  <li>
                    Resource library entries including titles, descriptions,
                    tags, folder associations, bookmarks, external URLs, YouTube
                    links, and uploaded files (PDF, document, text, or image
                    files up to 15 MB).
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-display text-base font-semibold text-foreground">
                  C. Productivity &amp; Focus Information (Generated Through Use)
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
                  <li>
                    Focus session records (session type, target duration, start,
                    pause, and end timestamps, accumulated paused seconds,
                    actual productive seconds, and completion status).
                  </li>
                  <li>
                    Custom Pomodoro preferences (focus, short break, long break,
                    daily goal minutes, and minimum streak threshold).
                  </li>
                  <li>
                    Calculated analytics derived from your stored sessions and
                    tasks (daily/weekly/monthly totals, subject distribution,
                    streaks, and goal completion percentages).
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-display text-base font-semibold text-foreground">
                  D. Collaboration Information (Optional — Study Circle)
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
                  <li>
                    Friendships, friend invitations, and study group memberships
                    and roles (owner, admin, member).
                  </li>
                  <li>
                    Study group names, descriptions, invitations, shared goals,
                    challenges, activity feeds, and opt-in leaderboard metrics.
                  </li>
                  <li>
                    Your chosen visibility settings (public, friends only, or
                    private) for profile, statistics, shared goals, and study
                    status.
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-display text-base font-semibold text-foreground">
                  E. Technical &amp; Session Information (Automatic)
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
                  <li>
                    Session identifier cookie (<code className="font-mono text-xs text-foreground">eduflow_session</code>)
                    stored as a SHA-256 hash in our database with an expiration
                    timestamp.
                  </li>
                  <li>
                    Standard HTTP request metadata processed by the hosting
                    server (such as request path, timestamp, and browser user
                    agent).
                  </li>
                  <li>
                    In-app notifications and security-relevant audit log events
                    (e.g., profile updates, password changes, account deletion,
                    and policy acknowledgements).
                  </li>
                </ul>
              </div>
            </div>
          </section>

          <Separator />

          {/* 3. How We Use Your Information */}
          <section className="space-y-3">
            <SectionHeading
              id="how-we-use"
              number="3"
              title="How We Use Your Information"
            />
            <p>We process your information solely to operate EduFlow:</p>
            <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
              <li>
                Creating, authenticating, and protecting your account and active
                sessions.
              </li>
              <li>
                Providing your personal workspace: Smart Planner, Academic
                Goals, Focus Mode timer, Analytics, Notes, and Resource Library.
              </li>
              <li>
                Calculating study durations, productivity trends, and streaks
                from legitimate focus sessions (break intervals are excluded).
              </li>
              <li>
                Enabling optional Study Circle collaboration, invitations,
                shared goals, challenges, and leaderboards according to your
                privacy settings.
              </li>
              <li>
                Delivering in-app notifications and optional browser
                notifications (only after you explicitly grant browser
                permission).
              </li>
              <li>
                Enforcing rate limits, validating uploads, preventing abuse, and
                maintaining application reliability and security.
              </li>
            </ul>
            <p className="text-muted-foreground">
              Optional features such as Study Circle participation, email
              invitations, and browser notifications are not required to use
              core personal planning, focus, analytics, notes, or resource
              features.
            </p>
          </section>

          <Separator />

          {/* 4. How We Store Your Information */}
          <section className="space-y-3">
            <SectionHeading
              id="how-we-store"
              number="4"
              title="How We Store Your Information"
            />
            <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
              <li>
                <strong className="text-foreground">Relational Database:</strong>{" "}
                Structured account, planning, focus, notes, resource metadata,
                collaboration, notification, and audit data are stored in a{" "}
                <strong className="text-foreground">PostgreSQL</strong> database
                accessed server-side via Prisma ORM.
              </li>
              <li>
                <strong className="text-foreground">Uploaded Files:</strong> In
                the current local deployment, uploaded resource files are stored
                in a private server directory outside the public web root,
                linked to your user account and served only through an
                authenticated download route.
              </li>
              <li>
                <strong className="text-foreground">Session Management:</strong>{" "}
                Sessions use cryptographically random tokens stored as SHA-256
                hashes in PostgreSQL with a 14-day expiration window.
              </li>
              <li>
                <strong className="text-foreground">Hosting Environment:</strong>{" "}
                In local development, data resides on the host machine&apos;s
                PostgreSQL instance. Production hosting and storage locations
                depend on the deployment infrastructure configured by the
                administrator.
              </li>
            </ul>
            <p className="text-xs text-muted-foreground">
              Note: EduFlow does not claim specific compliance certifications
              (such as SOC 2 or ISO 27001) or end-to-end encryption for stored
              database records.
            </p>
          </section>

          <Separator />

          {/* 5. Data Security */}
          <section className="space-y-3">
            <SectionHeading id="data-security" number="5" title="Data Security" />
            <p>EduFlow currently implements the following security safeguards:</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  title: "Password & Session Security",
                  desc: "Passwords hashed with bcrypt (cost 12); HTTP-only, SameSite=Lax session cookies (Secure in production); sessions rotated and revoked on password change.",
                },
                {
                  title: "Server-Side Access Control",
                  desc: "Protected routes guarded by Next.js Proxy and verified server-side against the authenticated database session. Client-supplied user IDs are never trusted.",
                },
                {
                  title: "Upload & Download Protection",
                  desc: "File size cap (15 MB), MIME & magic-byte validation, empty-file rejection, path-traversal confinement, ownership checks, and nosniff download headers.",
                },
                {
                  title: "Web & API Hardening",
                  desc: "Parameterized ORM queries, Zod input validation, rate limiting on auth and uploads, server-side focus duration capping, and HTTP security headers (CSP, X-Frame-Options, nosniff).",
                },
              ].map((item) => (
                <Card key={item.title} className="p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <Lock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    {item.title}
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {item.desc}
                  </p>
                </Card>
              ))}
            </div>
            <p className="text-muted-foreground">
              <strong>Planned improvements:</strong> Multi-instance distributed
              rate limiting (e.g., Redis or database-backed counters), stricter
              nonce-based Content-Security-Policy, and malware scanning for
              uploaded files in cloud production deployments. No internet-based
              application can guarantee absolute security.
            </p>
          </section>

          <Separator />

          {/* 6. Cookies and Browser Storage */}
          <section className="space-y-3">
            <SectionHeading
              id="cookies-storage"
              number="6"
              title="Cookies and Browser Storage"
            />
            <p>EduFlow uses only essential and functional browser technologies:</p>
            <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
              <li>
                <strong className="text-foreground">Authentication cookie:</strong>{" "}
                <code className="font-mono text-xs text-foreground">eduflow_session</code>{" "}
                (HTTP-only, essential) keeps you signed in and protects
                authenticated routes.
              </li>
              <li>
                <strong className="text-foreground">Local storage (theme):</strong>{" "}
                Stores your Light, Dark, or System appearance preference via{" "}
                <code className="font-mono text-xs text-foreground">next-themes</code>.
              </li>
              <li>
                <strong className="text-foreground">Local storage (active timer):</strong>{" "}
                Persists your active Focus Mode timer timestamps so refreshing
                or closing the browser tab recovers your session accurately.
              </li>
              <li>
                <strong className="text-foreground">Service worker cache (PWA):</strong>{" "}
                Caches public static assets and the offline fallback page only.
                Private <code className="font-mono text-xs text-foreground">/api/*</code>{" "}
                and authentication routes are explicitly excluded from caching.
              </li>
            </ul>
            <p className="text-muted-foreground">
              EduFlow does <strong>not</strong> use advertising cookies or
              third-party behavioral tracking cookies. You may manage or block
              cookies in your browser settings, though disabling the essential{" "}
              <code className="font-mono text-xs text-foreground">eduflow_session</code>{" "}
              cookie will prevent signing in to your workspace.
            </p>
          </section>

          <Separator />

          {/* 7. Third-Party Services */}
          <section className="space-y-3">
            <SectionHeading
              id="third-party-services"
              number="7"
              title="Third-Party Services"
            />
            <p>
              Depending on deployment configuration, EduFlow may interact with
              the following third-party services:
            </p>
            <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
              <li>
                <strong className="text-foreground">Google Fonts (build-time via Next.js):</strong>{" "}
                Typography (Inter, Fraunces, JetBrains Mono) is loaded and
                self-hosted by Next.js during build optimization.
              </li>
              <li>
                <strong className="text-foreground">YouTube Embeds (optional):</strong>{" "}
                Only loaded when a user explicitly saves and views a YouTube
                link inside the Resource Library.
              </li>
              <li>
                <strong className="text-foreground">Resend Email (optional, when configured):</strong>{" "}
                Used solely to deliver Study Circle email invitations if an
                administrator provides a Resend API key. Not active in local
                deployments without credentials.
              </li>
              <li>
                <strong className="text-foreground">Hosting &amp; Database Infrastructure:</strong>{" "}
                Production deployments use whichever hosting and PostgreSQL
                provider the administrator configures.
              </li>
            </ul>
          </section>

          <Separator />

          {/* 8. Sharing and Disclosure */}
          <section className="space-y-3">
            <SectionHeading
              id="sharing-disclosure"
              number="8"
              title="Sharing and Disclosure"
            />
            <p>
              Your private notes, personal planner tasks, uploaded resources,
              and private study records are <strong>not</strong> publicly
              accessible. Information may be disclosed only in these situations:
            </p>
            <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
              <li>
                <strong>Study Circle collaboration:</strong> Profile info,
                shared goals, group challenge progress, and leaderboard entries
                you choose to share or opt into.
              </li>
              <li>
                <strong>Infrastructure &amp; service providers:</strong> Hosting,
                database, or optional email delivery providers strictly as
                needed to run EduFlow.
              </li>
              <li>
                <strong>Legal &amp; safety obligations:</strong> When required
                by applicable law, court order, or to protect users and prevent
                security misuse.
              </li>
            </ul>
          </section>

          <Separator />

          {/* 9. Data Retention and Deletion */}
          <section className="space-y-3">
            <SectionHeading
              id="retention-deletion"
              number="9"
              title="Data Retention and Deletion"
            />
            <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
              <li>
                Account data, subjects, goals, tasks, focus sessions, notes, and
                resources remain stored while your account is active.
              </li>
              <li>
                Deleting a note automatically deletes its linked subject if no
                other notes, tasks, goals, or resources reference it.
              </li>
              <li>
                When you delete your account from{" "}
                <Link href="/profile" className="text-primary hover:underline">
                  Profile Settings
                </Link>
                , EduFlow cascades deletion of your associated database records
                and invalidates your active sessions.
              </li>
              <li>
                Authentication sessions automatically expire after 14 days.
              </li>
              <li>
                <strong>Administrator confirmation required:</strong>{" "}
                <span className="text-foreground">
                  [Specify backup retention duration and deleted-account purge
                  timeline before public publication.]
                </span>
              </li>
            </ul>
          </section>

          <Separator />

          {/* 10. Privacy Rights and Choices */}
          <section className="space-y-3">
            <SectionHeading
              id="privacy-rights"
              number="10"
              title="Your Privacy Rights and Choices"
            />
            <p>
              Depending on applicable law — including principles under the{" "}
              <strong>
                Digital Personal Data Protection Act, 2023 (India)
              </strong>{" "}
              and applicable rules — you may have the right to:
            </p>
            <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
              <li>Access and review personal information held about you.</li>
              <li>
                Correct or update inaccurate profile information directly in{" "}
                <Link href="/profile" className="text-primary hover:underline">
                  Profile
                </Link>
                .
              </li>
              <li>
                Delete individual notes, resources, tasks, goals, or your entire
                account.
              </li>
              <li>
                Manage notification preferences, Study Circle visibility, and
                leaderboard opt-in settings.
              </li>
              <li>
                Withdraw consent for optional processing or raise a
                privacy-related grievance via the contact details in Section 14.
              </li>
            </ul>
            <p className="text-xs text-muted-foreground">
              Note: Reference to applicable legislation describes intended user
              rights alignment and does not constitute formal legal compliance
              certification.
            </p>
          </section>

          <Separator />

          {/* 11. Children's Privacy */}
          <section className="space-y-3">
            <SectionHeading
              id="childrens-privacy"
              number="11"
              title="Children's Privacy"
            />
            <p className="text-muted-foreground">
              EduFlow is designed as an academic study productivity workspace
              for students. Where applicable law requires verifiable parental
              or guardian consent for processing personal data of minors (for
              example, under 18 years of age under India&apos;s DPDP Act, 2023),
              those requirements must be enforced prior to public onboarding.
            </p>
            <p className="text-foreground">
              <strong>Administrator confirmation required:</strong>{" "}
              [Define the minimum eligible user age and parental consent
              workflow before public launch.]
            </p>
          </section>

          <Separator />

          {/* 12. International Data Transfers */}
          <section className="space-y-3">
            <SectionHeading
              id="international-transfers"
              number="12"
              title="International Data Transfers"
            />
            <p className="text-muted-foreground">
              In local development, data is stored on your local PostgreSQL
              server. When EduFlow is deployed to cloud hosting, database, or
              optional email delivery providers, your data may be processed on
              servers located outside India depending on the regions chosen by
              the administrator. Any cross-border processing will follow
              applicable legal safeguards.
            </p>
          </section>

          <Separator />

          {/* 13. Changes to This Privacy Policy */}
          <section className="space-y-3">
            <SectionHeading
              id="policy-changes"
              number="13"
              title="Changes to This Privacy Policy"
            />
            <p className="text-muted-foreground">
              We may update this Privacy Policy as EduFlow evolves. When changes
              are made, we will update the <strong>Last updated</strong> date
              and <strong>Version</strong> number at the top of this page.
              Material changes affecting how personal data is processed will be
              communicated through an appropriate in-app or account notice in
              accordance with applicable law.
            </p>
          </section>

          <Separator />

          {/* 14. Contact Information */}
          <section className="space-y-4">
            <SectionHeading
              id="contact"
              number="14"
              title="Contact Information"
            />
            <p className="text-muted-foreground">
              For privacy questions, data access or deletion requests, or
              grievances, please contact:
            </p>
            <Card className="p-5 space-y-2.5 text-sm">
              <div className="flex items-center gap-2 font-semibold text-foreground">
                <Mail className="h-4 w-4 text-primary" aria-hidden="true" />
                Privacy &amp; Grievance Contact (Placeholders)
              </div>
              <dl className="grid gap-2 text-xs sm:grid-cols-2 sm:text-sm">
                <div>
                  <dt className="text-muted-foreground">
                    Company / Organization Name
                  </dt>
                  <dd className="font-medium text-foreground">
                    [Enter organization name]
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">
                    Privacy Contact Email
                  </dt>
                  <dd className="font-medium text-foreground">
                    [Enter official privacy email]
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Official Address</dt>
                  <dd className="font-medium text-foreground">
                    [Enter official business address, if applicable]
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">
                    Grievance Officer / Privacy Contact
                  </dt>
                  <dd className="font-medium text-foreground">
                    [Enter designated contact, if applicable]
                  </dd>
                </div>
              </dl>
            </Card>
          </section>

          {/* Bottom Navigation Links */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground">
            <p>EduFlow Privacy Policy · Version {PRIVACY_POLICY_VERSION}</p>
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/" className="hover:text-primary hover:underline">
                Home
              </Link>
              <Link href="/about" className="hover:text-primary hover:underline">
                About
              </Link>
              <Link
                href="/terms-and-conditions"
                className="hover:text-primary hover:underline"
              >
                Terms &amp; Conditions
              </Link>
              <Link
                href="/settings"
                className="hover:text-primary hover:underline"
              >
                Settings
              </Link>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
