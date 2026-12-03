-- Phase 02-A: private, fail-closed tenant foundation.
-- No production credentials, Data API exposure, or app-side writes.
create schema erp_core;
create schema erp_private;
revoke all on schema erp_core, erp_private from public, anon, authenticated, service_role;
grant usage on schema erp_core, erp_private to authenticated;

create table erp_core.tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) > 0),
  status text not null default 'suspended' check (status in ('active', 'suspended')),
  created_at timestamptz not null default now()
);

create table erp_core.user_profiles (
  id uuid primary key references auth.users(id) on delete restrict,
  display_name text not null check (length(btrim(display_name)) > 0),
  created_at timestamptz not null default now()
);

create table erp_core.memberships (
  tenant_id uuid not null references erp_core.tenants(id) on delete restrict,
  id uuid not null default gen_random_uuid(),
  user_id uuid not null references erp_core.user_profiles(id) on delete restrict,
  status text not null default 'suspended' check (status in ('active', 'suspended')),
  created_at timestamptz not null default now(),
  primary key (tenant_id, id),
  unique (tenant_id, user_id)
);
create index memberships_user_idx on erp_core.memberships(user_id);

create table erp_core.legal_entities (
  tenant_id uuid not null references erp_core.tenants(id) on delete restrict,
  id uuid not null default gen_random_uuid(),
  name text not null check (length(btrim(name)) > 0),
  created_at timestamptz not null default now(),
  primary key (tenant_id, id)
);
create table erp_core.locations (
  tenant_id uuid not null references erp_core.tenants(id) on delete restrict,
  id uuid not null default gen_random_uuid(),
  legal_entity_id uuid,
  name text not null check (length(btrim(name)) > 0),
  created_at timestamptz not null default now(),
  primary key (tenant_id, id),
  foreign key (tenant_id, legal_entity_id) references erp_core.legal_entities(tenant_id, id) on delete restrict
);
create index locations_legal_entity_idx on erp_core.locations(tenant_id, legal_entity_id);

create table erp_core.org_units (
  tenant_id uuid not null references erp_core.tenants(id) on delete restrict,
  id uuid not null default gen_random_uuid(),
  parent_id uuid,
  name text not null check (length(btrim(name)) > 0),
  kind text not null check (kind in ('business_unit', 'department', 'team', 'other')),
  created_at timestamptz not null default now(),
  primary key (tenant_id, id),
  check (parent_id is distinct from id),
  foreign key (tenant_id, parent_id) references erp_core.org_units(tenant_id, id) on delete restrict
);
create index org_units_parent_idx on erp_core.org_units(tenant_id, parent_id);

-- Initial topology is insert-only: a future approved management service will
-- implement safe concurrent reparenting. Reject identity/parent changes now.
create function erp_private.guard_org_placement()
returns trigger language plpgsql security invoker set search_path = ''
as $$
begin
  if (new.tenant_id, new.id, new.parent_id) is distinct from (old.tenant_id, old.id, old.parent_id) then
    raise exception 'organization placement changes require the future management service' using errcode = '23514';
  end if;
  return new;
end;
$$;
create trigger org_placement_immutable before update on erp_core.org_units
for each row execute function erp_private.guard_org_placement();

-- The AFTER trigger checks the completed statement (including multi-row inserts).
create function erp_private.guard_org_cycle()
returns trigger language plpgsql security invoker set search_path = ''
as $$
begin
  if exists (
    with recursive ancestors(id, parent_id) as (
      select u.id, u.parent_id from erp_core.org_units u
      where u.tenant_id = new.tenant_id and u.id = new.parent_id
      union
      select u.id, u.parent_id from erp_core.org_units u
      join ancestors a on u.id = a.parent_id
      where u.tenant_id = new.tenant_id
    )
    select 1 from ancestors where id = new.id
  ) then
    raise exception 'organization hierarchy cannot contain cycles' using errcode = '23514';
  end if;
  return new;
end;
$$;
create trigger org_no_cycle after insert on erp_core.org_units
for each row execute function erp_private.guard_org_cycle();

