-- Student profile admin validation (PopSkills team approves completed onboarding).
-- Authenticated students can read their row and insert/update only while not validated.
-- Service role (admin tools) bypasses RLS and may set status to validated/rejected.

create table if not exists public.student_profile_validation (
  user_id uuid not null primary key references auth.users (id) on delete cascade,
  status text not null default 'pending_validation'
    check (status in ('pending_validation', 'validated', 'rejected')),
  submitted_at timestamptz not null default now(),
  validated_at timestamptz,
  updated_at timestamptz not null default now()
);

create index if not exists idx_student_profile_validation_status
  on public.student_profile_validation (status);

comment on table public.student_profile_validation is
  'Admin gate for student accounts. Missing row = not validated (app shows pending). Service role sets status to validated after review.';

alter table public.student_profile_validation enable row level security;

drop policy if exists "student_profile_validation_select_own"
  on public.student_profile_validation;
create policy "student_profile_validation_select_own"
  on public.student_profile_validation
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "student_profile_validation_insert_own"
  on public.student_profile_validation;
create policy "student_profile_validation_insert_own"
  on public.student_profile_validation
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "student_profile_validation_update_own_pre_validation"
  on public.student_profile_validation;
create policy "student_profile_validation_update_own_pre_validation"
  on public.student_profile_validation
  for update
  to authenticated
  using (auth.uid() = user_id and status in ('pending_validation', 'rejected'))
  with check (
    auth.uid() = user_id
    and status in ('pending_validation', 'rejected')
  );
