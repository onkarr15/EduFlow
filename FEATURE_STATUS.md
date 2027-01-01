# EduFlow — Feature Implementation Status

Honest status of every module backed by local PostgreSQL (`eduflow_db` via Prisma `6.19.3`).

| Module | Status | Notes |
|---|---|---|
| Landing Page (`/`) | Complete | Interactive customizable Pomodoro (Focus/Short/Long + stepper + 5s chime + bell test), GSAP reveals, demo streak heatmap, responsive navbar/footer |
| Local Authentication (`/login`, `/signup`) | Complete | `bcryptjs` password hashing + SHA-256 hashed DB sessions (`auth_sessions`) + HTTP-only cookies + Next.js 16 `src/proxy.ts` |
| Profile & Account (`/profile`) | Complete | Edit full name/username/timezone, change password, delete account with confirmation, audit logging |
| Dashboard (`/dashboard`) | Complete | Real PostgreSQL KPIs, today's study plan, active goals, Recharts weekly/subject/streak charts, recent activity, quick-add modals |
| Smart Planner (`/planner`) | Complete | Goals CRUD + history, Tasks CRUD, inline Subjects, List / Kanban (`dnd-kit`) / Calendar views, filters, sorting, overdue badges |
| Focus Mode (`/focus`) | Complete | Timestamp-based timer, refresh recovery, DB-enforced unique active session index, Pomodoro/Custom/Task/Free modes, 5s chime + notifications, fullscreen distraction-free view, history |
| Analytics (`/analytics`) | Complete | Date ranges (`7d`/`30d`/`90d`/`custom`), configurable streak threshold, 5 Recharts charts, 16-week heatmap, subject table, grounded insights |
| Notes (`/notes`) | Complete | Tiptap rich-text editor, structured `contentJson`, debounced autosave, manual Save Note (`Ctrl+S`), Saved Notes viewer, pin/unpin, search, subject add/delete + unused subject cleanup on note delete |
| Resources (`/resources`) | Complete | Custom dropdowns, custom file picker, inline subject creation, links, YouTube embeds, bookmarks, search, Grid/List views, plus private local upload/download API routes (`/api/resources/upload`, `/api/resources/download/[id]`) |
| Study Circle (`/study-circle`) | Complete (PostgreSQL) | Friends search/requests, email/link invites, study groups, shared goals, challenges, weekly/monthly leaderboard (breaks excluded, opt-in), privacy controls, visibility-aware polling |
| Notifications | Complete (in-app) | Real PostgreSQL `/api/notifications` (`GET`/`PATCH`/`DELETE`), header bell popover with unread count, mark read/all, delete, browser permission button |
| Settings (`/settings`) | Complete | Light/Dark/System theme persisted, notification preferences API |
| Command Palette (`Ctrl+K`) | Complete | Working keyboard quick-jump dialog across all workspace routes |
| PWA (`/manifest.webmanifest`, `/offline`) | Complete | Standalone manifest, generated PNG icons, safe service worker (skips `/api/*`), offline banner, smart install prompt |
| AI Study Assistant | Removed | Permanently removed (frontend, API route, Gemini client, rate limiter, validation schemas, env vars, and nav links). EduFlow operates without any AI/Gemini dependency. |
| Google OAuth / Email Reset / Resend | Requires External Credentials | Gracefully reports configuration requirement when unset |
| Scheduled Background Push Reminders | Schema ready | `scheduled_reminders` table created; requires cron/job worker + VAPID keys in production |
