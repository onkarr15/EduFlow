"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ChevronDown,
  FileText,
  Mail,
  Scale,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { LEGAL_CONFIG } from "@/config/legal";
import { cn } from "@/lib/utils";

const TOC_ITEMS = [
  { id: "introduction", label: "1. Introduction & Acceptance" },
  { id: "definitions", label: "2. Definitions" },
  { id: "eligibility", label: "3. Eligibility & Requirements" },
  { id: "account-security", label: "4. Account & Security" },
  { id: "services", label: "5. Description of Services" },
  { id: "acceptable-use", label: "6. Acceptable Use Policy" },
  { id: "user-content", label: "7. User-Generated Content" },
  { id: "study-circle", label: "8. Study Circle Guidelines" },
  { id: "intellectual-property", label: "9. Intellectual Property" },
  { id: "third-party", label: "10. Third-Party Services" },
  { id: "availability", label: "11. Availability & Maintenance" },
  { id: "educational-disclaimer", label: "12. Educational Disclaimer" },
  { id: "privacy", label: "13. Data Protection & Privacy" },
  { id: "termination", label: "14. Suspension & Termination" },
  { id: "liability", label: "15. Limitation of Liability" },
  { id: "indemnification", label: "16. Indemnification" },
  { id: "changes", label: "17. Changes to Terms" },
  { id: "governing-law", label: "18. Governing Law & Disputes" },
  { id: "contact", label: "19. Grievance & Contact" },
  { id: "general", label: "20. General Provisions" },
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

export function TermsAndConditionsContent() {
  const [mobileTocOpen, setMobileTocOpen] = React.useState(false);
  const [activeId, setActiveId] = React.useState<string>("introduction");

  React.useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-96px 0px -65% 0px", threshold: 0 }
    );

    for (const item of TOC_ITEMS) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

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
            <Scale className="h-3.5 w-3.5" aria-hidden="true" />
            Terms &amp; Conditions
          </Badge>
          <Badge variant="muted" className="font-mono text-[11px]">
            Version {LEGAL_CONFIG.terms.version}
          </Badge>
          <Badge variant="muted" className="text-[11px]">
            Last updated: {LEGAL_CONFIG.terms.lastUpdated}
          </Badge>
          <Badge variant="muted" className="text-[11px]">
            Effective date: {LEGAL_CONFIG.terms.effectiveDate}
          </Badge>
        </div>

        <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          Terms &amp; Conditions
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          Please review the terms governing your use of EduFlow.
        </p>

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
              Pre-publication notice — Legal review &amp; owner details required
            </p>
            <p className="mt-0.5 text-muted-foreground">
              These Terms accurately reflect EduFlow&apos;s implemented features
              and do not include unimplemented subscriptions, payment plans, or
              removed features. Bracketed placeholders in Sections 3, 18, and 19
              must be confirmed and reviewed by a qualified Indian legal
              professional before public launch.
            </p>
          </div>
        </div>
      </div>

      <Separator className="my-10" />

      {/* Mobile Collapsible TOC */}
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
            aria-label="Terms and Conditions table of contents"
            className="mt-2 rounded-xl border border-border bg-card p-3"
          >
            <ul className="space-y-1">
              {TOC_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={() => setMobileTocOpen(false)}
                    className={cn(
                      "block rounded-lg px-2.5 py-1.5 text-sm transition-colors",
                      activeId === item.id
                        ? "bg-primary-soft font-semibold text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>

      {/* Main Layout */}
      <div className="grid gap-10 lg:grid-cols-12">
        {/* Sticky Desktop TOC */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-2xl border border-border bg-card p-5 shadow-xs">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-primary">
              Contents
            </p>
            <nav aria-label="Terms and Conditions table of contents">
              <ul className="space-y-0.5">
                {TOC_ITEMS.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className={cn(
                        "block rounded-lg px-2.5 py-1.5 text-[12.5px] leading-snug transition-colors",
                        activeId === item.id
                          ? "bg-primary-soft font-semibold text-primary"
                          : "text-muted-foreground hover:bg-primary-soft/50 hover:text-primary"
                      )}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </aside>

        {/* Terms Document */}
        <article className="space-y-10 text-sm leading-relaxed text-foreground/90 sm:text-[15px] lg:col-span-9">
          {/* 1 */}
          <section className="space-y-3">
            <SectionHeading
              id="introduction"
              number="1"
              title="Introduction and Acceptance of Terms"
            />
            <p>
              These Terms &amp; Conditions (&ldquo;Terms&rdquo;) govern your
              access to and use of <strong>EduFlow</strong>, a student study
              planning and productivity web application operated by{" "}
              <strong>[Enter verified legal name / owner]</strong>.
            </p>
            <p>
              By accessing public pages of EduFlow as a visitor or by creating
              an Account and selecting the Terms acceptance checkbox during
              registration, you confirm that you have read, understood, and
              agreed to be bound by these Terms. If you do not agree to these
              Terms, you must not register for or use the Platform.
            </p>
          </section>

          <Separator />

          {/* 2 */}
          <section className="space-y-3">
            <SectionHeading id="definitions" number="2" title="Definitions" />
            <dl className="grid gap-3 rounded-xl border border-border bg-card p-5 text-sm sm:grid-cols-2">
              {[
                ["EduFlow", "The Smart Study Planner web application and related Services."],
                ["Platform", "The EduFlow website, web application, PWA assets, and APIs."],
                ["User", "Any visitor or registered individual accessing or using the Platform."],
                ["Account", "A registered User profile protected by email and password credentials."],
                ["Services", "The features described in Section 5, as made available from time to time."],
                ["Content", "Text, graphics, UI designs, documentation, and materials on the Platform."],
                ["User Content", "Notes, tasks, goals, uploaded files, links, descriptions, and profile details submitted by a User."],
                ["Study Circle", "Optional peer collaboration features including friendships, groups, shared goals, challenges, and leaderboards."],
                ["Study Session", "A timed focus or break interval recorded through Focus Mode."],
                ["Academic Goal", "A target objective created by a User within the Smart Planner."],
                ["Personal Information", "Information relating to an identifiable User as detailed in our Privacy Policy."],
                ["Third-Party Services", "External services or websites linked to or optionally integrated with EduFlow."],
              ].map(([term, def]) => (
                <div key={term}>
                  <dt className="font-semibold text-foreground">{term}</dt>
                  <dd className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    {def}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <Separator />

          {/* 3 */}
          <section className="space-y-3">
            <SectionHeading
              id="eligibility"
              number="3"
              title="Eligibility and User Requirements"
            />
            <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
              <li>
                You must provide accurate, complete, and current information
                when creating an Account and update it promptly if it changes.
              </li>
              <li>
                You must have the legal capacity to enter into a binding
                agreement under applicable law (including the{" "}
                <strong>Indian Contract Act, 1872</strong>, where applicable).
              </li>
              <li>
                <strong className="text-foreground">
                  Minimum age &amp; minors (placeholder — owner decision required):
                </strong>{" "}
                [Confirm minimum eligible age and whether verifiable parental or
                guardian consent is required for users under 18 years of age
                before public onboarding.]
              </li>
            </ul>
          </section>

          <Separator />

          {/* 4 */}
          <section className="space-y-3">
            <SectionHeading
              id="account-security"
              number="4"
              title="Account Registration and Security"
            />
            <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
              <li>
                Accounts are created using your name, email address, optional
                username, and password (hashed using bcrypt cost factor 12).
                Authenticated sessions use HTTP-only cookies stored hashed in
                PostgreSQL.
              </li>
              <li>
                You are responsible for keeping your password confidential and
                for all activities conducted through your Account.
              </li>
              <li>
                You must not share your login credentials or attempt to access
                another User&apos;s Account.
              </li>
              <li>
                If you suspect unauthorized access, change your password
                immediately (which revokes previous active sessions) and notify
                us using the contact details in Section 19.
              </li>
              <li>
                We may suspend or terminate an Account in accordance with
                Section 14 where security threats or material violations occur.
              </li>
            </ul>
          </section>

          <Separator />

          {/* 5 */}
          <section className="space-y-4">
            <SectionHeading
              id="services"
              number="5"
              title="Description of EduFlow Services"
            />
            <p className="text-muted-foreground">
              EduFlow currently provides the following study-management
              Services (subject to configuration and user permissions):
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  title: "A. Smart Planner",
                  desc: "Create academic goals, manage tasks and deadlines, assign subjects and priorities, and organize work via List, Kanban, and Calendar views.",
                },
                {
                  title: "B. Focus Mode",
                  desc: "Timestamp-based Pomodoro and custom timers with pause/resume recovery, break handling (excluded from study totals), notifications, and session history.",
                },
                {
                  title: "C. Analytics & Productivity Tracking",
                  desc: "Visualizations and statistics derived from your recorded study sessions and tasks, including streaks, subject distribution, and goal progress.",
                },
                {
                  title: "D. Notes",
                  desc: "Rich-text note editor with structured saving, manual Save Note (Ctrl+S), Saved Notes viewer, pinning, search, and subject organization.",
                },
                {
                  title: "E. Resource Library",
                  desc: "Upload supported study files (up to 15 MB) to private storage, save external website and YouTube links, organize by subject/folder, bookmark, and search.",
                },
                {
                  title: "F. Study Circle",
                  desc: "Optional peer collaboration: friends, invitations, study groups, shared goals, challenges, opt-in leaderboards, and granular privacy visibility controls.",
                },
                {
                  title: "G. Notifications",
                  desc: "In-app notifications for relevant updates and optional browser notifications only after explicit user permission.",
                },
              ].map((svc) => (
                <Card key={svc.title} className="p-4 space-y-1">
                  <h3 className="font-display text-sm font-semibold text-foreground">
                    {svc.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {svc.desc}
                  </p>
                </Card>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              EduFlow does not currently charge subscription fees or process
              payments. No paid plans or refund policies are implied by these
              Terms.
            </p>
          </section>

          <Separator />

          {/* 6 */}
          <section className="space-y-3">
            <SectionHeading
              id="acceptable-use"
              number="6"
              title="Acceptable Use Policy"
            />
            <p>You agree that you will not:</p>
            <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
              <li>Use the Platform for any unlawful or fraudulent purpose.</li>
              <li>Attempt unauthorized access to other Accounts, databases, or servers.</li>
              <li>Interfere with, disrupt, or overload Platform infrastructure or APIs.</li>
              <li>Introduce malware, viruses, scripts, or malicious code.</li>
              <li>Exploit security vulnerabilities or bypass authentication, authorization, or rate limits.</li>
              <li>Upload illegal, harmful, infringing, or misleadingly disguised files.</li>
              <li>Impersonate another person or misrepresent your identity.</li>
              <li>Harass, threaten, abuse, or distribute spam to other Users.</li>
              <li>Violate intellectual property, privacy, or other legal rights of third parties.</li>
            </ul>
            <p className="text-muted-foreground">
              Violations may result in content removal, feature restrictions,
              temporary suspension, or permanent Account termination in
              accordance with applicable law.
            </p>
          </section>

          <Separator />

          {/* 7 */}
          <section className="space-y-3">
            <SectionHeading
              id="user-content"
              number="7"
              title="User Responsibilities and User-Generated Content"
            />
            <p className="text-muted-foreground">
              You remain solely responsible for all User Content you create,
              upload, or share — including notes, tasks, goals, uploaded files,
              external links, shared goals, challenge details, and profile
              information. You represent that you have the necessary rights to
              upload or share such User Content and that it complies with
              applicable law.
            </p>
            <p className="text-muted-foreground">
              <strong>Ownership &amp; Limited License:</strong> You retain
              ownership of your original User Content. EduFlow does not claim
              ownership over your academic notes or personal documents. You
              grant EduFlow a limited, non-exclusive, non-transferable license
              to host, store, process, reproduce, and display your User Content
              solely as necessary to operate the Services requested by you and
              in accordance with our{" "}
              <Link
                href="/privacy-policy"
                className="text-primary hover:underline"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </section>

          <Separator />

          {/* 8 */}
          <section className="space-y-3">
            <SectionHeading
              id="study-circle"
              number="8"
              title="Study Circle and Community Guidelines"
            />
            <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
              <li>Communicate respectfully and use invitations responsibly.</li>
              <li>Respect the privacy of other members; do not harass or impersonate peers.</li>
              <li>
                Group owners and admins are responsible for managing group
                membership appropriately, including removing members who violate
                these guidelines.
              </li>
              <li>
                Private notes, personal planner tasks, and private study records
                are <strong>not</strong> automatically shared with Study Circle
                groups. Share only information you intend group members to see.
              </li>
              <li>
                To report inappropriate behavior or content in a group, contact
                us via Section 19.
              </li>
            </ul>
          </section>

          <Separator />

          {/* 9 */}
          <section className="space-y-3">
            <SectionHeading
              id="intellectual-property"
              number="9"
              title="Intellectual Property Rights"
            />
            <p className="text-muted-foreground">
              The EduFlow name, logo, visual identity, interface design, source
              code, and original Platform content are protected by applicable
              intellectual property laws. You are granted a limited, revocable,
              non-exclusive, non-transferable right to use the Platform for its
              intended personal educational purpose.
            </p>
            <p className="text-muted-foreground">
              Except where permitted by law or an applicable open-source
              license, you may not copy, distribute, reverse engineer, resell,
              or commercially exploit protected Platform materials. Open-source
              libraries and third-party assets remain the property of their
              respective owners.
            </p>
          </section>

          <Separator />

          {/* 10 */}
          <section className="space-y-3">
            <SectionHeading
              id="third-party"
              number="10"
              title="Third-Party Services and External Links"
            />
            <p className="text-muted-foreground">
              Depending on deployment configuration, EduFlow may use or link to
              external providers including Google Fonts (self-hosted at build
              time via Next.js), YouTube embeds (when a User saves/opens a
              YouTube link), optional Resend email delivery (when configured for
              invitations), and administrator-selected hosting/database
              providers.
            </p>
            <p className="text-muted-foreground">
              External websites linked by Users or third-party services operate
              under their own terms and privacy policies. EduFlow does not
              control external sites and is not responsible for their content or
              availability.
            </p>
          </section>

          <Separator />

          {/* 11 */}
          <section className="space-y-3">
            <SectionHeading
              id="availability"
              number="11"
              title="Availability and Maintenance"
            />
            <p className="text-muted-foreground">
              We aim to keep EduFlow reliable and responsive, but we do not
              promise uninterrupted or error-free operation. Temporary downtime
              may occur due to scheduled maintenance, updates, technical
              failures, or third-party outages. Features may be modified,
              improved, or discontinued as the Platform evolves.
            </p>
          </section>

          <Separator />

          {/* 12 */}
          <section className="space-y-3">
            <SectionHeading
              id="educational-disclaimer"
              number="12"
              title="Educational Disclaimer"
            />
            <p className="text-muted-foreground">
              EduFlow is an academic organization and personal productivity
              tool, not an accredited educational institution. Study schedules,
              timers, streaks, and analytics are organizational aids only.
              EduFlow does not guarantee examination performance, grades,
              learning outcomes, or academic success. You remain responsible
              for your learning decisions, academic submissions, and verifying
              important educational resources.
            </p>
          </section>

          <Separator />

          {/* 13 */}
          <section className="space-y-3">
            <SectionHeading
              id="privacy"
              number="13"
              title="Data Protection and Privacy"
            />
            <p className="text-muted-foreground">
              Personal Information collected through EduFlow is governed by our
              separate{" "}
              <Link
                href="/privacy-policy"
                className="font-medium text-primary hover:underline"
              >
                Privacy Policy (Version {LEGAL_CONFIG.privacyPolicy.version})
              </Link>
              . Please review it carefully to understand how your data is
              collected, stored, secured, and deleted, and how to submit
              privacy-related requests.
            </p>
          </section>

          <Separator />

          {/* 14 */}
          <section className="space-y-3">
            <SectionHeading
              id="termination"
              number="14"
              title="Suspension and Termination"
            />
            <p className="text-muted-foreground">
              You may delete your Account at any time from{" "}
              <Link href="/profile" className="text-primary hover:underline">
                Profile Settings
              </Link>
              , which removes associated database records and invalidates active
              sessions (subject to temporary backup retention policies noted in
              our Privacy Policy).
            </p>
            <p className="text-muted-foreground">
              We may restrict, suspend, or terminate access for material
              violations of these Terms, unlawful or fraudulent conduct,
              security risks, or abuse of the Platform. Where reasonably
              practicable and legally permitted, we will notify affected Users.
              Users may contact us via Section 19 regarding an Account
              restriction.
            </p>
          </section>

          <Separator />

          {/* 15 */}
          <section className="space-y-3">
            <SectionHeading
              id="liability"
              number="15"
              title="Limitation of Liability"
            />
            <p className="text-muted-foreground">
              To the maximum extent permitted by applicable law, EduFlow and its
              operators shall not be liable for indirect, incidental, or
              consequential losses arising from temporary service interruptions,
              data loss beyond reasonable safeguards, User-Generated Content,
              third-party service outages, incorrect user-entered data, or
              decisions made based on productivity statistics. Nothing in these
              Terms excludes liability that cannot legally be excluded or
              removes mandatory statutory consumer protections.
            </p>
          </section>

          <Separator />

          {/* 16 */}
          <section className="space-y-3">
            <SectionHeading
              id="indemnification"
              number="16"
              title="Indemnification"
            />
            <p className="text-muted-foreground">
              To the extent permitted by applicable law, you agree to indemnify
              and hold harmless EduFlow and its operators from claims, damages,
              or reasonable legal expenses arising directly from your unlawful
              use of the Platform, material breach of these Terms, misuse of
              another User&apos;s Account, infringement of third-party rights, or
              unlawful User Content uploaded or shared by you.
            </p>
          </section>

          <Separator />

          {/* 17 */}
          <section className="space-y-3">
            <SectionHeading
              id="changes"
              number="17"
              title="Changes to Services and Terms"
            />
            <p className="text-muted-foreground">
              We may revise these Terms to reflect Platform updates, security
              improvements, or legal requirements. Updated Terms will display a
              new <strong>Version</strong> number and <strong>Last updated</strong>{" "}
              date. Material changes will be communicated appropriately, and
              where required, renewed acceptance will be requested without
              overwriting historical acceptance records. If you disagree with
              revised Terms, you may close your Account and discontinue use.
            </p>
          </section>

          <Separator />

          {/* 18 */}
          <section className="space-y-3">
            <SectionHeading
              id="governing-law"
              number="18"
              title="Governing Law and Dispute Resolution"
            />
            <p className="text-muted-foreground">
              These Terms are intended to be governed by the laws of{" "}
              <strong>India</strong> — referencing, as applicable and subject to
              phased commencement provisions, the Indian Contract Act, 1872,
              Information Technology Act, 2000 (and applicable rules), Consumer
              Protection Act, 2019, Digital Personal Data Protection Act, 2023,
              and Digital Personal Data Protection Rules, 2025.
            </p>
            <p className="text-muted-foreground">
              Before initiating formal proceedings, Users are encouraged to
              contact us in good faith via Section 19 to seek resolution.
              Mandatory statutory rights and consumer remedies remain preserved.{" "}
              <strong className="text-foreground">
                [Confirm competent court jurisdiction / city prior to launch —
                legal review required.]
              </strong>
            </p>
          </section>

          <Separator />

          {/* 19 */}
          <section className="space-y-4">
            <SectionHeading
              id="contact"
              number="19"
              title="Grievance and Contact Information"
            />
            <Card className="p-5 space-y-2.5 text-sm">
              <div className="flex items-center gap-2 font-semibold text-foreground">
                <Mail className="h-4 w-4 text-primary" aria-hidden="true" />
                Owner &amp; Grievance Contact (Placeholders)
              </div>
              <dl className="grid gap-2.5 text-xs sm:grid-cols-2 sm:text-sm">
                <div>
                  <dt className="text-muted-foreground">Legal Entity / Owner Name</dt>
                  <dd className="font-medium text-foreground">[Enter verified legal name]</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Official Contact Email</dt>
                  <dd className="font-medium text-foreground">[Enter official email]</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Business Address</dt>
                  <dd className="font-medium text-foreground">[Enter verified address, if applicable]</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Grievance Contact</dt>
                  <dd className="font-medium text-foreground">[Enter designated contact, if applicable]</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Effective Date</dt>
                  <dd className="font-medium text-foreground">{LEGAL_CONFIG.terms.effectiveDate}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Last Updated</dt>
                  <dd className="font-medium text-foreground">{LEGAL_CONFIG.terms.lastUpdated}</dd>
                </div>
              </dl>
            </Card>
          </section>

          <Separator />

          {/* 20 */}
          <section className="space-y-3">
            <SectionHeading
              id="general"
              number="20"
              title="General Legal Provisions"
            />
            <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
              <li>
                <strong>Severability:</strong> If any provision is held invalid
                or unenforceable, the remaining provisions continue in full
                effect.
              </li>
              <li>
                <strong>Entire Agreement:</strong> Together with the Privacy
                Policy, these Terms form the complete agreement governing your
                use of EduFlow.
              </li>
              <li>
                <strong>No Waiver:</strong> Failure to enforce any provision
                does not waive the right to enforce it later.
              </li>
              <li>
                <strong>Assignment:</strong> You may not assign your rights
                under these Terms without consent; EduFlow may assign rights in
                connection with a lawful organizational transfer, subject to
                applicable notice obligations.
              </li>
              <li>
                <strong>Force Majeure:</strong> Neither party is liable for
                delays caused by events beyond reasonable control.
              </li>
              <li>
                <strong>Electronic Communications:</strong> You consent to
                receive Account and policy notices electronically through the
                Platform or your registered email.
              </li>
              <li>
                <strong>Survival:</strong> Sections relating to intellectual
                property, liability, indemnification, governing law, and
                applicable data obligations survive termination.
              </li>
              <li>
                <strong>Language:</strong> These Terms are provided in English.
              </li>
            </ul>
          </section>

          {/* Footer Links */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground">
            <p>EduFlow Terms &amp; Conditions · Version {LEGAL_CONFIG.terms.version}</p>
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/" className="hover:text-primary hover:underline">
                Home
              </Link>
              <Link
                href="/privacy-policy"
                className="hover:text-primary hover:underline"
              >
                Privacy Policy
              </Link>
              <Link href="/settings" className="hover:text-primary hover:underline">
                Settings
              </Link>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
