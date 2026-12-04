create function private.member_is_active(member_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.users u
    join auth.users a on a.id = u.id
    where u.id = member_id and u.state = 'active' and a.email_confirmed_at is not null
  )
$$;

revoke all on function private.member_is_active(uuid) from public, anon, authenticated;
grant execute on function private.member_is_active(uuid) to authenticated;

create table public.creator_profiles (
  user_id uuid primary key default auth.uid() references public.users(id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) between 1 and 80),
  niche text not null check (niche in ('arts', 'education', 'lifestyle', 'technology', 'other')),
  language text not null check (language in ('en', 'hi', 'bn', 'mr', 'ta', 'te', 'other')),
  is_public boolean not null default false
);

create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.users(id) on delete cascade,
  platform text not null,
  canonical_url text not null,
  title text not null check (char_length(trim(title)) between 1 and 120),
  niche text not null check (niche in ('arts', 'education', 'lifestyle', 'technology', 'other')),
  language text not null check (language in ('en', 'hi', 'bn', 'mr', 'ta', 'te', 'other')),
  state text not null default 'active' check (state in ('active', 'paused', 'removed')),
  created_at timestamptz not null default now(),
  unique (owner_id, canonical_url),
  check (
    (platform = 'instagram' and canonical_url ~ '^https://www[.]instagram[.]com/(p|reel)/[A-Za-z0-9_-]+/$')
    or (platform = 'facebook' and canonical_url ~ '^https://www[.]facebook[.]com/([A-Za-z0-9._-]+/posts/[A-Za-z0-9]+|reel/[0-9]+)$')
    or (platform = 'youtube' and canonical_url ~ '^https://www[.]youtube[.]com/watch[?]v=[A-Za-z0-9_-]{11}$')
  ),
  check (char_length(canonical_url) <= 300)
);

create index campaigns_discovery_idx on public.campaigns (created_at desc, id desc) where state = 'active';

alter table public.creator_profiles enable row level security;
alter table public.campaigns enable row level security;

revoke all on public.creator_profiles, public.campaigns from public, anon, authenticated;
grant select on public.creator_profiles, public.campaigns to authenticated;
grant insert (user_id, display_name, niche, language, is_public),
      update (display_name, niche, language, is_public) on public.creator_profiles to authenticated;
grant insert (platform, canonical_url, title, niche, language),
      update (state) on public.campaigns to authenticated;

create policy profile_read on public.creator_profiles for select to authenticated
using (
  (select private.member_is_active(auth.uid()))
  and (user_id = (select auth.uid()) or (is_public and private.member_is_active(user_id)))
);

create policy profile_insert on public.creator_profiles for insert to authenticated
with check ((select private.member_is_active(auth.uid())) and user_id = (select auth.uid()));

create policy profile_update on public.creator_profiles for update to authenticated
using ((select private.member_is_active(auth.uid())) and user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy listing_read on public.campaigns for select to authenticated
using (
  (select private.member_is_active(auth.uid()))
  and (owner_id = (select auth.uid()) or (state = 'active' and private.member_is_active(owner_id)))
);

create policy listing_insert on public.campaigns for insert to authenticated
with check ((select private.member_is_active(auth.uid())) and owner_id = (select auth.uid()) and state = 'active');

create policy listing_update on public.campaigns for update to authenticated
using ((select private.member_is_active(auth.uid())) and owner_id = (select auth.uid()) and state <> 'removed')
with check (owner_id = (select auth.uid()));
