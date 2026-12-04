begin;
set local search_path = public, extensions;
select plan(13);

insert into auth.users (id, email, email_confirmed_at) values
  ('00000000-0000-4000-8000-000000000011', 'creator@example.test', now()),
  ('00000000-0000-4000-8000-000000000012', 'reader@example.test', now()),
  ('00000000-0000-4000-8000-000000000013', 'pending@example.test', null);

set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000011';
insert into public.creator_profiles (display_name, niche, language) values ('Creator', 'arts', 'hi');
select lives_ok(
  $$insert into public.campaigns (platform, canonical_url, title, niche, language)
    values ('youtube', 'https://www.youtube.com/watch?v=abcdefghijk', 'Example', 'arts', 'hi')$$,
  'Verified member can publish a supported listing'
);
select throws_ok(
  $$insert into public.campaigns (platform, canonical_url, title, niche, language)
    values ('youtube', 'https://www.youtube.com/watch?v=abcdefghijk', 'Duplicate', 'arts', 'hi')$$,
  '23505', null, 'Duplicate canonical link for the same owner is rejected'
);
select throws_ok(
  $$insert into public.campaigns (platform, canonical_url, title, niche, language)
    values ('youtube', 'https://youtube.com.example.test/watch?v=abcdefghijk', 'Invalid', 'arts', 'hi')$$,
  '23514', null, 'Database rejects a lookalike host'
);

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000012';
select is((select count(*) from public.campaigns where title = 'Example'), 1::bigint, 'Reader can discover active listings');
select is((select count(*) from public.creator_profiles where display_name = 'Creator'), 0::bigint, 'Private profile is hidden');
with changed as (update public.campaigns set state = 'removed' where title = 'Example' returning id)
select is((select count(*) from changed), 0::bigint, 'Reader cannot remove another member listing');
select throws_ok(
  $$insert into public.creator_profiles (user_id, display_name, niche, language)
    values ('00000000-0000-4000-8000-000000000013', 'Forged', 'arts', 'hi')$$,
  '42501', null, 'Reader cannot write another member profile'
);

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000013';
select is((select count(*) from public.campaigns), 0::bigint, 'An unconfirmed account cannot read listings');

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000011';
update public.creator_profiles set is_public = true;
update public.campaigns set state = 'paused' where title = 'Example';
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000012';
select is((select count(*) from public.campaigns where title = 'Example'), 0::bigint, 'Paused listing is hidden');
select is((select count(*) from public.creator_profiles where display_name = 'Creator'), 1::bigint, 'Opted-in profile is visible');

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000011';
update public.campaigns set state = 'removed' where title = 'Example';
with changed as (update public.campaigns set state = 'active' where title = 'Example' returning id)
select is((select count(*) from changed), 0::bigint, 'Removal is terminal');

reset role;
update public.users set state = 'suspended' where id = '00000000-0000-4000-8000-000000000011';
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000011';
select throws_ok(
  $$insert into public.campaigns (platform, canonical_url, title, niche, language)
    values ('instagram', 'https://www.instagram.com/p/example/', 'Suspended', 'arts', 'hi')$$,
  '42501', null, 'Suspended member cannot publish'
);
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000012';
select is((select count(*) from public.creator_profiles where display_name = 'Creator'), 0::bigint, 'Suspended profiles are hidden');

select * from finish();
rollback;
