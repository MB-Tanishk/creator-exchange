create type public.account_state as enum ('active', 'suspended');
create type public.staff_role as enum ('moderator', 'admin', 'super_admin');

create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  state public.account_state not null default 'active',
  created_at timestamptz not null default now()
);

create table public.staff_roles (
  user_id uuid not null references public.users (id) on delete cascade,
  role public.staff_role not null,
  primary key (user_id, role)
);

alter table public.users enable row level security;
alter table public.staff_roles enable row level security;

revoke all on public.users, public.staff_roles from public, anon, authenticated;
grant select on public.users, public.staff_roles to authenticated;

create policy own_account on public.users
  for select to authenticated using ((select auth.uid()) = id);

create policy own_active_staff_roles on public.staff_roles
  for select to authenticated using (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.users
      where users.id = staff_roles.user_id and users.state = 'active'
    )
  );

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create function private.create_member_account()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function private.create_member_account() from public, anon, authenticated;

create trigger create_member_account
after insert on auth.users
for each row execute function private.create_member_account();

insert into public.users (id)
select id from auth.users
on conflict (id) do nothing;
