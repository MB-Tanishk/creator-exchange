alter table public.campaigns drop constraint campaigns_state_check,
  add constraint campaigns_state_check check (state in ('draft', 'active', 'paused', 'removed'));
grant insert (state) on public.campaigns to authenticated;
alter policy listing_insert on public.campaigns
with check ((select private.member_is_active(auth.uid())) and owner_id = (select auth.uid()) and state in ('draft','active'));

create function private.check_listing_transition() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if old.state = new.state or (old.state, new.state) in (
    ('draft','active'), ('draft','removed'), ('active','paused'),
    ('active','removed'), ('paused','active'), ('paused','removed')
  ) then return new; end if;
  raise check_violation using message = 'Invalid listing transition';
end;
$$;
create trigger check_listing_transition before update of state on public.campaigns
for each row execute function private.check_listing_transition();

alter table public.reports add column assigned_to uuid references public.users(id);
create index reports_assigned_queue_idx on public.reports (assigned_to, status, created_at);

create table private.report_assignments (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id),
  assigned_to uuid not null references public.users(id),
  actor_id uuid not null references public.users(id),
  created_at timestamptz not null default now()
);

create function private.is_active_moderator(member uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select private.member_is_active(member) and exists (
    select 1 from public.staff_roles where user_id = member and role = 'moderator'
  )
$$;
revoke all on function private.is_active_moderator(uuid) from public, anon, authenticated;
grant execute on function private.is_active_moderator(uuid) to authenticated;

alter policy report_read on public.reports using (
  (select private.is_moderation_admin())
  or (reporter_id = (select auth.uid()) and (select private.member_is_active(auth.uid())))
  or (assigned_to = (select auth.uid()) and (select private.is_active_moderator(auth.uid())))
);

create function public.list_report_moderators()
returns table (id uuid, display_name text)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not private.is_moderation_admin() then
    raise insufficient_privilege using message = 'An active admin account is required';
  end if;
  return query select s.user_id, coalesce(p.display_name, s.user_id::text)
  from public.staff_roles s left join public.creator_profiles p on p.user_id = s.user_id
  where s.role = 'moderator' and private.is_active_moderator(s.user_id)
  order by 2, 1;
end;
$$;

create function public.assign_listing_report(report uuid, assignee uuid)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  previous_assignee uuid;
begin
  if not private.is_moderation_admin() then
    raise insufficient_privilege using message = 'An active admin account is required';
  end if;
  if assignee is null or not private.is_active_moderator(assignee) then
    raise invalid_parameter_value using message = 'Assignee must be an active moderator';
  end if;
  select assigned_to into previous_assignee from public.reports
  where id = report and status = 'open' for update;
  if not found then
    raise sqlstate 'P0002' using message = 'Report is unavailable or already resolved';
  end if;
  if previous_assignee is distinct from assignee then
    update public.reports set assigned_to = assignee where id = report;
    insert into private.report_assignments(report_id, assigned_to, actor_id)
      values (report, assignee, auth.uid());
  end if;
end;
$$;

revoke all on function public.list_report_moderators(), public.assign_listing_report(uuid, uuid)
from public, anon, authenticated, service_role;
grant execute on function public.list_report_moderators(), public.assign_listing_report(uuid, uuid) to authenticated;

create or replace function public.resolve_listing_report(report uuid, decision text, note text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target uuid;
  assignee uuid;
  admin boolean := private.is_moderation_admin();
begin
  if not admin and not private.is_active_moderator(auth.uid()) then
    raise insufficient_privilege using message = 'An active staff account is required';
  end if;
  if decision is null or decision not in ('dismissed', 'removed') or
     note is null or char_length(trim(note)) not between 1 and 500 then
    raise invalid_parameter_value using message = 'Decision and reason are required';
  end if;
  select campaign_id, assigned_to into target, assignee from public.reports
  where id = report and status = 'open' for update;
  if not found then
    raise sqlstate 'P0002' using message = 'Report is unavailable or already resolved';
  end if;
  if not admin and assignee is distinct from auth.uid() then
    raise insufficient_privilege using message = 'Report is outside the assigned queue';
  end if;

  if decision = 'removed' then
    update public.campaigns set state = 'removed' where id = target;
  end if;
  update public.reports set status = decision where id = report;
  insert into public.moderation_logs(report_id, campaign_id, actor_id, outcome, reason)
  values (report, target, auth.uid(), decision, trim(note));
end;
$$;
