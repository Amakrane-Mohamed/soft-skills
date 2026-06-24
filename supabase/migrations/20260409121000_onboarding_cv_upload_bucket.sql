insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'onboarding-cvs',
  'onboarding-cvs',
  true,
  8388608,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "onboarding_cvs_select_own" on storage.objects;
create policy "onboarding_cvs_select_own"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'onboarding-cvs'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "onboarding_cvs_insert_own" on storage.objects;
create policy "onboarding_cvs_insert_own"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'onboarding-cvs'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "onboarding_cvs_update_own" on storage.objects;
create policy "onboarding_cvs_update_own"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'onboarding-cvs'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'onboarding-cvs'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "onboarding_cvs_delete_own" on storage.objects;
create policy "onboarding_cvs_delete_own"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'onboarding-cvs'
  and (storage.foldername(name))[1] = auth.uid()::text
);
