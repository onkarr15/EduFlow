# EduFlow — Production Deployment Guide (Vercel + Supabase)

## 1. Prerequisites
- GitHub repository containing this EduFlow codebase.
- Supabase project (PostgreSQL, Auth, Realtime, Storage).
- Vercel account connected to GitHub.
- Optional: Google Cloud OAuth credentials and Resend API key.

## 2. Database Migrations (Run in Order)
Execute each SQL migration in the **Supabase SQL Editor**:
1. `supabase/migrations/0001_initial_schema.sql` — Core tables, constraints, indexes, `handle_new_user`, and `handle_new_study_group` triggers.
2. `supabase/migrations/0002_rls_policies.sql` — Enables RLS on all 23 public tables with owner/member isolation and non-recursive helpers.
3. `supabase/migrations/0003_storage_buckets.sql` — Configures `avatars`, `resource-attachments`, and `note-attachments` buckets with MIME/size limits and owner-scoped policies.
4. `supabase/migrations/0004_planner_enhancements.sql` — Adds `start_date` to `goals`.
5. `supabase/migrations/0005_notes_resources_enhancements.sql` — Adds `content_json` and `goal_id` to `notes`, and `tags` to `resources`.
6. `supabase/migrations/0006_study_circle_privacy_invites.sql` — Adds profile privacy columns, invitation tokens/expiry, `group-avatars` bucket, and safe `SECURITY DEFINER` RPCs (`search_students_by_username`, `get_study_circle_leaderboard`).

## 3. Supabase Auth & Redirect URLs
In **Supabase → Authentication → URL Configuration**:
- **Site URL**: `https://your-production-domain.com`
- **Additional Redirect URLs**:
  - `https://your-production-domain.com/auth/callback`
  - `https://your-production-domain.com/reset-password`
  - `http://localhost:3000/auth/callback` (for local development)

For **Google OAuth**:
- Enable Google under **Authentication → Providers**.
- Add `https://<project-ref>.supabase.co/auth/v1/callback` to Google Cloud Console authorized redirect URIs.

## 4. Vercel Environment Variables
In **Vercel → Project Settings → Environment Variables**, configure:

| Variable | Scope | Required |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Yes |
| `NEXT_PUBLIC_APP_URL` | Public | Yes (e.g. `https://eduflow.yourdomain.com`) |
| `RESEND_API_KEY` | Server-only | Optional (Study Circle email invites) |
| `RESEND_FROM_EMAIL` | Server-only | Optional |

> Never prefix `SUPABASE_SERVICE_ROLE_KEY` or `RESEND_API_KEY` with `NEXT_PUBLIC_`.

## 5. Deploy & Verify
1. Push your branch to GitHub and import the repository in Vercel.
2. Vercel auto-detects Next.js (`npm run build`).
3. Verify after deployment:
   - `GET /api/health` returns `{ status: "ok", supabaseConfigured: true }`.
   - `GET /manifest.webmanifest` serves the PWA manifest (`standalone`, icons).
   - Unauthenticated `GET /dashboard` redirects to `/login`.
   - Test signup, login, Google OAuth, password reset, and CRUD across two separate student accounts.
