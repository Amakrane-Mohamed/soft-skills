create table if not exists public.formations (
  id text primary key,
  title text not null,
  description text not null,
  image_url text,
  is_active boolean not null default true,
  target_skills text[] not null default '{}',
  target_languages text[] not null default '{}',
  target_personality_types text[] not null default '{}',
  target_softskills jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.formation_recommendations (
  session_id uuid not null,
  user_id uuid not null,
  formation_id text not null references public.formations(id) on delete cascade,
  score numeric not null,
  reason text not null,
  created_at timestamptz not null default now(),
  primary key (session_id, formation_id)
);

create index if not exists idx_formation_recommendations_user_created
  on public.formation_recommendations (user_id, created_at desc);

alter table public.formations enable row level security;
alter table public.formation_recommendations enable row level security;

drop policy if exists "formations_read_authenticated" on public.formations;
create policy "formations_read_authenticated"
on public.formations
for select
to authenticated
using (is_active = true);

drop policy if exists "formation_reco_read_own" on public.formation_recommendations;
create policy "formation_reco_read_own"
on public.formation_recommendations
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "formation_reco_write_own" on public.formation_recommendations;
create policy "formation_reco_write_own"
on public.formation_recommendations
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "formation_reco_update_own" on public.formation_recommendations;
create policy "formation_reco_update_own"
on public.formation_recommendations
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

insert into public.formations
(id, title, description, image_url, target_skills, target_languages, target_personality_types, target_softskills, is_active)
values
('formation-1','Formation 1','Maitrisez les fondamentaux du marketing digital, du SEO au social media en passant par l''analyse de donnees','https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=1200&auto=format&fit=crop',array['Communication','Analyse','Design Sprint'],array['Francais'],array['LOGICIEN (INTP-A)','AVENTURIER (ISFP-A)'],'{"communication":0.7,"analysis":0.8}'::jsonb,true),
('formation-2','Formation 2','Apprenez a creer des applications web completes avec les technologies modernes React, Node.js et bases de donnees','https://images.unsplash.com/photo-1461749280684-dccba630e2f6?q=80&w=1200&auto=format&fit=crop',array['React','Node.js','SQL','HTML / CSS'],array['Francais','Anglais'],array['LOGICIEN (INTP-A)'],'{"analysis":0.8,"autonomy":0.7}'::jsonb,true),
('formation-3','Formation 3','Explorez l''analyse de donnees, le machine learning et l''IA appliquee pour transformer les donnees en insights','https://images.unsplash.com/photo-1518186285589-2f7649de83e0?q=80&w=1200&auto=format&fit=crop',array['Analyse','Python','SQL'],array['Francais','Anglais'],array['LOGICIEN (INTP-A)'],'{"analysis":0.9,"creative":0.6}'::jsonb,true),
('formation-4','Formation 4','Concevez des interfaces intuitives et centrees utilisateur avec les methodes de design thinking et prototypage','https://images.unsplash.com/photo-1559028012-481c04fa702d?q=80&w=1200&auto=format&fit=crop',array['Figma','Prototypage','UX Research','Design System'],array['Francais'],array['AVENTURIER (ISFP-A)','LOGICIEN (INTP-A)'],'{"communication":0.7,"teamwork":0.8,"creative":0.8}'::jsonb,true)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  image_url = excluded.image_url,
  target_skills = excluded.target_skills,
  target_languages = excluded.target_languages,
  target_personality_types = excluded.target_personality_types,
  target_softskills = excluded.target_softskills,
  is_active = excluded.is_active,
  updated_at = now();
