create table if not exists public.admin_team_members (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  full_name text not null,
  role text not null check (role in ('super', 'moderator', 'manager')),
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_admin_team_members_email_lower
  on public.admin_team_members (lower(email));

create index if not exists idx_admin_team_members_last_seen
  on public.admin_team_members (last_seen_at desc nulls last);

alter table public.admin_team_members enable row level security;

-- Access only via service role in API routes (admin cookie session).
