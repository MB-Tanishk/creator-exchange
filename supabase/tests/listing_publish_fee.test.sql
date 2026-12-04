begin;
set local search_path = public, extensions;
select plan(16);

insert into auth.users(id, email, email_confirmed_at) values
  ('00000000-0000-4000-8000-000000000081', 'publish-owner@example.test', now()),
  ('00000000-0000-4000-8000-000000000082', 'publish-reader@example.test', now());

-- Reproduce an active listing created before the fee migration.
alter table public.campaigns disable trigger charge_listing_publish_fee;
insert into public.campaigns(owner_id, platform, canonical_url, title, niche, language)
values ('00000000-0000-4000-8000-000000000081', 'youtube', 'https://www.youtube.com/watch?v=publish0000', 'Legacy active', 'arts', 'hi');
alter table public.campaigns enable trigger charge_listing_publish_fee;

set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000081';
update public.campaigns set state = 'paused' where title = 'Legacy active';
update public.campaigns set state = 'active' where title = 'Legacy active';
select is((select available from public.wallets), 100, 'Resuming a pre-fee listing leaves balance unchanged');

insert into public.campaigns(platform, canonical_url, title, niche, language, state)
values ('youtube', 'https://www.youtube.com/watch?v=publish0001', 'Fee draft', 'arts', 'hi', 'draft');
select is((select available from public.wallets), 100, 'Draft creation is free');
update public.campaigns set state = 'active' where title = 'Fee draft';
select is((select available from public.wallets), 75, 'First draft publication charges 25 coins');
update public.campaigns set state = 'active' where title = 'Fee draft';
update public.campaigns set state = 'paused' where title = 'Fee draft';
update public.campaigns set state = 'active' where title = 'Fee draft';
select is((select available from public.wallets), 75, 'Repeated publish and resume do not charge again');

insert into public.campaigns(platform, canonical_url, title, niche, language)
values ('youtube', 'https://www.youtube.com/watch?v=publish0002', 'Immediate fee', 'arts', 'hi');
select is((select available from public.wallets), 50, 'A directly published listing also charges 25 coins');
select throws_ok(
  $$insert into public.campaigns(platform, canonical_url, title, niche, language)
    values ('youtube', 'https://www.youtube.com/watch?v=publish0002', 'Duplicate fee', 'arts', 'hi')$$,
  '23505', null, 'Duplicate submission cannot create a second listing'
);
select is((select available from public.wallets), 50, 'Duplicate submission leaves the wallet unchanged');
select is((select count(*) from public.wallet_transactions where kind = 'campaign_publish_fee'), 2::bigint, 'One fee transaction per published listing');

insert into public.campaigns(platform, canonical_url, title, niche, language)
values
('youtube', 'https://www.youtube.com/watch?v=publish0003', 'Publish third', 'arts', 'hi'),
('youtube', 'https://www.youtube.com/watch?v=publish0004', 'Publish fourth', 'arts', 'hi');
select is((select available from public.wallets), 0, 'A listing can use the last 25 coins exactly');

insert into public.campaigns(platform, canonical_url, title, niche, language, state)
values ('youtube', 'https://www.youtube.com/watch?v=publish0005', 'Insufficient draft', 'arts', 'hi', 'draft');
select throws_ok(
  $$update public.campaigns set state = 'active' where title = 'Insufficient draft'$$,
  'PT409', 'Publishing requires 25 available coins', 'Insufficient balance blocks draft publication'
);
select is((select state from public.campaigns where title = 'Insufficient draft'), 'draft', 'Failed publication leaves the draft intact');
select throws_ok(
  $$insert into public.campaigns(platform, canonical_url, title, niche, language)
    values ('youtube', 'https://www.youtube.com/watch?v=publish0006', 'Insufficient immediate', 'arts', 'hi')$$,
  'PT409', null, 'Insufficient balance blocks direct publication'
);
select is((select count(*) from public.campaigns where title = 'Insufficient immediate'), 0::bigint, 'Failed direct publication leaves no listing');

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000082';
select is((select count(*) from public.wallet_transactions where kind = 'campaign_publish_fee'), 0::bigint, 'Fee history is private to the listing owner');
reset role;
select is(
  (select count(*) from (
    select t.id from public.wallet_transactions t
    join public.wallet_postings p on p.transaction_id = t.id
    where t.kind = 'campaign_publish_fee'
      and t.member_id = '00000000-0000-4000-8000-000000000081'
    group by t.id having count(*) = 2 and sum(p.amount) = 0
  ) as balanced), 4::bigint, 'Every fee has balanced member and system postings'
);
select is((select count(*) from private.wallet_reconciliation where user_id = '00000000-0000-4000-8000-000000000081'),
  0::bigint, 'Published listing fees reconcile with the ledger');

select * from finish();
rollback;