create table erp_core.membership_legal_entities (
  tenant_id uuid not null,
  membership_id uuid not null,
  legal_entity_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (tenant_id, membership_id, legal_entity_id),
  foreign key (tenant_id, membership_id) references erp_core.memberships(tenant_id, id) on delete restrict,
  foreign key (tenant_id, legal_entity_id) references erp_core.legal_entities(tenant_id, id) on delete restrict
);
create index membership_legal_entities_target_idx on erp_core.membership_legal_entities(tenant_id, legal_entity_id);

create table erp_core.membership_locations (
  tenant_id uuid not null,
  membership_id uuid not null,
  location_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (tenant_id, membership_id, location_id),
  foreign key (tenant_id, membership_id) references erp_core.memberships(tenant_id, id) on delete restrict,
  foreign key (tenant_id, location_id) references erp_core.locations(tenant_id, id) on delete restrict
);
create index membership_locations_target_idx on erp_core.membership_locations(tenant_id, location_id);

create table erp_core.membership_org_units (
  tenant_id uuid not null,
  membership_id uuid not null,
  org_unit_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (tenant_id, membership_id, org_unit_id),
  foreign key (tenant_id, membership_id) references erp_core.memberships(tenant_id, id) on delete restrict,
  foreign key (tenant_id, org_unit_id) references erp_core.org_units(tenant_id, id) on delete restrict
);
create index membership_org_units_target_idx on erp_core.membership_org_units(tenant_id, org_unit_id);

alter table erp_core.tenants enable row level security;
alter table erp_core.tenants force row level security;
alter table erp_core.user_profiles enable row level security;
alter table erp_core.user_profiles force row level security;
alter table erp_core.memberships enable row level security;
alter table erp_core.memberships force row level security;
alter table erp_core.legal_entities enable row level security;
alter table erp_core.legal_entities force row level security;
alter table erp_core.locations enable row level security;
alter table erp_core.locations force row level security;
alter table erp_core.org_units enable row level security;
alter table erp_core.org_units force row level security;
alter table erp_core.membership_legal_entities enable row level security;
alter table erp_core.membership_legal_entities force row level security;
alter table erp_core.membership_locations enable row level security;
alter table erp_core.membership_locations force row level security;
alter table erp_core.membership_org_units enable row level security;
alter table erp_core.membership_org_units force row level security;

-- The helper avoids recursive membership/tenant RLS. It returns only whether
-- the current verified principal has an active membership in an active tenant.
-- Created by the trusted migration owner; never expose erp_private through API.
create function erp_private.has_active_membership(target_tenant uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select coalesce(((select auth.jwt())->>'is_anonymous') = 'false', false)
    and (select auth.uid()) is not null
    and exists (
      select 1 from erp_core.memberships m
      join erp_core.tenants t on t.id = m.tenant_id
      where m.tenant_id = target_tenant
        and m.user_id = (select auth.uid())
        and m.status = 'active'
        and t.status = 'active'
    );
$$;

revoke all on all tables in schema erp_core from public, anon, authenticated, service_role;
revoke all on all functions in schema erp_private from public, anon, authenticated, service_role;
grant execute on function erp_private.has_active_membership(uuid) to authenticated;
-- Only identity discovery is allowed before the permission engine.
grant select on erp_core.tenants, erp_core.user_profiles, erp_core.memberships to authenticated;
create policy tenants_read_own_active on erp_core.tenants for select to authenticated
using (erp_private.has_active_membership(id));
create policy profiles_read_self on erp_core.user_profiles for select to authenticated
using ((select auth.uid()) = id and ((select auth.jwt())->>'is_anonymous') = 'false');
create policy memberships_read_self_active on erp_core.memberships for select to authenticated
using (user_id = (select auth.uid()) and status = 'active' and erp_private.has_active_membership(tenant_id));
-- Remaining six tables intentionally have no policies or client grants.
-- No client INSERT/UPDATE/DELETE policies exist on any core table.
