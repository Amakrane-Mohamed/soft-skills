create table if not exists public.assessment_questions (
  id text primary key,
  questionnaire_key text not null,
  version text not null default 'v1',
  order_index int not null,
  text_fr text not null,
  text_en text,
  dimension text,
  reverse_scored boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.assessment_responses (
  session_id uuid not null,
  user_id uuid not null,
  questionnaire_key text not null,
  question_id text not null references public.assessment_questions (id) on delete cascade,
  answer_value int not null check (answer_value between 1 and 7),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (session_id, question_id)
);

create table if not exists public.assessment_scores (
  session_id uuid not null,
  user_id uuid not null,
  phase text not null,
  type_code text,
  scores_json jsonb not null default '{}'::jsonb,
  summary_text text not null,
  source text not null default 'mock',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (session_id, phase)
);

create index if not exists idx_assessment_questions_key_active_order
  on public.assessment_questions (questionnaire_key, is_active, order_index);

create index if not exists idx_assessment_responses_user_questionnaire
  on public.assessment_responses (user_id, questionnaire_key);

create index if not exists idx_assessment_scores_user_phase
  on public.assessment_scores (user_id, phase);

alter table public.assessment_questions enable row level security;
alter table public.assessment_responses enable row level security;
alter table public.assessment_scores enable row level security;

drop policy if exists "assessment_questions_read_authenticated" on public.assessment_questions;
create policy "assessment_questions_read_authenticated"
on public.assessment_questions
for select
to authenticated
using (is_active = true);

drop policy if exists "assessment_responses_read_own" on public.assessment_responses;
create policy "assessment_responses_read_own"
on public.assessment_responses
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "assessment_responses_write_own" on public.assessment_responses;
create policy "assessment_responses_write_own"
on public.assessment_responses
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "assessment_responses_update_own" on public.assessment_responses;
create policy "assessment_responses_update_own"
on public.assessment_responses
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "assessment_scores_read_own" on public.assessment_scores;
create policy "assessment_scores_read_own"
on public.assessment_scores
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "assessment_scores_write_own" on public.assessment_scores;
create policy "assessment_scores_write_own"
on public.assessment_scores
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "assessment_scores_update_own" on public.assessment_scores;
create policy "assessment_scores_update_own"
on public.assessment_scores
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
