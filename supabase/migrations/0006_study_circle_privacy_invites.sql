-- ============================================================================
-- EduFlow Study Circle Privacy, Invitations & Safe RPCs — Migration 0006
-- ============================================================================

-- 1. Privacy settings on profiles
alter table public.profiles
  add column if not exists profile_visibility text not null default 'friends'
    check (profile_visibility in ('public', 'friends', 'private')),
  add column if not exists stats_visibility text not null default 'friends'
    check (stats_visibility in ('public', 'friends', 'private')),
  add column if not exists shared_goal_visibility text not null default 'friends'
    check (shared_goal_visibility in ('public', 'friends', 'private')),
  add column if not exists leaderboard_opt_in boolean not null default true,
  add column if not exists status_visibility text not null default 'friends'
    check (status_visibility in ('public', 'friends', 'private'));

-- 2. Group image support
alter table public.study_groups
  add column if not exists avatar_url text;

-- 3. Shareable tokens & expiry on friend_invitations
alter table public.friend_invitations
  alter column recipient_id drop not null,
  add column if not exists invite_email text,
  add column if not exists invite_token uuid not null default gen_random_uuid(),
  add column if not exists expires_at timestamptz not null default (timezone('utc', now()) + interval '7 days');

create unique index if not exists idx_friend_invites_token
  on public.friend_invitations(invite_token);

-- 4. Shareable tokens & expiry on group_invitations
alter table public.group_invitations
  alter column invitee_id drop not null,
  add column if not exists invite_email text,
  add column if not exists invite_token uuid not null default gen_random_uuid(),
  add column if not exists expires_at timestamptz not null default (timezone('utc', now()) + interval '7 days');

create unique index if not exists idx_group_invites_token
  on public.group_invitations(invite_token);

-- 5. Safe username search RPC (never exposes private email or private profiles)
create or replace function public.search_students_by_username(search_term text)
returns table (
  id uuid,
  username text,
  full_name text,
  avatar_url text
)
language sql
stable
security definer
set search_path = public
as $$
  select p.id, p.username, p.full_name, p.avatar_url
  from public.profiles p
  where auth.uid() is not null
    and p.id <> auth.uid()
    and p.username is not null
    and p.profile_visibility <> 'private'
    and length(trim(search_term)) >= 2
    and (
      p.username ilike '%' || trim(search_term) || '%'
      or p.full_name ilike '%' || trim(search_term) || '%'
    )
  order by p.username asc
  limit 12;
$$;

-- 6. Safe leaderboard RPC (verified completed non-break sessions, opt-in only)
create or replace function public.get_study_circle_leaderboard(
  period text default 'weekly',
  target_group_id uuid default null
)
returns table (
  user_id uuid,
  full_name text,
  username text,
  avatar_url text,
  total_minutes numeric,
  sessions_completed bigint,
  shared_goals_completed bigint
)
language sql
stable
security definer
set search_path = public
as $$
  with window_start as (
    select case
      when period = 'monthly' then timezone('utc', now()) - interval '30 days'
      else timezone('utc', now()) - interval '7 days'
    end as since_ts
  ),
  allowed_users as (
    select auth.uid() as uid
    union
    select f.friend_id
    from public.friendships f
    where target_group_id is null and f.user_id = auth.uid()
    union
    select f.user_id
    from public.friendships f
    where target_group_id is null and f.friend_id = auth.uid()
    union
    select gm.user_id
    from public.group_members gm
    where target_group_id is not null
      and gm.group_id = target_group_id
      and public.is_group_member(target_group_id)
  )
  select
    p.id as user_id,
    p.full_name,
    p.username,
    p.avatar_url,
    coalesce(sum(ss.duration_minutes), 0) as total_minutes,
    count(ss.id) as sessions_completed,
    (
      select count(*)
      from public.shared_goals sg
      where sg.created_by = p.id
        and sg.status = 'completed'
        and (target_group_id is null or sg.group_id = target_group_id)
    ) as shared_goals_completed
  from allowed_users au
  join public.profiles p on p.id = au.uid
  left join public.study_sessions ss
    on ss.user_id = p.id
    and ss.status = 'completed'
    and ss.session_type not in ('short_break', 'long_break')
    and coalesce(ss.ended_at, ss.created_at) >= (select since_ts from window_start)
  where auth.uid() is not null
    and (p.id = auth.uid() or p.leaderboard_opt_in = true)
  group by p.id, p.full_name, p.username, p.avatar_url
  order by total_minutes desc, sessions_completed desc;
$$;

-- 7. Group avatars bucket (public read, authenticated upload, 2 MB images)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'group-avatars',
  'group-avatars',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create policy "group_avatars_public_read"
  on storage.objects for select
  using (bucket_id = 'group-avatars');

create policy "group_avatars_auth_insert"
  on storage.objects for insert
  with check (bucket_id = 'group-avatars' and auth.uid() is not null);
