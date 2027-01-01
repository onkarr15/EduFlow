# EduFlow — Local PostgreSQL Setup Guide

## 1. Prerequisites
- Node.js `v20+` (tested on `v24.19.0`)
- PostgreSQL `18` running locally on `localhost:5432`

## 2. Start PostgreSQL (Windows)
```powershell
Get-Service postgresql-x64-18
# Start if stopped:
Start-Service postgresql-x64-18
```

## 3. Environment Variables
Copy `.env.example` to `.env` and fill in your local credentials:
```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/eduflow_db?schema=public"
AUTH_SESSION_SECRET="replace-with-a-random-32-byte-secret"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
# Optional server-only integrations:
RESEND_API_KEY=""
```
> `.env` and `.uploads/` are git-ignored. Never commit credentials.

## 4. Database Migrations
```powershell
npx prisma validate
npx prisma generate
npx prisma migrate deploy
```
Migrations live in `prisma/migrations/`:
- `20261228160910_init_eduflow` — Core 20 tables (`users`, `user_profiles`, `user_preferences`, `auth_sessions`, `subjects`, `goals`, `tasks`, `focus_sessions`, `notes`, `resource_folders`, `resources`, `friendships`, `friend_invitations`, `study_groups`, `group_members`, `group_invitations`, `group_goals`, `group_challenges`, `group_activity`, `notifications`).
- `20261228162319_add_remaining_modules` — Supporting tables (`task_subtasks`, `note_tags`, `scheduled_reminders`, `achievements`, `user_achievements`, `audit_logs`).

## 5. Run EduFlow Locally
```powershell
npm run dev
```
Open `http://localhost:3000` and verify PostgreSQL connectivity at `http://localhost:3000/api/health`.

## 6. Inspect Database & Run Tests
```powershell
npx prisma studio       # Visual DB explorer
npm run test            # Vitest unit & component tests
npm run test:e2e        # Playwright E2E smoke tests (requires playwright browsers)
npm run lint            # ESLint
npm run typecheck       # TypeScript
npm run build           # Production build
```

## 7. Backup & Restore
```powershell
pg_dump -U postgres -h localhost -d eduflow_db -F c -f eduflow_backup.dump
pg_restore -U postgres -h localhost -d eduflow_db -c eduflow_backup.dump
```
