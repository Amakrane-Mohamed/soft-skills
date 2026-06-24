-- Sector assessment track linked to an enterprise offer (PopSkills industry catalog).
alter table public.enterprise_offers
  add column if not exists sector_id text;

comment on column public.enterprise_offers.sector_id is
  'PopSkills sector assessment id (e.g. luxe, finance, hospitality).';
