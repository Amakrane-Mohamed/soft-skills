alter table public.admin_team_members
  add column if not exists phone text not null default '',
  add column if not exists settings jsonb not null default '{}'::jsonb,
  add column if not exists password_hash text;
