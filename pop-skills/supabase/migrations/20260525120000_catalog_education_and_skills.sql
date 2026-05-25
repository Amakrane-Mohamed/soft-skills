-- Education programs (diplomas / degrees) for autocomplete in student profiles
create table if not exists public.education_programs (
  id text primary key,
  label_fr text not null,
  label_en text not null,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_education_programs_active_sort
  on public.education_programs (is_active, sort_order, label_fr);

alter table public.education_programs enable row level security;

drop policy if exists "education_programs_read_authenticated" on public.education_programs;
create policy "education_programs_read_authenticated"
on public.education_programs
for select
to authenticated
using (is_active = true);

-- Technical skills catalog for autocomplete
create table if not exists public.technical_skills_catalog (
  id text primary key,
  label text not null,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_technical_skills_catalog_active_sort
  on public.technical_skills_catalog (is_active, sort_order, label);

alter table public.technical_skills_catalog enable row level security;

drop policy if exists "technical_skills_catalog_read_authenticated" on public.technical_skills_catalog;
create policy "technical_skills_catalog_read_authenticated"
on public.technical_skills_catalog
for select
to authenticated
using (is_active = true);

insert into public.education_programs (id, label_fr, label_en, sort_order) values
  ('bac', 'Baccalauréat', 'High school diploma', 10),
  ('bac-pro', 'Bac professionnel', 'Vocational baccalaureate', 20),
  ('cap', 'CAP', 'CAP certificate', 30),
  ('bep', 'BEP', 'BEP certificate', 40),
  ('bts', 'BTS', 'BTS (2-year technical degree)', 50),
  ('dut', 'DUT', 'University technology diploma (DUT)', 60),
  ('licence', 'Licence', 'Bachelor''s degree', 70),
  ('licence-pro', 'Licence professionnelle', 'Professional bachelor''s', 80),
  ('master', 'Master', 'Master''s degree', 90),
  ('mba', 'MBA', 'MBA', 100),
  ('ingenieur', 'Diplôme d''ingénieur', 'Engineering degree', 110),
  ('doctorat', 'Doctorat', 'Doctorate', 120),
  ('bootcamp', 'Bootcamp / formation intensive', 'Bootcamp / intensive program', 130),
  ('certif', 'Certification professionnelle', 'Professional certification', 140),
  ('autre', 'Autre formation', 'Other program', 999)
on conflict (id) do update set
  label_fr = excluded.label_fr,
  label_en = excluded.label_en,
  sort_order = excluded.sort_order,
  is_active = true;

insert into public.technical_skills_catalog (id, label, sort_order) values
  ('react', 'React', 10),
  ('typescript', 'TypeScript', 20),
  ('javascript', 'JavaScript', 30),
  ('nodejs', 'Node.js', 40),
  ('python', 'Python', 50),
  ('sql', 'SQL', 60),
  ('html-css', 'HTML / CSS', 70),
  ('figma', 'Figma', 80),
  ('photoshop', 'Photoshop', 90),
  ('java', 'Java', 100),
  ('csharp', 'C#', 110),
  ('php', 'PHP', 120),
  ('docker', 'Docker', 130),
  ('aws', 'AWS', 140),
  ('git', 'Git', 150),
  ('communication', 'Communication', 160),
  ('analyse', 'Analyse de données', 170),
  ('ux', 'UX Research', 180),
  ('prototypage', 'Prototypage', 190),
  ('excel', 'Excel', 200)
on conflict (id) do update set
  label = excluded.label,
  sort_order = excluded.sort_order,
  is_active = true;
