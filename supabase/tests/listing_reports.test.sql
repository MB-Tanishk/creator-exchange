begin;
set local search_path = public, extensions;
select plan(12);

insert into auth.users (id, email, email_confirmed_at) values
  ('00000000-0000-4000-8000-000000000031', 'report-owner@example.test', now()),
  ('00000000-0000-4000-8000-000000000032', 'report-member@example.test', now()),
  ('00000000-0000-4000-8000-000000000033', 'report-admin@example.test', now());

insert into public.staff_roles (user_id, role) values
  ('00000000-0000-4000-8000-000000000033', 'admin');

insert into public.campaigns (id, owner_id, platform, canonical_url, title, niche, language) values
  ('00000000-0000-4000-8000-000000000040', '00000000-0000-4000-8000-000000000031',
   'youtube', 'https://www.youtube.com/watch?v=abcdefghijk', 'Report target', 'arts', 'hi');

set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000031';
select throws_ok(
  $$insert into public.reports (campaign_id, reason) values ('00000000-0000-4000-8000-000000000040', 'spam')$$,
  '42501', null, 'Owner cannot report their own listing'
);

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000032';
select lives_ok(
  $$insert into public.reports (campaign_id, reason) values ('00000000-0000-4000-8000-000000000040', 'spam')$$,
  'A verified member can report another member listing'
);
select throws_ok(
  $$insert into public.reports (campaign_id, reason) values ('00000000-0000-4000-8000-000000000040', 'abuse')$$,
  '23505', null, 'A member cannot repeat the same listing report'
);
select throws_ok(
  $$select public.resolve_listing_report((select id from public.reports), 'removed', 'test')$$,
  '42501', null, 'Members cannot decide reports'
);
select throws_ok('update public.reports set status = ''removed''', '42501', null, 'Members cannot edit reports directly');

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000031';
select is((select count(*) from public.reports), 0::bigint, 'Listing owner cannot inspect the reporter record');

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000033';
select is((select count(*) from public.reports where status = 'open'), 1::bigint, 'Admin can see the report queue');
select throws_ok(
  $$select public.resolve_listing_report((select id from public.reports), 'removed', '  ')$$,
  '22023', null, 'Admin decision requires a reason'
);
select lives_ok(
  $$select public.resolve_listing_report((select id from public.reports), 'removed', 'Confirmed spam')$$,
  'Admin can resolve the report with a removal'
);
select is((select outcome from public.moderation_logs), 'removed', 'The moderation outcome is audited');
select throws_ok(
  $$select public.resolve_listing_report((select id from public.reports), 'dismissed', 'repeat')$$,
  'P0002', null, 'A resolved report cannot be decided again'
);
reset role;
select is((select state from public.campaigns where id = '00000000-0000-4000-8000-000000000040'), 'removed', 'Moderation removes the listing');

select * from finish();
rollback;
