alter table public.wallet_transactions
  add column source_id uuid references public.wallets(user_id),
  drop constraint wallet_transactions_kind_check,
  add constraint wallet_transactions_valid_transfer check (
    (kind = 'welcome_grant' and source_id is null and business_key = member_id)
    or (kind in ('eligible_like', 'eligible_share') and source_id is not null and source_id <> member_id)
  );

create unique index wallet_external_action_once on public.wallet_transactions(business_key)
where kind in ('eligible_like', 'eligible_share');

drop policy wallet_transaction_owner_read on public.wallet_transactions;
create policy wallet_transaction_owner_read on public.wallet_transactions for select to authenticated
using ((select auth.uid()) in (member_id, source_id) and (select private.member_is_active(auth.uid())));

-- Internal accounting primitive. A future claim workflow must call this in the
-- same transaction as authorized claim approval and supply its verified action ID.
create function private.post_eligible_action_transfer(
  action_id uuid, owner_id uuid, participant_id uuid, action_kind text
)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  transfer_id uuid;
  prior public.wallet_transactions%rowtype;
  locked_wallets integer;
begin
  if action_id is null or owner_id is null or participant_id is null
     or owner_id = participant_id or action_kind is null
     or action_kind not in ('eligible_like', 'eligible_share') then
    raise invalid_parameter_value using message = 'Invalid reward transfer';
  end if;

  if not private.member_is_active(owner_id) or not private.member_is_active(participant_id) then
    raise insufficient_privilege using message = 'Both members must be active and verified';
  end if;

  perform 1 from public.wallets where user_id in (owner_id, participant_id) order by user_id for update;
  get diagnostics locked_wallets = row_count;
  if locked_wallets <> 2 then
    raise sqlstate 'P0002' using message = 'Both wallets must exist';
  end if;

  insert into public.wallet_transactions(kind, business_key, member_id, source_id)
  values (action_kind, action_id, participant_id, owner_id)
  on conflict do nothing returning id into transfer_id;

  if transfer_id is null then
    select * into strict prior from public.wallet_transactions
    where business_key = action_id and kind in ('eligible_like', 'eligible_share');
    if prior.source_id <> owner_id or prior.member_id <> participant_id or prior.kind <> action_kind then
      raise unique_violation using message = 'Verified action already used for a different transfer';
    end if;
    return prior.id;
  end if;

  update public.wallets set available = available - 2 where user_id = owner_id and available >= 2;
  if not found then
    raise check_violation using message = 'Insufficient coins';
  end if;

  update public.wallets set available = available + 2 where user_id = participant_id;
  insert into public.wallet_postings(transaction_id, account_id, amount)
  values (transfer_id, owner_id, -2), (transfer_id, participant_id, 2);
  return transfer_id;
end;
$$;

revoke all on function private.post_eligible_action_transfer(uuid, uuid, uuid, text)
from public, anon, authenticated, service_role;
