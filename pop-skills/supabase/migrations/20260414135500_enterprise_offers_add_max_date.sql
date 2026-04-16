alter table if exists public.enterprise_offers
  add column if not exists max_date date;
