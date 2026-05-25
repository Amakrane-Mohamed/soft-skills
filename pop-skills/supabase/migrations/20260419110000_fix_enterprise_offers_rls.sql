-- Fix: enterprise_offers RLS policy for students used a direct subquery on
-- enterprise_contract_validation, but students have no SELECT policy on that
-- table → the EXISTS always evaluated to false → students saw 0 offers.
-- Solution: wrap the check in a SECURITY DEFINER function that runs as the
-- table owner and bypasses RLS on enterprise_contract_validation.

create or replace function public.is_enterprise_validated(enterprise_user_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.enterprise_contract_validation
    where user_id = enterprise_user_id
      and status = 'validated'
  );
$$;

-- Recreate the student-facing offer visibility policy using the SECURITY DEFINER function.
drop policy if exists "enterprise_offers_select_published_validated" on public.enterprise_offers;
create policy "enterprise_offers_select_published_validated"
  on public.enterprise_offers
  for select
  to authenticated
  using (
    published = true
    and public.is_enterprise_validated(user_id)
  );
