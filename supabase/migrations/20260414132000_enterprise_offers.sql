create extension if not exists pgcrypto;

create table if not exists public.enterprise_offers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  salary text not null default '',
  start_date date,
  education_level text not null default '',
  experience_years text not null default '',
  location text not null default '',
  work_arrangement text not null default '',
  description text not null default '',
  role_details text not null default '',
  interview_process text not null default '',
  hard_skills text[] not null default '{}',
  soft_skills text[] not null default '{}',
  qa_enabled boolean not null default true,
  qa_items jsonb not null default '[]'::jsonb,
  candidates_count integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_enterprise_offers_user_created
  on public.enterprise_offers (user_id, created_at desc);

alter table public.enterprise_offers enable row level security;

drop policy if exists "enterprise_offers_select_own" on public.enterprise_offers;
create policy "enterprise_offers_select_own"
  on public.enterprise_offers
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "enterprise_offers_insert_own" on public.enterprise_offers;
create policy "enterprise_offers_insert_own"
  on public.enterprise_offers
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "enterprise_offers_update_own" on public.enterprise_offers;
create policy "enterprise_offers_update_own"
  on public.enterprise_offers
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "enterprise_offers_delete_own" on public.enterprise_offers;
create policy "enterprise_offers_delete_own"
  on public.enterprise_offers
  for delete
  to authenticated
  using (auth.uid() = user_id);
