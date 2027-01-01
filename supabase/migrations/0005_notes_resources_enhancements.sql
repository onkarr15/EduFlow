-- ============================================================================
-- EduFlow Notes & Resources Enhancements — Migration 0005
-- Adds structured JSON content & goal linking for notes, and tags for resources.
-- ============================================================================

alter table public.notes
  add column if not exists content_json jsonb,
  add column if not exists goal_id uuid references public.goals(id) on delete set null;

create index if not exists idx_notes_goal_id on public.notes(goal_id);

alter table public.resources
  add column if not exists tags text[] not null default '{}';
