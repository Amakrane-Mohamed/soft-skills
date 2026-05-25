-- Allow students to withdraw (delete) their own applications; keep offer candidate counts in sync.

drop policy if exists "student_applications_delete_own" on public.student_applications;
create policy "student_applications_delete_own"
  on public.student_applications
  for delete
  to authenticated
  using (auth.uid() = student_id);

create or replace function public.dec_enterprise_offer_candidates_on_app_delete()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.enterprise_offers
  set candidates_count = greatest(0, coalesce(candidates_count, 0) - 1),
      updated_at = now()
  where id = old.offer_id;
  return old;
end;
$$;

drop trigger if exists trg_student_applications_dec_count on public.student_applications;
create trigger trg_student_applications_dec_count
  after delete on public.student_applications
  for each row
  execute function public.dec_enterprise_offer_candidates_on_app_delete();
