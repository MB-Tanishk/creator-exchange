begin;
set local search_path = public, extensions;
select plan(15);

insert into auth.users (id, email, email_confirmed_at) values
  ('00000000-0000-4000-8000-000000000021', 'wallet-pending@example.test', null),
  ('00000000-0000-4000-8000-000000000022', 'wallet-confirmed@example.test', now());

select is((select count(*) from public.wallets where user_id = '00000000-0000-4000-8000-000000000021'), 0::bigint, 'Unverified account has no grant');
select is((select available from public.wallets where user_id = '00000000-0000-4000-8000-000000000022'), 100, 'Confirmed signup receives 100 coins');

update auth.users set email_confirmed_at = now() where id = '00000000-0000-4000-8000-000000000021';
update auth.users set email_confirmed_at = now() + interval '1 second' where id = '00000000-0000-4000-8000-000000000021';
select private.grant_welcome_coins('00000000-0000-4000-8000-000000000021');

select is((select available from public.wallets where user_id = '00000000-0000-4000-8000-000000000021'), 100, 'Confirmation and retries award 100 coins total');
select is((select count(*) from public.wallet_transactions where member_id = '00000000-0000-4000-8000-000000000021'), 1::bigint, 'Welcome grant is recorded once per member');
select is(
  (select count(*) from public.wallet_postings p join public.wallet_transactions t on t.id = p.transaction_id
   where t.member_id = '00000000-0000-4000-8000-000000000021'),
  2::bigint, 'Welcome grant has two postings'
);
select is(
  (select sum(p.amount) from public.wallet_postings p join public.wallet_transactions t on t.id = p.transaction_id
   where t.member_id = '00000000-0000-4000-8000-000000000021'),
  0::bigint, 'Welcome grant postings balance to zero'
);
select is((select count(*) from private.wallet_reconciliation), 0::bigint, 'Reconciliation agrees with ledger');
update public.wallets set available = 99 where user_id = '00000000-0000-4000-8000-000000000021';
select is(
  (select ledger_balance from private.wallet_reconciliation where user_id = '00000000-0000-4000-8000-000000000021'),
  100::bigint, 'Reconciliation detects a deliberate mismatch'
);

set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000021';
select is((select count(*) from public.wallets), 1::bigint, 'Member can only read their wallet');
select is((select count(*) from public.wallet_transactions), 1::bigint, 'Member can only read their history');
select is((select amount from public.wallet_postings), 100, 'Member only sees their side of the posting');
select throws_ok('update public.wallets set available = 500', '42501', null, 'Member cannot edit wallet balance');
select throws_ok('delete from public.wallet_postings', '42501', null, 'Member cannot delete ledger entries');

reset role;
update public.users set state = 'suspended' where id = '00000000-0000-4000-8000-000000000021';
set local role authenticated;
select is((select count(*) from public.wallets), 0::bigint, 'Suspended account cannot read the wallet');

reset role;
set local role anon;
select throws_ok('select available from public.wallets', '42501', null, 'Guest cannot access wallets');

select * from finish();
rollback;
