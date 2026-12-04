begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(9);

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-000000000001', 'one@example.test'),
  ('00000000-0000-4000-8000-000000000002', 'two@example.test');
insert into public.staff_roles values
  ('00000000-0000-4000-8000-000000000001', 'moderator'),
  ('00000000-0000-4000-8000-000000000002', 'admin');

select is((select count(*) from public.users where id in (
  '00000000-0000-4000-8000-000000000001',
  '00000000-0000-4000-8000-000000000002'
)), 2::bigint, 'Auth provisions one member record per identity');

set local role anon;
select throws_ok('select * from public.users', '42501', 'permission denied for table users', 'Guests cannot read accounts');
reset role;

set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000001';
select is((select count(*) from public.users), 1::bigint, 'Members can only read their account');
select is((select id::text from public.users), '00000000-0000-4000-8000-000000000001', 'Account belongs to the signed-in member');
select is((select role::text from public.staff_roles), 'moderator', 'Staff can only read their own roles');
select throws_ok('update public.users set state = ''active''', '42501', 'permission denied for table users', 'Members cannot change account state');
select throws_ok('insert into public.staff_roles values (auth.uid(), ''admin'')', '42501', 'permission denied for table staff_roles', 'Members cannot grant roles');
reset role;

update public.users set state = 'suspended' where id = '00000000-0000-4000-8000-000000000001';
set local role authenticated;
select is((select state::text from public.users), 'suspended', 'Server can see the suspension');
select is((select count(*) from public.staff_roles), 0::bigint, 'Suspended accounts have no effective staff roles');

select * from finish();
rollback;
