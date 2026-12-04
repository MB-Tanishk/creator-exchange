create table public.wallets (
  user_id uuid primary key references public.users(id),
  available integer not null default 0 check (available >= 0)
);

create table public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind = 'welcome_grant'),
  business_key uuid not null,
  member_id uuid not null references public.wallets(user_id),
  created_at timestamptz not null default now(),
  unique (kind, business_key)
);

create table public.wallet_postings (
  transaction_id uuid not null references public.wallet_transactions(id),
  account_id uuid references public.wallets(user_id),
  amount integer not null check (amount <> 0),
  unique nulls not distinct (transaction_id, account_id)
);

create index wallet_postings_account_idx on public.wallet_postings (account_id, transaction_id);

alter table public.wallets enable row level security;
alter table public.wallet_transactions enable row level security;
alter table public.wallet_postings enable row level security;

revoke all on public.wallets, public.wallet_transactions, public.wallet_postings from public, anon, authenticated, service_role;
grant select on public.wallets, public.wallet_transactions, public.wallet_postings to authenticated;

create policy wallet_owner_read on public.wallets for select to authenticated
using (user_id = (select auth.uid()) and (select private.member_is_active(auth.uid())));

create policy wallet_transaction_owner_read on public.wallet_transactions for select to authenticated
using (member_id = (select auth.uid()) and (select private.member_is_active(auth.uid())));

create policy wallet_posting_owner_read on public.wallet_postings for select to authenticated
using (account_id = (select auth.uid()) and (select private.member_is_active(auth.uid())));

create function private.grant_welcome_coins(member uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  posting_transaction uuid;
begin
  if not exists (
    select 1 from auth.users where id = member and email_confirmed_at is not null
  ) then
    return;
  end if;

  insert into public.wallets (user_id) values (member) on conflict (user_id) do nothing;

  insert into public.wallet_transactions (kind, business_key, member_id)
  values ('welcome_grant', member, member)
  on conflict (kind, business_key) do nothing
  returning id into posting_transaction;

  if posting_transaction is not null then
    insert into public.wallet_postings (transaction_id, account_id, amount)
    values (posting_transaction, null, -100), (posting_transaction, member, 100);

    update public.wallets set available = available + 100 where user_id = member;
  end if;
end;
$$;

revoke all on function private.grant_welcome_coins(uuid) from public, anon, authenticated, service_role;

create function private.grant_welcome_on_auth_confirmation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.grant_welcome_coins(new.id);
  return new;
end;
$$;

revoke all on function private.grant_welcome_on_auth_confirmation() from public, anon, authenticated, service_role;

-- For a confirmed insert, PostgreSQL runs this after create_member_account.
create trigger grant_welcome_on_auth_confirmation
after insert or update of email_confirmed_at on auth.users
for each row when (new.email_confirmed_at is not null)
execute function private.grant_welcome_on_auth_confirmation();

select private.grant_welcome_coins(id) from auth.users where email_confirmed_at is not null;

create view private.wallet_reconciliation as
select w.user_id, w.available, coalesce(sum(p.amount), 0) as ledger_balance
from public.wallets w
left join public.wallet_postings p on p.account_id = w.user_id
group by w.user_id, w.available
having w.available <> coalesce(sum(p.amount), 0);

revoke all on private.wallet_reconciliation from public, anon, authenticated, service_role;
