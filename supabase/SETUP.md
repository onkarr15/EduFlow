# EduFlow — Supabase Backend Setup Guide

Follow these steps to connect EduFlow to your Supabase project.

## 1. Create a Supabase Project
1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard) and create a new project.
2. Open **Project Settings → API** and copy:
   - **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`)
   - **anon public key** (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)

## 2. Configure Environment Variables
Copy `.env.example` to `.env.local` in the project root:

```bash
cp .env.example .env.local
```

Fill in the values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> Never add `SUPABASE_SERVICE_ROLE_KEY` to `NEXT_PUBLIC_*` variables or client-side code.

## 3. Run Database Migrations
In the Supabase SQL Editor (or via the Supabase CLI), run these files in order:
1. `supabase/migrations/0001_initial_schema.sql` — Tables, constraints, indexes, `updated_at` triggers, and automatic profile creation (`handle_new_user`).
2. `supabase/migrations/0002_rls_policies.sql` — Enables Row Level Security on every table and adds strict owner/group-member policies.
3. `supabase/migrations/0003_storage_buckets.sql` — Creates `avatars`, `resource-attachments`, and `note-attachments` buckets with MIME/size limits and RLS policies.

## 4. Configure Auth Redirect URLs & Google OAuth
In **Authentication → URL Configuration**:
- **Site URL**: `http://localhost:3000` (replace with your production domain later)
- **Additional Redirect URLs**:
  - `http://localhost:3000/auth/callback`
  - `http://localhost:3000/reset-password`

To enable **Google OAuth**:
1. Go to **Authentication → Providers → Google** and toggle it on.
2. Enter your Google Cloud OAuth Client ID and Client Secret.
3. Add Supabase's callback URL (`https://<project-ref>.supabase.co/auth/v1/callback`) to your Google Cloud Console authorized redirect URIs.

## 5. Enable Realtime (Optional per table)
In **Database → Replication**, enable Realtime on `notifications`, `tasks`, `study_sessions`, and `group_activity` as needed for upcoming modules.
