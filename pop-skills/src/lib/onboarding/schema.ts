export const ONBOARDING_SCHEMA_SQL = `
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

create table if not exists public.assessment_responses (
  user_id uuid not null,
  phase text not null,
  question_id text not null,
  answer_value jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, phase, question_id)
);

create table if not exists public.assessment_scores (
  user_id uuid not null,
  phase text not null,
  scores jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, phase)
);
`;
