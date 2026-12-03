# Tenant & Data Foundation V0.1 — Phase 02-A
Approved scope: ADR-005/006/010, tenant structure and local security tests only. No hosted project, API, user authentication flow, permission engine, business modules or deployment.

## Relationships
- erp_core.tenants: UUID identity, name and active/suspended status (default suspended).
- erp_core.user_profiles: global identity references auth.users; self-only display name, no stored password or duplicate email.
- memberships: tenant + membership UUID primary key, unique tenant + user; active/suspended default suspended. A user may belong to multiple tenants.
- legal_entities, locations, org_units: tenant-scoped composite primary keys. Location optionally references a same-tenant legal entity (shared sites allowed). Org units allow multiple roots and optional parent of any kind in the same tenant; reject cycles and initially prohibit reparenting/identity changes. Future concurrent hierarchy management requires approval and tests.
- Three membership assignment tables independently link a membership to a legal entity, location or org unit using tenant-aware foreign keys. Assignments are facts, never authorization grants. Optional assignment relationships do not infer access. Restrictive deletes protect references until retention/offboarding rules are implemented.

## Access boundary
Both erp_core and erp_private are not exposed by local Data API (disabled). Explicit privileges, RLS and FORCE RLS on all nine core tables. Only authenticated SQL role can read own global profile, own active memberships in active tenants, and corresponding minimal tenant identities. All other tables and all writes denied. Global self profile is independent of tenant membership. Anonymous Auth sessions and missing/invalid anonymous flag denied; use trusted auth.uid() and auth.jwt() identity only, never user_metadata. No role assignment or tenant-wide employee directory. No grants to service_role in these schemas. Database owner/superusers and BYPASSRLS roles are privileged trust boundaries, not application authorization.
Private SECURITY DEFINER helper checks current user and active tenant/membership directly to avoid recursive policies; fully qualified names and empty search_path; only authenticated EXECUTE, no arbitrary SQL, no customer-provided role/tenant override; never expose helper schema via API. Trigger functions are SECURITY INVOKER and have no direct client EXECUTE. Future authorization and server APIs must separately verify tenant/action/field/MFA; no app connects to these tables yet.

## Verification
Disposable local Supabase DB in GitHub Actions; PostgreSQL 17, pinned CLI 2.122.1 candidate pending real compatibility verification. pgTAP synthetic fixtures, rollback at end. Reset and run tests twice; advisor output reviewed. No linked/remote operations, access token, cloud project or production credentials. Actual status in PR/CI; do not claim hosted API/Auth/MFA or production security verified. Local developer machine requires Docker and CLI; use a dedicated checkout, do not run reset against an existing personal database.
## Deferred
02-B authentication and sessions, 02-C trusted server tenant context and request paths, 02-D RBAC+ABAC, 02-E field security, 02-F MFA/audit/offboarding, 02-G full security QA. Physical database hosting/region, retention, restore goals, production privileges and API exposure remain unapproved. Git integration gates remain in force.

First CI generated the initial migration filename via the pinned CLI; the initial start failed because disabling local Auth omitted auth.jwt(). Local Auth schema initialization is enabled for SQL verification only, with signup/anonymous sign-in and Data API disabled. No hosted connection or app authentication flow. Migration is now committed at its CLI-generated path; CI must apply it without generating or changing files.

Second CI passed 53 pgTAP assertions on two independent resets and the existing web regression suite. Advisor reported a profile RLS initialization-plan performance warning; normalize the scalar auth.jwt() subquery without changing the identity predicate and reverify. Initial migration is unmerged and has never been applied to a hosted project.
