-- Force draft for offers published by enterprises that are not validated yet.
update public.enterprise_offers eo
set
  published = false,
  updated_at = now()
from public.enterprise_contract_validation ecv
where eo.user_id = ecv.user_id
  and eo.published = true
  and ecv.status is distinct from 'validated';

-- Also unpublish offers whose company has no validation row (treated as pending).
update public.enterprise_offers eo
set
  published = false,
  updated_at = now()
where eo.published = true
  and not exists (
    select 1
    from public.enterprise_contract_validation ecv
    where ecv.user_id = eo.user_id
  );
