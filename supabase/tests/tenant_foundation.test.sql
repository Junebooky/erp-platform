begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public, pg_catalog;
select plan(53);

-- Synthetic fixtures only. No login credentials or real customer data.
insert into auth.users(id,email,aud,role) values
('00000000-0000-4000-8000-000000000011','fixture-1@example.invalid','authenticated','authenticated'),
('00000000-0000-4000-8000-000000000012','fixture-2@example.invalid','authenticated','authenticated'),
('00000000-0000-4000-8000-000000000013','fixture-3@example.invalid','authenticated','authenticated'),
('00000000-0000-4000-8000-000000000014','fixture-4@example.invalid','authenticated','authenticated'),
('00000000-0000-4000-8000-000000000015','fixture-5@example.invalid','authenticated','authenticated');
insert into erp_core.user_profiles(id,display_name) values
('00000000-0000-4000-8000-000000000011','Fixture user 1'),
('00000000-0000-4000-8000-000000000012','Fixture user 2'),
('00000000-0000-4000-8000-000000000013','Fixture user 3'),
('00000000-0000-4000-8000-000000000014','Fixture user 4'),
('00000000-0000-4000-8000-000000000015','Fixture user 5');
insert into erp_core.tenants(id,name,status) values
('00000000-0000-4000-8000-000000000001','Fixture transport','active'),('00000000-0000-4000-8000-000000000002','Fixture agency','active'),('00000000-0000-4000-8000-000000000003','Fixture suspended','suspended'),('00000000-0000-4000-8000-000000000004','Fixture unused','active');
insert into erp_core.memberships(tenant_id,id,user_id,status) values
('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000021','00000000-0000-4000-8000-000000000011','active'),('00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000022','00000000-0000-4000-8000-000000000011','active'),('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000023','00000000-0000-4000-8000-000000000012','active'),('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000024','00000000-0000-4000-8000-000000000013','suspended'),('00000000-0000-4000-8000-000000000003','00000000-0000-4000-8000-000000000025','00000000-0000-4000-8000-000000000014','active');
insert into erp_core.legal_entities(tenant_id,id,name) values
('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000031','Fixture A entity'),('00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000032','Fixture B entity');
insert into erp_core.locations(tenant_id,id,legal_entity_id,name) values
('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000041','00000000-0000-4000-8000-000000000031','Fixture A location'),('00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000042','00000000-0000-4000-8000-000000000032','Fixture B location');
insert into erp_core.org_units(tenant_id,id,name,kind) values
('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000051','Fixture A department','department'),('00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000052','Fixture B department','department');
insert into erp_core.org_units(tenant_id,id,parent_id,name,kind) values
('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000053','00000000-0000-4000-8000-000000000051','Fixture A team','team');
insert into erp_core.membership_legal_entities (tenant_id,membership_id,legal_entity_id) values ('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000021','00000000-0000-4000-8000-000000000031');
insert into erp_core.membership_locations (tenant_id,membership_id,location_id) values ('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000021','00000000-0000-4000-8000-000000000041');
insert into erp_core.membership_org_units (tenant_id,membership_id,org_unit_id) values ('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000021','00000000-0000-4000-8000-000000000051');

