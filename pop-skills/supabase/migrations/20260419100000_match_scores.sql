-- Pre-computed match scores between every student and every published offer.
-- Populated by the compute-match-scores edge function and by the student
-- offers API route on first visit (bootstrap).  Enterprises read scores for
-- their own offers; students read scores for themselves.

create table if not exists public.match_scores (
  student_id  uuid not null references auth.users (id) on delete cascade,
  offer_id    uuid not null references public.enterprise_offers (id) on delete cascade,
  score       integer not null default 0 check (score between 0 and 100),
  top_match   boolean not null default false,
  computed_at timestamptz not null default now(),
  primary key (student_id, offer_id)
);

create index if not exists idx_match_scores_student
  on public.match_scores (student_id, score desc);

create index if not exists idx_match_scores_offer
  on public.match_scores (offer_id, score desc);

alter table public.match_scores enable row level security;

-- Students can read and upsert their own scores (bootstrap from offers page).
drop policy if exists "match_scores_student_all" on public.match_scores;
create policy "match_scores_student_all"
  on public.match_scores
  for all
  to authenticated
  using  (auth.uid() = student_id)
  with check (auth.uid() = student_id);

-- Enterprises can read scores for offers they own (matching / candidates views).
drop policy if exists "match_scores_enterprise_select" on public.match_scores;
create policy "match_scores_enterprise_select"
  on public.match_scores
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.enterprise_offers eo
      where eo.id = offer_id
        and eo.user_id = auth.uid()
    )
  );
