-- ============================================================================
-- EduFlow Row Level Security (RLS) Policies — Migration 0002
-- Enforces strict least-privilege tenant & group isolation across all tables.
-- ============================================================================

-- Helper functions (SECURITY DEFINER avoids infinite recursion in group RLS)
create or replace function public.is_group_member(target_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.group_members
    where group_id = target_group_id
      and user_id = auth.uid()
  );
$$;

create or replace function public.is_group_admin(target_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.group_members
    where group_id = target_group_id
      and user_id = auth.uid()
      and role in ('owner', 'admin')
  );
$$;

-- Enable RLS on EVERY public table
alter table public.profiles enable row level security;
alter table public.subjects enable row level security;
alter table public.goals enable row level security;
alter table public.tasks enable row level security;
alter table public.task_subtasks enable row level security;
alter table public.focus_settings enable row level security;
alter table public.study_sessions enable row level security;
alter table public.daily_activity enable row level security;
alter table public.study_streaks enable row level security;
alter table public.note_tags enable row level security;
alter table public.notes enable row level security;
alter table public.resource_folders enable row level security;
alter table public.resources enable row level security;
alter table public.friendships enable row level security;
alter table public.friend_invitations enable row level security;
alter table public.study_groups enable row level security;
alter table public.group_members enable row level security;
alter table public.group_invitations enable row level security;
alter table public.shared_goals enable row level security;
alter table public.group_challenges enable row level security;
alter table public.group_activity enable row level security;
alter table public.notifications enable row level security;
alter table public.notification_preferences enable row level security;

-- ----------------------------------------------------------------------------
-- PROFILES: users can only read & modify their own profile
-- ----------------------------------------------------------------------------
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ----------------------------------------------------------------------------
-- OWNER-SCOPED PRIVATE TABLES
-- ----------------------------------------------------------------------------
create policy "subjects_owner_all"
  on public.subjects for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "goals_owner_all"
  on public.goals for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "tasks_owner_all"
  on public.tasks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "task_subtasks_owner_all"
  on public.task_subtasks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "focus_settings_owner_all"
  on public.focus_settings for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "study_sessions_owner_all"
  on public.study_sessions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "daily_activity_owner_all"
  on public.daily_activity for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "study_streaks_owner_all"
  on public.study_streaks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "note_tags_owner_all"
  on public.note_tags for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "notes_owner_all"
  on public.notes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "resource_folders_owner_all"
  on public.resource_folders for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "resources_owner_all"
  on public.resources for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "notifications_owner_all"
  on public.notifications for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "notification_preferences_owner_all"
  on public.notification_preferences for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- SOCIAL: friendships & invitations
-- ----------------------------------------------------------------------------
create policy "friendships_select_participant"
  on public.friendships for select
  using (auth.uid() = user_id or auth.uid() = friend_id);

create policy "friendships_delete_participant"
  on public.friendships for delete
  using (auth.uid() = user_id or auth.uid() = friend_id);

create policy "friend_invitations_select_participant"
  on public.friend_invitations for select
  using (auth.uid() = sender_id or auth.uid() = recipient_id);

create policy "friend_invitations_insert_sender"
  on public.friend_invitations for insert
  with check (auth.uid() = sender_id and status = 'pending');

create policy "friend_invitations_update_participant"
  on public.friend_invitations for update
  using (auth.uid() = sender_id or auth.uid() = recipient_id)
  with check (auth.uid() = sender_id or auth.uid() = recipient_id);

-- ----------------------------------------------------------------------------
-- STUDY GROUPS & AUTHORIZED MEMBER ACCESS
-- ----------------------------------------------------------------------------
create policy "study_groups_select_member_or_public"
  on public.study_groups for select
  using (public.is_group_member(id) or not is_private or created_by = auth.uid());

create policy "study_groups_insert_creator"
  on public.study_groups for insert
  with check (auth.uid() = created_by);

create policy "study_groups_update_admin"
  on public.study_groups for update
  using (public.is_group_admin(id))
  with check (public.is_group_admin(id));

create policy "study_groups_delete_owner"
  on public.study_groups for delete
  using (auth.uid() = created_by);

create policy "group_members_select_member"
  on public.group_members for select
  using (public.is_group_member(group_id));

create policy "group_members_insert_admin_or_self"
  on public.group_members for insert
  with check (public.is_group_admin(group_id));

create policy "group_members_update_admin"
  on public.group_members for update
  using (public.is_group_admin(group_id))
  with check (public.is_group_admin(group_id));

create policy "group_members_delete_admin_or_self"
  on public.group_members for delete
  using (public.is_group_admin(group_id) or auth.uid() = user_id);

create policy "group_invitations_select_participant"
  on public.group_invitations for select
  using (
    auth.uid() = invitee_id
    or auth.uid() = inviter_id
    or public.is_group_admin(group_id)
  );

create policy "group_invitations_insert_admin"
  on public.group_invitations for insert
  with check (
    auth.uid() = inviter_id
    and public.is_group_admin(group_id)
    and status = 'pending'
  );

create policy "group_invitations_update_participant"
  on public.group_invitations for update
  using (auth.uid() = invitee_id or auth.uid() = inviter_id or public.is_group_admin(group_id))
  with check (auth.uid() = invitee_id or auth.uid() = inviter_id or public.is_group_admin(group_id));

create policy "shared_goals_select_member"
  on public.shared_goals for select
  using (public.is_group_member(group_id));

create policy "shared_goals_insert_member"
  on public.shared_goals for insert
  with check (public.is_group_member(group_id) and auth.uid() = created_by);

create policy "shared_goals_update_creator_or_admin"
  on public.shared_goals for update
  using (auth.uid() = created_by or public.is_group_admin(group_id))
  with check (auth.uid() = created_by or public.is_group_admin(group_id));

create policy "shared_goals_delete_creator_or_admin"
  on public.shared_goals for delete
  using (auth.uid() = created_by or public.is_group_admin(group_id));

create policy "group_challenges_select_member"
  on public.group_challenges for select
  using (public.is_group_member(group_id));

create policy "group_challenges_insert_admin"
  on public.group_challenges for insert
  with check (public.is_group_admin(group_id) and auth.uid() = created_by);

create policy "group_challenges_update_admin"
  on public.group_challenges for update
  using (public.is_group_admin(group_id))
  with check (public.is_group_admin(group_id));

create policy "group_challenges_delete_admin"
  on public.group_challenges for delete
  using (public.is_group_admin(group_id));

create policy "group_activity_select_member"
  on public.group_activity for select
  using (public.is_group_member(group_id));

create policy "group_activity_insert_member"
  on public.group_activity for insert
  with check (public.is_group_member(group_id) and auth.uid() = user_id);
