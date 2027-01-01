-- ============================================================================
-- EduFlow Storage Buckets & Policies — Migration 0003
-- Buckets: avatars (public read), resource-attachments (private),
--          note-attachments (private)
-- File paths MUST start with "<user_uuid>/..." for owner-scoped access.
-- ============================================================================

-- 1. Profile Avatars (2 MB max, images only)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- 2. Resource Attachments (15 MB max, docs/PDF/images)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'resource-attachments',
  'resource-attachments',
  false,
  15728640,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain',
    'text/markdown',
    'image/jpeg',
    'image/png',
    'image/webp'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- 3. Note Attachments (10 MB max, PDF/text/images)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'note-attachments',
  'note-attachments',
  false,
  10485760,
  array[
    'application/pdf',
    'text/plain',
    'text/markdown',
    'image/jpeg',
    'image/png',
    'image/webp'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Storage RLS Policies: avatars
create policy "avatars_public_read"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "avatars_owner_insert"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "avatars_owner_update"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "avatars_owner_delete"
  on storage.objects for delete
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Storage RLS Policies: resource-attachments (private owner-only)
create policy "resources_storage_owner_select"
  on storage.objects for select
  using (
    bucket_id = 'resource-attachments'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "resources_storage_owner_insert"
  on storage.objects for insert
  with check (
    bucket_id = 'resource-attachments'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "resources_storage_owner_update"
  on storage.objects for update
  using (
    bucket_id = 'resource-attachments'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "resources_storage_owner_delete"
  on storage.objects for delete
  using (
    bucket_id = 'resource-attachments'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Storage RLS Policies: note-attachments (private owner-only)
create policy "notes_storage_owner_select"
  on storage.objects for select
  using (
    bucket_id = 'note-attachments'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "notes_storage_owner_insert"
  on storage.objects for insert
  with check (
    bucket_id = 'note-attachments'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "notes_storage_owner_update"
  on storage.objects for update
  using (
    bucket_id = 'note-attachments'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "notes_storage_owner_delete"
  on storage.objects for delete
  using (
    bucket_id = 'note-attachments'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
