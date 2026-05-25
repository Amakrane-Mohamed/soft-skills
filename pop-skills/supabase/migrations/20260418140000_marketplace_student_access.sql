-- Published offers visible to authenticated users when enterprise contract is validated.
-- Company display fields snapshotted on offer create/update for student-facing APIs.
-- Student applications with RLS; bump offer candidates_count on new application.

alter table if exists public.enterprise_offers
  add column if not exists company_display_name text not null default '',
  add column if not exists company_logo_url text not null default '',
  add column if not exists company_industry text not null default '',
  add column if not exists company_city text not null default '',
  add column if not exists company_size text not null default '',
  add column if not exists company_about text not null default '';

create table if not exists public.student_applications (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users (id) on delete cascade,
  offer_id uuid not null references public.enterprise_offers (id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending', 'in_progress', 'interview', 'rejected', 'withdrawn')),
  match_score integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, offer_id)
);

create index if not exists idx_student_applications_student_updated
  on public.student_applications (student_id, updated_at desc);

create index if not exists idx_student_applications_offer
  on public.student_applications (offer_id);

alter table public.student_applications enable row level security;

drop policy if exists "student_applications_select_own" on public.student_applications;
create policy "student_applications_select_own"
  on public.student_applications
  for select
  to authenticated
  using (auth.uid() = student_id);

drop policy if exists "student_applications_insert_own" on public.student_applications;
create policy "student_applications_insert_own"
  on public.student_applications
  for insert
  to authenticated
  with check (auth.uid() = student_id);

drop policy if exists "student_applications_update_own" on public.student_applications;
create policy "student_applications_update_own"
  on public.student_applications
  for update
  to authenticated
  using (auth.uid() = student_id)
  with check (auth.uid() = student_id);

drop policy if exists "enterprise_offers_select_published_validated" on public.enterprise_offers;
create policy "enterprise_offers_select_published_validated"
  on public.enterprise_offers
  for select
  to authenticated
  using (
    published = true
    and exists (
      select 1
      from public.enterprise_contract_validation ecv
      where ecv.user_id = enterprise_offers.user_id
        and ecv.status = 'validated'
    )
  );

create or replace function public.bump_enterprise_offer_candidates_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.enterprise_offers
  set candidates_count = coalesce(candidates_count, 0) + 1,
      updated_at = now()
  where id = new.offer_id;
  return new;
end;
$$;

drop trigger if exists trg_student_applications_bump_count on public.student_applications;
create trigger trg_student_applications_bump_count
  after insert on public.student_applications
  for each row
  execute function public.bump_enterprise_offer_candidates_count();
