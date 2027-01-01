-- ============================================================================
-- EduFlow Database Schema — Migration 0001
-- Core tables for profiles, planning, focus, analytics, notes, resources,
-- Study Circle social features, and notifications.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- Shared trigger helper: automatically update updated_at timestamp
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. PROFILES
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  username text unique,
  email text not null unique,
  avatar_url text,
  timezone text not null default 'UTC',
  theme text not null default 'system' check (theme in ('light', 'dark', 'system')),
  study_preferences jsonb not null default jsonb_build_object(
    'daily_goal_minutes', 120,
    'weekly_goal_minutes', 840,
    'preferred_start_hour', 8
  ),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint username_format check (
    username is null or username ~ '^[a-z0-9_]{3,30}$'
  )
);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. PLANNING: subjects, goals, tasks, task_subtasks
-- ----------------------------------------------------------------------------
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  code text,
  color text not null default '#3730a3',
  target_hours_weekly numeric(6,2) not null default 0 check (target_hours_weekly >= 0),
  archived boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, name)
);

create index if not exists idx_subjects_user_id on public.subjects(user_id);

create trigger trg_subjects_updated_at
  before update on public.subjects
  for each row execute function public.set_updated_at();

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete set null,
  title text not null,
  description text,
  status text not null default 'active' check (status in ('active', 'completed', 'paused', 'archived')),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  target_date date,
  target_minutes numeric(10,2) not null default 0 check (target_minutes >= 0),
  completed_minutes numeric(10,2) not null default 0 check (completed_minutes >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_goals_user_status on public.goals(user_id, status);
create index if not exists idx_goals_subject_id on public.goals(subject_id);

create trigger trg_goals_updated_at
  before update on public.goals
  for each row execute function public.set_updated_at();

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete set null,
  goal_id uuid references public.goals(id) on delete set null,
  title text not null,
  description text,
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'completed', 'cancelled')),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high', 'urgent')),
  estimated_minutes numeric(8,2) not null default 30 check (estimated_minutes >= 0),
  actual_minutes numeric(8,2) not null default 0 check (actual_minutes >= 0),
  due_at timestamptz,
  scheduled_start timestamptz,
  scheduled_end timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_tasks_user_status on public.tasks(user_id, status);
create index if not exists idx_tasks_due_at on public.tasks(user_id, due_at);
create index if not exists idx_tasks_goal_id on public.tasks(goal_id);
create index if not exists idx_tasks_subject_id on public.tasks(subject_id);

create trigger trg_tasks_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

create table if not exists public.task_subtasks (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  is_completed boolean not null default false,
  position integer not null default 0 check (position >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_task_subtasks_task_id on public.task_subtasks(task_id);
create index if not exists idx_task_subtasks_user_id on public.task_subtasks(user_id);

create trigger trg_task_subtasks_updated_at
  before update on public.task_subtasks
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. FOCUS: focus_settings, study_sessions
-- ----------------------------------------------------------------------------
create table if not exists public.focus_settings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  focus_duration_minutes numeric(6,2) not null default 25 check (focus_duration_minutes > 0),
  short_break_minutes numeric(6,2) not null default 5 check (short_break_minutes > 0),
  long_break_minutes numeric(6,2) not null default 15 check (long_break_minutes > 0),
  sessions_before_long_break integer not null default 4 check (sessions_before_long_break >= 1),
  auto_start_breaks boolean not null default false,
  auto_start_focus boolean not null default false,
  sound_enabled boolean not null default true,
  ambient_sound text not null default 'none',
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_focus_settings_updated_at
  before update on public.focus_settings
  for each row execute function public.set_updated_at();

create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete set null,
  task_id uuid references public.tasks(id) on delete set null,
  session_type text not null default 'pomodoro' check (session_type in ('pomodoro', 'deep_work', 'custom', 'short_break', 'long_break')),
  status text not null default 'planned' check (status in ('planned', 'in_progress', 'completed', 'abandoned')),
  planned_minutes numeric(8,2) not null default 25 check (planned_minutes > 0),
  duration_minutes numeric(8,2) not null default 0 check (duration_minutes >= 0),
  notes text,
  started_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_study_sessions_user_started on public.study_sessions(user_id, started_at desc);
create index if not exists idx_study_sessions_subject on public.study_sessions(subject_id);

create trigger trg_study_sessions_updated_at
  before update on public.study_sessions
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. ANALYTICS: daily_activity, study_streaks
-- ----------------------------------------------------------------------------
create table if not exists public.daily_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  activity_date date not null,
  focus_minutes numeric(8,2) not null default 0 check (focus_minutes >= 0),
  sessions_completed integer not null default 0 check (sessions_completed >= 0),
  tasks_completed integer not null default 0 check (tasks_completed >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, activity_date)
);

create index if not exists idx_daily_activity_user_date on public.daily_activity(user_id, activity_date desc);

create trigger trg_daily_activity_updated_at
  before update on public.daily_activity
  for each row execute function public.set_updated_at();

create table if not exists public.study_streaks (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  current_streak_days integer not null default 0 check (current_streak_days >= 0),
  longest_streak_days integer not null default 0 check (longest_streak_days >= 0),
  last_active_date date,
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_study_streaks_updated_at
  before update on public.study_streaks
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. NOTES & RESOURCES
-- ----------------------------------------------------------------------------
create table if not exists public.note_tags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  color text not null default '#7c3aed',
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, name)
);

