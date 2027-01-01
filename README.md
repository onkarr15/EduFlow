# EduFlow — Smart Study Planner

> **"Plan Smart. Focus Deep. Achieve More."**

EduFlow is a full-stack **Smart Student Productivity and Study Management Platform** designed to help students organize coursework, manage academic goals and tasks, run reliable distraction-free focus sessions, track study analytics, maintain rich academic notes and resources, and collaborate with peers in Study Circles.

---

## What is EduFlow?

EduFlow brings every essential academic workflow into one cohesive workspace backed by **PostgreSQL** and **Prisma ORM**. Rather than juggling separate to-do lists, timers, note apps, and study spreadsheets, students get a unified system featuring:

- A calm, minimal **Ivory light theme** paired with a complementary **Obsidian & Gold dark theme**
- Editorial typography powered by **Fraunces**, **Inter**, and **JetBrains Mono**
- Real database-backed accounts, sessions, tasks, goals, focus timers, notes, resources, analytics, and Study Circles (no hardcoded demo data)
- Built-in **Privacy Policy (v1.0)** and **Terms & Conditions (v1.0)** with explicit signup consent tracking in audit logs
- **Progressive Web App (PWA)** support with install prompt and offline fallback page

---

## Complete Feature Overview

### 1. Public Marketing & Legal Pages
- **Landing Page (`/`)**: Hero overview, product highlights, and call to action
- **Dedicated Pages**: Features (`/features`), How It Works (`/how-it-works`), Study Circle Overview (`/study-circle-info`), and About (`/about`)
- **Animated Products Mega Menu**: Multi-column navigation dropdown organized into **PLAN**, **FOCUS**, **TRACK AND ORGANIZE**, and **COLLABORATE** with keyboard navigation, hover delay, Escape dismissal, and mobile expandable menu
- **Legal Pages**: Privacy Policy (`/privacy-policy`) and Terms & Conditions (`/terms-and-conditions`)

