alter table public.assessment_questions
  add column if not exists theme_index int,
  add column if not exists question_type text not null default 'single_choice',
  add column if not exists answer_label_fr text,
  add column if not exists answer_label_en text;

create table if not exists public.assessment_question_options (
  id text primary key,
  question_id text not null references public.assessment_questions(id) on delete cascade,
  option_value text not null,
  label_fr text not null,
  label_en text,
  order_index int not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create unique index if not exists idx_assessment_question_options_unique
  on public.assessment_question_options (question_id, option_value);

create index if not exists idx_assessment_question_options_order
  on public.assessment_question_options (question_id, order_index);

alter table public.assessment_question_options enable row level security;

drop policy if exists "assessment_question_options_read_authenticated" on public.assessment_question_options;
create policy "assessment_question_options_read_authenticated"
on public.assessment_question_options
for select
to authenticated
using (is_active = true);

alter table public.assessment_responses
  drop constraint if exists assessment_responses_answer_value_check;

drop index if exists idx_assessment_responses_user_questionnaire;

drop index if exists idx_assessment_scores_user_phase;

drop index if exists idx_assessment_questions_key_active_order;

drop index if exists idx_assessment_responses_user_questionnaire;

drop policy if exists "assessment_responses_read_own" on public.assessment_responses;
drop policy if exists "assessment_responses_write_own" on public.assessment_responses;
drop policy if exists "assessment_responses_update_own" on public.assessment_responses;

drop table if exists public.assessment_responses;

create table public.assessment_responses (
  session_id uuid not null,
  user_id uuid not null,
  phase text not null,
  question_id text not null references public.assessment_questions (id) on delete cascade,
  answer_value jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (session_id, phase, question_id)
);

create index idx_assessment_responses_user_phase
  on public.assessment_responses (user_id, phase);

alter table public.assessment_responses enable row level security;

create policy "assessment_responses_read_own"
on public.assessment_responses
for select
to authenticated
using (auth.uid() = user_id);

create policy "assessment_responses_write_own"
on public.assessment_responses
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "assessment_responses_update_own"
on public.assessment_responses
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

insert into public.assessment_questions (
  id, questionnaire_key, version, order_index, text_fr, text_en, theme_index, question_type, is_active
)
values
  ('ps_1', 'popskills', 'v1', 1, 'Avant de commencer, quel secteur d''activité vous intéresse ?', null, 1, 'single_choice', true),
  ('ps_2', 'popskills', 'v1', 2, 'Comment communiquez-vous une idée complexe à votre équipe ? *', null, 2, 'single_choice', true),
  ('ps_3', 'popskills', 'v1', 3, 'Décrivez une situation professionnelle ou personnelle dans laquelle vous avez dû faire face à un défi important. *', null, 3, 'textarea', true),
  ('ps_4', 'popskills', 'v1', 4, 'Comment décririez-vous votre capacité d''analyse face à un problème complexe ? *', null, 2, 'single_choice', true)
on conflict (id) do update
set
  questionnaire_key = excluded.questionnaire_key,
  version = excluded.version,
  order_index = excluded.order_index,
  text_fr = excluded.text_fr,
  text_en = excluded.text_en,
  theme_index = excluded.theme_index,
  question_type = excluded.question_type,
  is_active = excluded.is_active;

insert into public.assessment_question_options (id, question_id, option_value, label_fr, order_index, is_active)
values
  ('ps_1_opt_1', 'ps_1', '1', 'Finance', 1, true),
  ('ps_1_opt_2', 'ps_1', '2', 'Industrie', 2, true),
  ('ps_1_opt_3', 'ps_1', '3', 'Restauration', 3, true),
  ('ps_1_opt_4', 'ps_1', '4', 'Éducation', 4, true),
  ('ps_1_opt_5', 'ps_1', '5', 'Technologie', 5, true),
  ('ps_1_opt_6', 'ps_1', '6', 'Santé', 6, true),
  ('ps_1_opt_7', 'ps_1', '7', 'Tourisme', 7, true),
  ('ps_2_opt_1', 'ps_2', '1', 'J''utilise des schémas et des exemples concrets.', 1, true),
  ('ps_2_opt_2', 'ps_2', '2', 'Je prépare une présentation détaillée.', 2, true),
  ('ps_2_opt_3', 'ps_2', '3', 'J''en discute informellement avec chaque membre.', 3, true),
  ('ps_2_opt_4', 'ps_2', '4', 'J''envoie un document écrit détaillé.', 4, true),
  ('ps_4_opt_1', 'ps_4', '1', 'Je décompose le problème en sous-parties pour mieux l''analyser.', 1, true),
  ('ps_4_opt_2', 'ps_4', '2', 'Je fais confiance à mon intuition pour trouver une solution.', 2, true),
  ('ps_4_opt_3', 'ps_4', '3', 'Je consulte des experts ou des ressources avant de décider.', 3, true),
  ('ps_4_opt_4', 'ps_4', '4', 'Je teste plusieurs solutions rapidement.', 4, true)
on conflict (id) do update
set
  question_id = excluded.question_id,
  option_value = excluded.option_value,
  label_fr = excluded.label_fr,
  order_index = excluded.order_index,
  is_active = excluded.is_active;
