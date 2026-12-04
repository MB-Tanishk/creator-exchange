create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null default auth.uid() references public.users(id),
  campaign_id uuid not null references public.campaigns(id),
  reason text not null check (reason in ('spam', 'unavailable', 'abuse', 'other')),
  details text not null default '' check (char_length(details) <= 500),
  status text not null default 'open' check (status in ('open', 'dismissed', 'removed')),
  created_at timestamptz not null default now(),
  unique (reporter_id, campaign_id)
);

create index reports_queue_idx on public.reports (status, created_at, id);

create table public.moderation_logs (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null unique references public.reports(id),
  campaign_id uuid not null references public.campaigns(id),
  actor_id uuid not null references public.users(id),
  outcome text not null check (outcome in ('dismissed', 'removed')),
  reason text not null check (char_length(trim(reason)) between 1 and 500),
  created_at timestamptz not null default now()
);

alter table public.reports enable row level security;
alter table public.moderation_logs enable row level security;
revoke all on public.reports, public.moderation_logs from public, anon, authenticated, service_role;
grant select on public.reports, public.moderation_logs to authenticated;
grant insert (campaign_id, reason, details) on public.reports to authenticated;

create function private.is_moderation_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.member_is_active(auth.uid())
  and exists (
    select 1 from public.staff_roles where user_id = auth.uid()
      and role in ('admin', 'super_admin')
  )
$$;

revoke all on function private.is_moderation_admin() from public, anon, authenticated;
grant execute on function private.is_moderation_admin() to authenticated;

create policy report_insert on public.reports for insert to authenticated
with check (
  reporter_id = (select auth.uid())
  and exists (
    select 1 from public.campaigns c where c.id = campaign_id and c.state = 'active'
    and c.owner_id <> (select auth.uid())
  )
);

create policy report_read on public.reports for select to authenticated
using ((select private.is_moderation_admin()) or
  (reporter_id = (select auth.uid()) and (select private.member_is_active(auth.uid()))));

create policy moderation_audit_read on public.moderation_logs for select to authenticated
using ((select private.is_moderation_admin()));

create function public.resolve_listing_report(report uuid, decision text, note text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target uuid;
begin
  if not private.is_moderation_admin() then
    raise insufficient_privilege using message = 'An active admin account is required';
  end if;
  if decision is null or decision not in ('dismissed', 'removed') or
     note is null or char_length(trim(note)) not between 1 and 500 then
    raise invalid_parameter_value using message = 'Decision and reason are required';
  end if;

  select campaign_id into target from public.reports
  where id = report and status = 'open' for update;
  if not found then
    raise sqlstate 'P0002' using message = 'Report is unavailable or already resolved';
  end if;

  if decision = 'removed' then
    update public.campaigns set state = 'removed' where id = target;
  end if;

  update public.reports set status = decision where id = report;
  insert into public.moderation_logs (report_id, campaign_id, actor_id, outcome, reason)
  values (report, target, auth.uid(), decision, trim(note));
end;
$$;

revoke all on function public.resolve_listing_report(uuid, text, text) from public, anon, authenticated, service_role;
grant execute on function public.resolve_listing_report(uuid, text, text) to authenticated;
