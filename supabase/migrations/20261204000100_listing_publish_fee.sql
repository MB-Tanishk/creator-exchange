alter table public.wallet_transactions
  drop constraint wallet_transactions_valid_transfer,
  add constraint wallet_transactions_valid_transfer check (
    (kind = 'welcome_grant' and source_id is null and business_key = member_id)
    or (kind in ('eligible_like', 'eligible_share') and source_id is not null and source_id <> member_id)
    or (kind = 'campaign_publish_fee' and source_id is not null and source_id = member_id)
  );

create function private.charge_listing_publish_fee() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  fee constant integer := 25;
  transaction_id uuid;
begin
  -- Existing active listings and resumes were published already.
  if new.state <> 'active' or (tg_op = 'UPDATE' and old.state <> 'draft') then
    return new;
  end if;

  -- The predicate is rechecked against the locked wallet row on concurrent writes.
  update public.wallets set available = available - fee
  where user_id = new.owner_id and available >= fee;
  if not found then
    raise sqlstate 'PT409' using message = 'Publishing requires 25 available coins';
  end if;

  insert into public.wallet_transactions(kind, business_key, member_id, source_id)
  values ('campaign_publish_fee', new.id, new.owner_id, new.owner_id)
  returning id into transaction_id;

  insert into public.wallet_postings(transaction_id, account_id, amount)
  values (transaction_id, new.owner_id, -fee), (transaction_id, null, fee);

  return new;
end;
$$;

revoke all on function private.charge_listing_publish_fee()
from public, anon, authenticated, service_role;

create trigger charge_listing_publish_fee
after insert or update of state on public.campaigns
for each row execute function private.charge_listing_publish_fee();
