begin;
set local search_path = public, extensions;
select plan(10);

insert into auth.users (id, email, email_confirmed_at) values
('00000000-0000-4000-8000-000000000051', 'transfer-owner@example.test', now()),
('00000000-0000-4000-8000-000000000052', 'transfer-member@example.test', now());
create temporary table transferred(id uuid);
insert into transferred select private.post_eligible_action_transfer(
  '00000000-0000-4000-8000-000000000053',
  '00000000-0000-4000-8000-000000000051',
  '00000000-0000-4000-8000-000000000052', 'eligible_like'
);

select is(private.post_eligible_action_transfer(
  '00000000-0000-4000-8000-000000000053',
  '00000000-0000-4000-8000-000000000051',
  '00000000-0000-4000-8000-000000000052', 'eligible_like'
), (select id from transferred), 'A retry returns the original transfer ID');
select is((select available from public.wallets where user_id = '00000000-0000-4000-8000-000000000051'), 98, 'Owner paid exactly two coins');
select is((select available from public.wallets where user_id = '00000000-0000-4000-8000-000000000052'), 102, 'Participant received exactly two coins');
select is((select sum(amount) from public.wallet_postings where transaction_id = (select id from transferred)), 0::bigint, 'Transfer postings balance');
select throws_ok(
  $$select private.post_eligible_action_transfer('00000000-0000-4000-8000-000000000053','00000000-0000-4000-8000-000000000051','00000000-0000-4000-8000-000000000052','eligible_share')$$,
  '23505', null, 'The same verified action cannot be reused as a different kind');
select throws_ok(
  $$select private.post_eligible_action_transfer('00000000-0000-4000-8000-000000000054','00000000-0000-4000-8000-000000000051','00000000-0000-4000-8000-000000000051','eligible_like')$$,
  '22023', null, 'Self rewards are rejected');
update public.wallets set available = 1 where user_id = '00000000-0000-4000-8000-000000000051';
select throws_ok(
  $$select private.post_eligible_action_transfer('00000000-0000-4000-8000-000000000054','00000000-0000-4000-8000-000000000051','00000000-0000-4000-8000-000000000052','eligible_like')$$,
  '23514', null, 'Insufficient funds reject the transfer');
select is((select count(*) from public.wallet_transactions where business_key = '00000000-0000-4000-8000-000000000054'), 0::bigint, 'Failed transfer leaves no transaction');
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000051';
select is((select amount from public.wallet_postings where amount < 0), -2, 'Owner can see their debit without seeing the issuance debit');
select is((select count(*) from public.wallet_transactions where kind = 'eligible_like'), 1::bigint, 'Owner sees outgoing transfer metadata');

select * from finish();
rollback;