### 2. Authentication, Accounts & Security
- **Email/Password Auth**: Registration (`/signup`), Login (`/login`), Forgot Password (`/forgot-password`), Password Reset (`/reset-password`), and Logout
- **Session Management**: Server-verified `HttpOnly`, `SameSite` session cookies backed by PostgreSQL (`auth_sessions`) with password-change session revocation
- **Password Security**: `bcryptjs` password hashing and strict Zod validation
- **Profile & Settings (`/profile`, `/settings`)**: Update profile details, timezone, username, change password, theme toggle, notification preferences, and account deletion with confirmation
- **Legal Consent Tracking**: Separate, unselected required checkboxes for Terms & Conditions and Privacy Policy during signup recorded in `audit_logs`
- **Hardening**: Global security headers (CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`), server-side ownership checks on every resource, UUID validation, and rate limiting
- **Google OAuth Callback Support**: Route handler (`/auth/callback`) integrated with `@supabase/ssr` for deployments configured with Supabase Auth

### 3. Personalized Study Dashboard (`/dashboard`)
- **Time-Aware Greeting**: Automatically adjusts greeting based on login time and user timezone (*Good Morning*, *Good Afternoon*, *Good Evening*, or *Hello*)
- **Live Metrics**: Today's study hours, weekly study hours, current & longest study streaks, completed/pending tasks, and active goals
- **Today's Study Plan**: Interactive task completion toggles and direct focus launch
- **Quick Actions**: Modals to add tasks and academic goals directly from the dashboard
- **Weekly Charts & Recent Activity**: Recharts visualizations and recent completed tasks/sessions

### 4. Smart Planner, Academic Goals & Calendar (`/planner`)
- **Academic Goals**: Create, edit, archive, delete, prioritize, set target dates, link tasks, and track automatic completion percentages
- **Task Management**: Create, edit, delete, complete/reopen, assign subjects, link goals, set priorities (`low`, `medium`, `high`, `urgent`), set estimated durations, and pick due dates via an interactive calendar `DatePicker`
- **Inline Creation**: Create new subjects (with custom color swatches) and goals directly from task modals via `+` controls
- **Multiple Views**:
  - **List View**: Search, sort, and filter by Status, Priority, and Subject using aligned custom dropdowns
  - **Kanban Board**: Drag-and-drop task status management powered by `@dnd-kit`
  - **Calendar View**: Navigate study deadlines and schedules across dates and reschedule tasks
- **Subtasks**: Database support for breaking tasks down via `TaskSubtask`

### 5. Focus Mode & Pomodoro Timer (`/focus`)
- **Timestamp-Based Reliability**: Calculates remaining time from actual timestamps so timers stay accurate across refreshes, tab switching, minimization, and device sleep
- **Session Controls**: Start, pause, resume, complete, or cancel sessions
- **Task Linking or Free Focus**: Associate a session with a planner task/subject or run unlinked free focus
- **Customizable Pomodoro Setup**: Configure focus duration, short break, long break, cycles before long break, auto-start options, and completion alarms/notifications
- **Ambient Sound & Focus History**: Optional Web Audio ambient sound controls and full history of completed/cancelled sessions
- **Integrity Validation**: Server-side `taskId` ownership verification and anti-tampering duration checks

### 6. Analytics & Productivity Tracking (`/analytics`)
- **Study Statistics**: Total, daily, weekly, and monthly study time computed directly from PostgreSQL focus session records
- **Streaks & Consistency**: Current and longest streak calculations with configurable minimum daily minutes
- **Visualizations**: Daily/weekly productivity bar charts, subject-wise study distribution, trends, and activity insights built with Recharts
- **Milestones**: Schema support for `Achievement` and `UserAchievement` tracking

### 7. Rich Study Notes (`/notes`)
- **Tiptap Rich-Text Editor**: Formatting toolbar supporting headings, bold, italic, underline, lists, task checklists, links, and placeholders
- **Save & View Workflows**: Dedicated save action, saved notes browser, pin/unpin notes, and full search/filtering
- **Subject Management**: Add and delete subjects with colors directly inside Notes; unused subject cleanup when linked notes are deleted
- **Tagging**: Database support via `NoteTag`

### 8. Resource Library (`/resources`)
- **Multi-Format Support**: Upload PDFs, Office documents, text/Markdown files, and images (up to 15 MB) or save external links and YouTube lectures
- **Secure File Handling**: Custom file picker UI, magic-byte file content verification, rate-limited uploads (`/api/resources/upload`), ownership-verified downloads (`/api/resources/download/[id]`), and sanitized `Content-Disposition` headers
- **Organization**: Folders (`ResourceFolder`), subjects (with inline `+` creation), tags, bookmarking, search, and grid/list views

### 9. Study Circle Collaboration (`/study-circle`)
- **Friends & Invitations**: Search students by username/name, send/accept/decline/cancel friend requests, invite peers by email (Resend integration optional), and manage connections
- **Study Groups**: Create or leave private/public study groups with owner/admin/member roles
- **Shared Goals & Challenges**: Post group goals and create focus/streak/task challenges
- **Activity Feed & Leaderboards**: Opt-in group activity feed and leaderboard controls
- **Granular Privacy Controls**: Independently configure visibility for profile, study statistics, shared goals, study status, and leaderboard participation

### 10. Notifications, Command Palette & PWA
- **Notifications Panel**: Read and manage notifications and scheduled reminders (`/api/notifications`, `/api/notifications/preferences`)
- **Command Palette (`Ctrl+K`)**: Keyboard-accessible quick jump across all EduFlow pages
- **PWA Support**: Web app manifest (`src/app/manifest.ts`), service worker (`public/sw.js`) excluding private API/auth routes from caching, install prompt, offline banner, and `/offline` fallback page

---

## Detailed Technology Stack

### Core Framework & Language
| Technology | Version | Purpose |
|---|---|---|
| **Next.js** | `16.5.3` | Full-stack React framework (App Router, Server Actions, API Route Handlers, Turbopack, `cacheComponents`, `partialPrefetching`) |
| **React / React DOM** | `19.3.1` | Component UI library and server/client rendering |
| **TypeScript** | `5.x` | End-to-end static type safety |
| **Node.js** | `24.x` (`@types/node ^24.19.5`) | Server runtime environment |

### Styling, Design System & Animation
| Technology | Version | Purpose |
|---|---|---|
| **Tailwind CSS** | `4.3.3` | Utility-first styling (`@tailwindcss/turbopack`) |
| **Radix UI** | `1.x – 2.x` | Accessible UI primitives (Dialog, Alert Dialog, Dropdown Menu, Popover, Tabs, Switch, Tooltip, Scroll Area, Avatar, Separator, Label, Progress, Slot) |
| **Lucide React** | `^1.96.0` | Consistent iconography |
| **Motion (Framer Motion)** | `^15.0.3` | Smooth component transitions and Products Mega Menu animations |
| **GSAP** | `^3.15.1` | Advanced motion choreography |
| **next-themes** | `^0.4.6` | Light (Ivory) / Dark (Obsidian & Gold) theme switching |
| **Sonner** | `^2.0.8` | Toast notifications |
| **class-variance-authority**, **clsx**, **tailwind-merge** | `^0.7.1`, `^2.1.1`, `^3.7.3` | Composable variant styling utilities |

### Productivity & Interactive Modules
| Technology | Version | Purpose |
|---|---|---|
| **Tiptap** | `^3.35.3` | Rich-text notes editor (`starter-kit`, `underline`, `link`, `placeholder`, `task-list`, `task-item`) |
| **Recharts** | `^3.11.3` | Interactive analytics and dashboard charts |
| **@dnd-kit** (`core`, `sortable`, `utilities`) | `^6.3.1` / `^10.0.0` / `^3.2.2` | Kanban board drag-and-drop |

### Backend, Database & Validation
| Technology | Version | Purpose |
|---|---|---|
| **PostgreSQL** | `18` | Primary relational database (local or Supabase PostgreSQL) |
| **Prisma ORM / Client** | `6.19.3` | Type-safe database client, schema modeling, and migrations |
| **Zod** | `^4.6.7` | Client & server-side request/form validation |
| **bcryptjs** | `^3.0.3` | Password hashing and verification |
| **@supabase/ssr** & **@supabase/supabase-js** | `^0.12.7` / `^2.121.0` | Optional Supabase Auth / SSR & cloud storage integration |

### Testing, Tooling & Quality
| Technology | Version | Purpose |
|---|---|---|
| **Vitest** | `^5.1.2` | Unit & component testing |
| **Testing Library** (`react`, `jest-dom`) | `^16.3.3` / `^8.0.0` | React component testing assertions |
| **Playwright** | `^1.66.1` | End-to-end browser testing |
| **jsdom** | `^31.3.0` | DOM simulation for tests |
| **ESLint** & **eslint-config-next** | `^10` / `16.5.3` | Code linting and Next.js rule enforcement |
| **tsx** | `^4.23.16` | TypeScript script execution |

---

## Database Schema (Prisma + PostgreSQL)

EduFlow defines **26 relational models** in `prisma/schema.prisma`:

- **User & Auth:** `User`, `UserProfile`, `UserPreferences`, `AuthSession`, `AuditLog`
- **Academic Planning:** `Subject`, `Goal`, `Task`, `TaskSubtask`
- **Focus Tracking:** `FocusSession`
- **Notes & Resources:** `Note`, `NoteTag`, `ResourceFolder`, `Resource`
- **Study Circle:** `Friendship`, `FriendInvitation`, `StudyGroup`, `GroupMember`, `GroupInvitation`, `GroupGoal`, `GroupChallenge`, `GroupActivity`
- **Notifications & Gamification:** `Notification`, `ScheduledReminder`, `Achievement`, `UserAchievement`

---

## Project Structure

```text
EduFlow/
├── prisma/
│   ├── schema.prisma              # 26-model PostgreSQL schema
│   └── migrations/                # Versioned Prisma migrations
├── public/
│   ├── icons/                     # PWA app icons
│   └── sw.js                      # Service worker (excludes private API/auth routes)
├── src/
│   ├── actions/                   # Server Actions (account, auth, dashboard, focus, notes, planner, resources, study-circle)
│   ├── app/
│   │   ├── (marketing)/           # Landing, Features, How It Works, About, Study Circle Info, Privacy Policy, Terms
│   │   ├── (auth)/                # Login, Signup, Forgot Password, Reset Password
│   │   ├── (app)/                 # Protected workspace (Dashboard, Planner, Focus, Analytics, Notes, Resources, Study Circle, Profile, Settings)
│   │   ├── api/                   # Route handlers (auth/me, health, notifications, resources upload/download)
│   │   ├── auth/callback/         # OAuth callback route
│   │   ├── offline/               # PWA offline fallback
│   │   ├── globals.css            # Ivory & Obsidian/Gold design tokens
│   │   └── manifest.ts            # PWA web app manifest
│   ├── components/                # Feature & shared UI components (Radix + Tailwind + Motion)
│   ├── config/                    # Site metadata, navigation, Products Mega Menu, legal info
│   ├── hooks/                     # Custom React hooks
│   ├── lib/                       # Prisma client, auth/session, queries, validation schemas, security, storage, email, date/focus utils
│   └── types/                     # Shared TypeScript types
├── tests/                         # Vitest unit/component & Playwright E2E tests
├── next.config.ts                 # Security headers, cacheComponents, Turbopack config
└── package.json
```

---

## Getting Started (Local Development)

### Prerequisites
- **Node.js 24.x** (or 20+)
- **PostgreSQL 18** (local instance or Supabase PostgreSQL)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` (or `.env`) and fill in your credentials:
- `DATABASE_URL` — PostgreSQL connection string (pooled for serverless deployments)
- `DIRECT_URL` — Direct PostgreSQL connection string for Prisma migrations
- `AUTH_SESSION_SECRET` — Cryptographically strong random secret (e.g. `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
- `NEXT_PUBLIC_APP_URL` — Application URL (e.g. `http://localhost:3000`)
- Optional: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`

### 3. Generate Prisma Client & Apply Migrations
```bash
npx prisma generate
npx prisma migrate deploy
```

### 4. Start the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Next.js development server (Turbopack) |
| `npm run build` | Generate Prisma Client and build production bundle |
| `npm start` | Start production Next.js server |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run lint` | Run ESLint |
| `npm test` | Run Vitest unit and component tests |
| `npm run test:e2e` | Run Playwright end-to-end tests |
| `npm run db:migrate:deploy` | Apply pending Prisma migrations safely |

---

## Deployment Notes
- Configure `DATABASE_URL` (pooled) and `DIRECT_URL` (direct) for production PostgreSQL (e.g., Supabase).
- Run `npx prisma migrate deploy` against the production database without resetting data.
- For serverless hosting (e.g., Vercel), note that local `.uploads/` storage is ephemeral; configure persistent cloud object storage (such as Supabase Storage, S3, or Cloudflare R2) for long-term resource file persistence.
- Never commit `.env` or `.env.local` files to version control.
