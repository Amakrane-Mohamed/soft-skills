-- Enterprise contract validation: source of truth for PopSkills admin approval.
-- Authenticated enterprises can read their row and insert/update only while not validated.
-- Service role (admin tools) bypasses RLS and may set status to validated/rejected.

create table if not exists public.enterprise_contract_validation (
  user_id uuid not null primary key references auth.users (id) on delete cascade,
  status text not null default 'pending_validation'
    check (status in ('pending_validation', 'validated', 'rejected')),
  submitted_at timestamptz not null default now(),
  validated_at timestamptz,
  updated_at timestamptz not null default now()
);

create index if not exists idx_enterprise_contract_validation_status
  on public.enterprise_contract_validation (status);

comment on table public.enterprise_contract_validation is
  'PopSkills contract gate for company accounts. Admin dashboard: use the service role to UPDATE status (e.g. to validated) and set validated_at; RLS blocks status changes from the anon/authenticated client keys.';

alter table public.enterprise_contract_validation enable row level security;

drop policy if exists "enterprise_contract_validation_select_own"
  on public.enterprise_contract_validation;
create policy "enterprise_contract_validation_select_own"
  on public.enterprise_contract_validation
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "enterprise_contract_validation_insert_own"
  on public.enterprise_contract_validation;
create policy "enterprise_contract_validation_insert_own"
  on public.enterprise_contract_validation
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "enterprise_contract_validation_update_own_pre_validation"
  on public.enterprise_contract_validation;
create policy "enterprise_contract_validation_update_own_pre_validation"
  on public.enterprise_contract_validation
  for update
  to authenticated
  using (auth.uid() = user_id and status in ('pending_validation', 'rejected'))
  with check (
    auth.uid() = user_id
    and status in ('pending_validation', 'rejected')
  );
