begin;
set local search_path = public, extensions;
select plan(13);

insert into auth.users (id, email, email_confirmed_at) values
('00000000-0000-4000-8000-000000000061', 'draft-owner@example.test', now()),
('00000000-0000-4000-8000-000000000062', 'report-reviewer@example.test', now()),
('00000000-0000-4000-8000-000000000063', 'report-coordinator@example.test', now()),
('00000000-0000-4000-8000-000000000064', 'other-moderator@example.test', now());

insert into public.staff_roles values
('00000000-0000-4000-8000-000000000062', 'moderator'),
('00000000-0000-4000-8000-000000000063', 'admin'),
('00000000-0000-4000-8000-000000000064', 'moderator');

set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000061';
insert into public.campaigns (platform, canonical_url, title, niche, language, state)
values ('youtube', 'https://www.youtube.com/watch?v=abcdefghijk', 'Draft test', 'arts', 'hi', 'draft');

select is((select state from public.campaigns where title = 'Draft test'), 'draft', 'The owner can save a draft');
select throws_ok(
  $$update public.campaigns set state = 'paused' where title = 'Draft test'$$,
  '23514', null, 'An unpublished draft cannot be paused'
);
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000062';
select is((select count(*) from public.campaigns where title = 'Draft test'), 0::bigint, 'Drafts are private');

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000061';
update public.campaigns set state = 'active' where title = 'Draft test';
select throws_ok(
  $$update public.campaigns set state = 'draft' where title = 'Draft test'$$,
  '23514', null, 'Published posts cannot revert to draft'
);
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000064';
insert into public.reports(campaign_id, reason) select id, 'spam' from public.campaigns where title = 'Draft test';

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000062';
select is((select count(*) from public.reports), 0::bigint, 'Moderator cannot see unassigned reports');
select throws_ok('select * from public.list_report_moderators()', '42501', null, 'Moderator cannot access the admin assignee list');

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000063';
select is((select count(*) from public.list_report_moderators()), 2::bigint, 'Admin sees active moderators');
select public.assign_listing_report((select id from public.reports),
  '00000000-0000-4000-8000-000000000062');
select public.assign_listing_report((select id from public.reports),
  '00000000-0000-4000-8000-000000000062');

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000064';
select throws_ok(
  $$select public.resolve_listing_report((select id from public.reports), 'dismissed', 'Out of scope')$$,
  '42501', null, 'Even the reporter cannot act as an unassigned moderator'
);
select throws_ok(
  $$select public.assign_listing_report((select id from public.reports),'00000000-0000-4000-8000-000000000064')$$,
  '42501', null, 'Moderators cannot assign the case to themselves'
);

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000062';
select is((select count(*) from public.reports), 1::bigint, 'Assigned moderator sees the report');
select lives_ok(
  $$select public.resolve_listing_report((select id from public.reports), 'removed', 'Confirmed spam')$$,
  'Assigned moderator can remove the reported listing'
);

reset role;
select is((select count(*) from private.report_assignments), 1::bigint, 'Identical assignment retries do not duplicate the audit record');
select is((select state from public.campaigns where title = 'Draft test'), 'removed', 'Moderator decision removed the listing');

select * from finish();
rollback;
