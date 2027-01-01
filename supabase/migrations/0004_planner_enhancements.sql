-- ============================================================================
-- EduFlow Planner Enhancements — Migration 0004
-- Adds optional start_date to goals for timeline planning & history views.
-- ============================================================================

alter table public.goals
  add column if not exists start_date date;