create index if not exists idx_note_tags_user_id on public.note_tags(user_id);

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete set null,
  title text not null,
  content text not null default '',
  tag_ids uuid[] not null default '{}',
  attachment_path text,
  is_pinned boolean not null default false,
  is_archived boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_notes_user_updated on public.notes(user_id, updated_at desc);
create index if not exists idx_notes_subject_id on public.notes(subject_id);

create trigger trg_notes_updated_at
  before update on public.notes
  for each row execute function public.set_updated_at();

create table if not exists public.resource_folders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  parent_id uuid references public.resource_folders(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_resource_folders_user_id on public.resource_folders(user_id);

create trigger trg_resource_folders_updated_at
  before update on public.resource_folders
  for each row execute function public.set_updated_at();

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete set null,
  folder_id uuid references public.resource_folders(id) on delete set null,
  title text not null,
  description text,
  resource_type text not null default 'link' check (resource_type in ('link', 'pdf', 'document', 'image', 'video', 'other')),
  url text,
  storage_path text,
  file_size_bytes bigint check (file_size_bytes is null or file_size_bytes >= 0),
  mime_type text,
  is_bookmarked boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_resources_user_id on public.resources(user_id);
create index if not exists idx_resources_folder_id on public.resources(folder_id);
create index if not exists idx_resources_subject_id on public.resources(subject_id);

create trigger trg_resources_updated_at
  before update on public.resources
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. SOCIAL: friendships, friend_invitations, study_groups, group_members,
--    group_invitations, shared_goals, group_challenges, group_activity
-- ----------------------------------------------------------------------------
create table if not exists public.friendships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  friend_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  constraint friendships_no_self check (user_id <> friend_id),
  unique (user_id, friend_id)
);

create index if not exists idx_friendships_user on public.friendships(user_id);
create index if not exists idx_friendships_friend on public.friendships(friend_id);

create table if not exists public.friend_invitations (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'cancelled')),
  message text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint friend_invitations_no_self check (sender_id <> recipient_id)
);

create index if not exists idx_friend_invites_recipient on public.friend_invitations(recipient_id, status);
create index if not exists idx_friend_invites_sender on public.friend_invitations(sender_id, status);

create trigger trg_friend_invitations_updated_at
  before update on public.friend_invitations
  for each row execute function public.set_updated_at();

create table if not exists public.study_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  created_by uuid not null references public.profiles(id) on delete cascade,
  is_private boolean not null default true,
  max_members integer not null default 50 check (max_members >= 2 and max_members <= 500),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_study_groups_created_by on public.study_groups(created_by);

