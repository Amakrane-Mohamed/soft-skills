-- Core onboarding state table (was defined in app code but missing from migrations).
create table if not exists public.onboarding_sessions (
  user_id uuid not null,
  profile_type text not null,
  status text not null default 'in_progress',
  current_path text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, profile_type)
);

create index if not exists idx_onboarding_sessions_user_id
  on public.onboarding_sessions (user_id);

create index if not exists idx_onboarding_sessions_profile_type
  on public.onboarding_sessions (profile_type);

alter table public.onboarding_sessions enable row level security;

drop policy if exists "onboarding_sessions_select_own" on public.onboarding_sessions;
create policy "onboarding_sessions_select_own"
on public.onboarding_sessions
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "onboarding_sessions_insert_own" on public.onboarding_sessions;
create policy "onboarding_sessions_insert_own"
on public.onboarding_sessions
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "onboarding_sessions_update_own" on public.onboarding_sessions;
create policy "onboarding_sessions_update_own"
on public.onboarding_sessions
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "onboarding_sessions_delete_own" on public.onboarding_sessions;
create policy "onboarding_sessions_delete_own"
on public.onboarding_sessions
for delete
to authenticated
using (auth.uid() = user_id);