select ok((select count(*) = 9 and bool_and(relrowsecurity and relforcerowsecurity) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='erp_core' and c.relkind='r'), 'all nine core tables enable and force RLS');
select ok(not has_function_privilege('anon','erp_private.has_active_membership(uuid)','EXECUTE'), 'anon cannot call membership helper');
select ok(not has_schema_privilege('anon','erp_core','USAGE'), 'anon has no core schema access');
select ok(not has_schema_privilege('service_role','erp_core','USAGE'), 'service role not granted core schema');
select ok((select count(*)=3 from pg_policies where schemaname='erp_core' and cmd='SELECT'), 'exactly three identity-only SELECT policies');
select is((select count(*) from erp_core.memberships where user_id='00000000-0000-4000-8000-000000000011'), 2::bigint, 'same account has two distinct tenant memberships');
select is((select count(*) from erp_core.org_units where tenant_id='00000000-0000-4000-8000-000000000001' and parent_id='00000000-0000-4000-8000-000000000051'), 1::bigint, 'same-tenant nested organization valid');
select is((select count(*) from erp_core.membership_legal_entities where tenant_id='00000000-0000-4000-8000-000000000001'), 1::bigint, 'valid legal entity assignment');
select is((select count(*) from erp_core.membership_locations where tenant_id='00000000-0000-4000-8000-000000000001'), 1::bigint, 'valid location assignment');
select is((select count(*) from erp_core.membership_org_units where tenant_id='00000000-0000-4000-8000-000000000001'), 1::bigint, 'valid organization assignment');
select throws_ok($sql$insert into erp_core.memberships (tenant_id,user_id) values ('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000011')$sql$, '23505', null, 'duplicate membership rejected');
select throws_ok($sql$insert into erp_core.memberships (tenant_id,user_id) values ('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000999')$sql$, '23503', null, 'membership requires actual profile');
select throws_ok($sql$insert into erp_core.locations (tenant_id,legal_entity_id,name) values ('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000032','Invalid')$sql$, '23503', null, 'cross-tenant legal entity reference blocked');
select throws_ok($sql$insert into erp_core.org_units (tenant_id,parent_id,name,kind) values ('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000052','Invalid','team')$sql$, '23503', null, 'cross-tenant parent reference blocked');
select throws_ok($sql$insert into erp_core.org_units (tenant_id,id,parent_id,name,kind) values ('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000061','00000000-0000-4000-8000-000000000061','Invalid','team')$sql$, '23514', null, 'self parent blocked');
select throws_ok($sql$insert into erp_core.org_units(tenant_id,id,parent_id,name,kind) values ('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000062','00000000-0000-4000-8000-000000000063','Invalid 1','team'),('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000063','00000000-0000-4000-8000-000000000062','Invalid 2','team')$sql$, '23514', null, 'multi-row hierarchy cycle blocked');
select throws_ok($sql$update erp_core.org_units set parent_id='00000000-0000-4000-8000-000000000053' where tenant_id='00000000-0000-4000-8000-000000000001' and id='00000000-0000-4000-8000-000000000051'$sql$, '23514', null, 'reparenting blocked until controlled management service');
select throws_ok($sql$insert into erp_core.membership_legal_entities (tenant_id,membership_id,legal_entity_id) values ('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000021','00000000-0000-4000-8000-000000000032')$sql$, '23503', null, 'membership_legal_entities: cross-tenant target rejected');
select throws_ok($sql$insert into erp_core.membership_legal_entities (tenant_id,membership_id,legal_entity_id) values ('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000022','00000000-0000-4000-8000-000000000031')$sql$, '23503', null, 'membership_legal_entities: cross-tenant membership rejected');
select throws_ok($sql$insert into erp_core.membership_locations (tenant_id,membership_id,location_id) values ('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000021','00000000-0000-4000-8000-000000000042')$sql$, '23503', null, 'membership_locations: cross-tenant target rejected');
select throws_ok($sql$insert into erp_core.membership_locations (tenant_id,membership_id,location_id) values ('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000022','00000000-0000-4000-8000-000000000041')$sql$, '23503', null, 'membership_locations: cross-tenant membership rejected');
select throws_ok($sql$insert into erp_core.membership_org_units (tenant_id,membership_id,org_unit_id) values ('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000021','00000000-0000-4000-8000-000000000052')$sql$, '23503', null, 'membership_org_units: cross-tenant target rejected');
select throws_ok($sql$insert into erp_core.membership_org_units (tenant_id,membership_id,org_unit_id) values ('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000022','00000000-0000-4000-8000-000000000051')$sql$, '23503', null, 'membership_org_units: cross-tenant membership rejected');
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000011","role":"authenticated","is_anonymous":false}';
select is((select count(*) from erp_core.tenants), 2::bigint, 'multi-tenant user sees both active tenant identities');
select is((select count(*) from erp_core.memberships), 2::bigint, 'multi-tenant user sees only own memberships');
select is((select count(*) from erp_core.user_profiles), 1::bigint, 'only own profile visible');
select is((select count(*) from erp_core.user_profiles where id='00000000-0000-4000-8000-000000000012'), 0::bigint, 'other profile not visible');
select is((select count(*) from erp_core.memberships where user_id='00000000-0000-4000-8000-000000000012'), 0::bigint, 'other member not visible even in same tenant');
select throws_ok($sql$select * from erp_core.legal_entities$sql$, '42501', null, 'legal_entities: no client read before permissions');
select throws_ok($sql$select * from erp_core.locations$sql$, '42501', null, 'locations: no client read before permissions');
select throws_ok($sql$select * from erp_core.org_units$sql$, '42501', null, 'org_units: no client read before permissions');
select throws_ok($sql$select * from erp_core.membership_legal_entities$sql$, '42501', null, 'membership_legal_entities: no client read before permissions');
select throws_ok($sql$select * from erp_core.membership_locations$sql$, '42501', null, 'membership_locations: no client read before permissions');
select throws_ok($sql$select * from erp_core.membership_org_units$sql$, '42501', null, 'membership_org_units: no client read before permissions');
select throws_ok($sql$update erp_core.memberships set status='active' where tenant_id='00000000-0000-4000-8000-000000000001'$sql$, '42501', null, 'membership update blocked');
select throws_ok($sql$insert into erp_core.memberships (tenant_id,user_id) values ('00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000011')$sql$, '42501', null, 'membership insert blocked');
select throws_ok($sql$delete from erp_core.memberships where tenant_id='00000000-0000-4000-8000-000000000001'$sql$, '42501', null, 'membership delete blocked');
select throws_ok($sql$update erp_core.user_profiles set display_name='Invalid' where id='00000000-0000-4000-8000-000000000011'$sql$, '42501', null, 'profile update blocked');
select throws_ok($sql$update erp_core.tenants set status='active' where id='00000000-0000-4000-8000-000000000001'$sql$, '42501', null, 'tenant update blocked');
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000012","role":"authenticated","is_anonymous":false,"user_metadata":{"tenant_id":"00000000-0000-4000-8000-000000000002","role":"owner"}}';
select is((select count(*) from erp_core.tenants where id='00000000-0000-4000-8000-000000000002'), 0::bigint, 'foreign tenant hidden despite metadata claim');
select is((select count(*) from erp_core.tenants where id='00000000-0000-4000-8000-000000000001'), 1::bigint, 'actual tenant visible');
select ok(not erp_private.has_active_membership('00000000-0000-4000-8000-000000000002'), 'private helper denies foreign tenant');
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000013","role":"authenticated","is_anonymous":false}';
select is((select count(*) from erp_core.tenants), 0::bigint, 'suspended membership cannot read tenant');
select is((select count(*) from erp_core.memberships), 0::bigint, 'suspended membership cannot discover membership');
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000014","role":"authenticated","is_anonymous":false}';
select is((select count(*) from erp_core.tenants), 0::bigint, 'suspended tenant denies active member');
select is((select count(*) from erp_core.memberships), 0::bigint, 'suspended tenant membership hidden');
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000015","role":"authenticated","is_anonymous":false}';
select is((select count(*) from erp_core.tenants), 0::bigint, 'unassigned user sees no tenant');
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000011","role":"authenticated","is_anonymous":true}';
select is((select count(*) from erp_core.tenants), 0::bigint, 'anonymous Auth session denied');
select is((select count(*) from erp_core.user_profiles), 0::bigint, 'anonymous Auth session cannot read profile');
reset role;
set local role authenticated;
set local request.jwt.claims = '{}';
select is((select count(*) from erp_core.memberships), 0::bigint, 'missing authenticated subject denies access');
reset role;
set local role anon;
select throws_ok($sql$select * from erp_core.tenants$sql$, '42501', null, 'anon SQL access rejected');
reset role;
update erp_core.memberships set status='suspended' where tenant_id='00000000-0000-4000-8000-000000000001' and user_id='00000000-0000-4000-8000-000000000011';
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000011","role":"authenticated","is_anonymous":false}';
select is((select count(*) from erp_core.tenants where id='00000000-0000-4000-8000-000000000001'), 0::bigint, 'revocation takes effect with same claim');
select is((select count(*) from erp_core.tenants where id='00000000-0000-4000-8000-000000000002'), 1::bigint, 'other tenant membership unaffected by revocation');
reset role;
select * from finish();
rollback;