create trigger trg_study_groups_updated_at
  before update on public.study_groups
  for each row execute function public.set_updated_at();

create table if not exists public.group_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.study_groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  joined_at timestamptz not null default timezone('utc', now()),
  unique (group_id, user_id)
);

create index if not exists idx_group_members_group on public.group_members(group_id);
create index if not exists idx_group_members_user on public.group_members(user_id);

create table if not exists public.group_invitations (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.study_groups(id) on delete cascade,
  inviter_id uuid not null references public.profiles(id) on delete cascade,
  invitee_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'cancelled')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint group_invites_no_self check (inviter_id <> invitee_id)
);

create index if not exists idx_group_invites_invitee on public.group_invitations(invitee_id, status);
create index if not exists idx_group_invites_group on public.group_invitations(group_id);

create trigger trg_group_invitations_updated_at
  before update on public.group_invitations
  for each row execute function public.set_updated_at();

create table if not exists public.shared_goals (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.study_groups(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  status text not null default 'active' check (status in ('active', 'completed', 'archived')),
  target_minutes numeric(10,2) not null default 0 check (target_minutes >= 0),
  due_date date,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_shared_goals_group on public.shared_goals(group_id);

create trigger trg_shared_goals_updated_at
  before update on public.shared_goals
  for each row execute function public.set_updated_at();

create table if not exists public.group_challenges (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.study_groups(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  challenge_type text not null default 'focus_minutes' check (challenge_type in ('focus_minutes', 'streak_days', 'tasks_completed')),
  target_value numeric(10,2) not null default 0 check (target_value >= 0),
  status text not null default 'active' check (status in ('upcoming', 'active', 'completed', 'cancelled')),
  starts_at timestamptz not null default timezone('utc', now()),
  ends_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_group_challenges_group on public.group_challenges(group_id);

create trigger trg_group_challenges_updated_at
  before update on public.group_challenges
  for each row execute function public.set_updated_at();

create table if not exists public.group_activity (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.study_groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  activity_type text not null check (activity_type in ('joined', 'session_completed', 'goal_completed', 'challenge_update', 'milestone')),
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_group_activity_group_created on public.group_activity(group_id, created_at desc);

-- ----------------------------------------------------------------------------
-- 7. NOTIFICATIONS: notifications, notification_preferences
-- ----------------------------------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text,
  category text not null default 'system' check (category in ('reminder', 'focus', 'circle', 'goal', 'system')),
  is_read boolean not null default false,
  action_url text,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_notifications_user_read on public.notifications(user_id, is_read, created_at desc);

create table if not exists public.notification_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  session_reminders boolean not null default true,
  deadline_alerts boolean not null default true,
  circle_updates boolean not null default true,
  weekly_digest boolean not null default false,
  email_notifications boolean not null default false,
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_notification_preferences_updated_at
  before update on public.notification_preferences
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 8. AUTOMATIC USER PROVISIONING ON SIGNUP
-- Creates profile, focus_settings, notification_preferences, and study_streaks
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  raw_username text;
begin
  raw_username := nullif(
    lower(regexp_replace(coalesce(new.raw_user_meta_data ->> 'username', ''), '[^a-z0-9_]', '', 'g')),
    ''
  );

  if raw_username is not null and (length(raw_username) < 3 or length(raw_username) > 30) then
    raw_username := null;
  end if;

  insert into public.profiles (id, full_name, username, email, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    raw_username,
    coalesce(new.email, ''),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;

  insert into public.focus_settings (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  insert into public.notification_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  insert into public.study_streaks (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 9. AUTOMATIC GROUP OWNER MEMBERSHIP ON GROUP CREATION
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_study_group()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.group_members (group_id, user_id, role)
  values (new.id, new.created_by, 'owner')
  on conflict (group_id, user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_study_group_created on public.study_groups;
create trigger on_study_group_created
  after insert on public.study_groups
  for each row execute function public.handle_new_study_group();
