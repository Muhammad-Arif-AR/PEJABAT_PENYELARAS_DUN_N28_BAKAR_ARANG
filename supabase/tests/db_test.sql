\set ON_ERROR_STOP 1
-- grant service_role execute (Supabase does this for the service role via its own grants)
grant execute on all functions in schema public to service_role;

\i supabase/seed.sql
\echo '--- sign-up trigger'
select count(*) = 2 as two_profiles from profiles;
select count(*) = 2 as two_workspaces from workspaces;
select bool_and(credit_balance(id) = 300) as three_hundred_free_each from workspaces;

\echo '--- credits as service role'
set role service_role;
insert into projects (id, workspace_id, created_by, source_type, source_key, status)
  select '30000000-0000-4000-8000-000000000001', w.id, w.owner_id, 'upload', 'k', 'queued'
  from workspaces w where w.owner_id = '00000000-0000-4000-8000-000000000001';
select hold_credits(workspace_id, id, 25) from projects where id = '30000000-0000-4000-8000-000000000001';
select credit_balance(workspace_id) = 275 as balance_275_after_hold from projects where id = '30000000-0000-4000-8000-000000000001';
select capture_credits('30000000-0000-4000-8000-000000000001');
select credits_used = 25 and credits_held = 0 as captured from projects where id = '30000000-0000-4000-8000-000000000001';
insert into jobs (kind, project_id, status, attempts, locked_at)
  values ('process_project', '30000000-0000-4000-8000-000000000001', 'running', 3, now() - interval '2 hours');
select sweep_stuck_jobs() = 1 as swept_one;
insert into clips (id, project_id, workspace_id, rank, start_ms, end_ms, title, score)
  select '40000000-0000-4000-8000-000000000001', id, workspace_id, 1, 0, 30000, 'Klip', 70
  from projects where id = '30000000-0000-4000-8000-000000000001';
select status = 'failed' as stuck_job_failed from jobs;
reset role;

\echo '--- user one through RLS'
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', false);
select count(*) = 1 as sees_own_workspace from workspaces;
select my_credit_balance(id) = 275 as own_balance from workspaces;
select count(*) = 1 as sees_own_project from projects;
do $$ begin perform hold_credits(gen_random_uuid(), gen_random_uuid(), 1); raise exception 'FAIL hold_credits callable';
  exception when insufficient_privilege then raise notice 'ok: hold_credits not callable by users'; end $$;
do $$ begin perform grant_free_monthly(); raise exception 'FAIL grant_free_monthly callable';
  exception when insufficient_privilege then raise notice 'ok: grant_free_monthly not callable by users'; end $$;
do $$ begin insert into credit_grants (workspace_id, source, amount, remaining, expires_at)
  select id, 'admin', 999, 999, now() + interval '1 year' from workspaces; raise exception 'FAIL user granted credits';
  exception when insufficient_privilege then raise notice 'ok: users cannot grant themselves credits'; end $$;
do $$ begin update projects set credits_used = 0; raise exception 'FAIL credits_used writable';
  exception when insufficient_privilege then raise notice 'ok: credits_used not writable'; end $$;
do $$ begin update clips set preview_key = 'ws/other/preview/x.mp4'; raise exception 'FAIL preview_key writable';
  exception when insufficient_privilege then raise notice 'ok: preview_key not writable by users'; end $$;
do $$ begin update clips set score = 99; raise exception 'FAIL score writable';
  exception when insufficient_privilege then raise notice 'ok: score not writable by users'; end $$;
update clips set edits = '{"caption_overrides": {"3": "Bakar Arang"}}', end_ms = 25000;
select end_ms = 25000 and edits ? 'caption_overrides' as member_can_edit_clip from clips;
update workspaces set caption_spelling = 'sebutan';
select caption_spelling = 'sebutan' as can_change_caption_setting from workspaces;

\echo '--- user two sees nothing of user one'
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000002', false);
select count(*) = 0 as no_foreign_projects from projects;
select my_credit_balance(w.id) = 0 as no_foreign_balance from workspaces w where false
  union all select my_credit_balance('00000000-0000-0000-0000-000000000000') = 0;
select count(*) = 1 as only_own_workspace from workspaces;
select count(*) = 0 as no_jobs_visible from jobs;
update clips set title = 'dirampas';
select count(*) = 0 as foreign_clip_untouched from clips;
reset role;

\echo '--- free monthly grant is idempotent within a month'
select grant_free_monthly() = 0 as nothing_due_yet;
update credit_grants set created_at = now() - interval '32 days' where source = 'free_monthly';
select grant_free_monthly() = 2 as both_due_after_a_month;
select grant_free_monthly() = 0 as not_twice;

\echo '--- export download window by plan'
select export_keep_days('free') = 7 and export_keep_days('starter') = 30 and export_keep_days('plus') = 60
   and export_keep_days('pro') = 90 and export_keep_days('business') = 90
   and export_keep_days(null) = 7 as keep_days_by_plan;
-- the statement worker/klip_worker/db.py export_status() runs, with its parameters filled in
update workspaces set plan = 'pro' where owner_id = '00000000-0000-4000-8000-000000000001';
insert into exports (id, clip_id, workspace_id, format, aspect_ratio, watermark, edits_hash)
  select '50000000-0000-4000-8000-000000000001', id, workspace_id, 'mp4', '9:16', false, 'h'
  from clips where id = '40000000-0000-4000-8000-000000000001';
update exports e set status = 'ready', file_key = coalesce('exports/x.mp4', e.file_key), error = null,
  expires_at = case when 'ready' = 'ready' then now() + make_interval(days => export_keep_days(w.plan)) else e.expires_at end
  from workspaces w where w.id = e.workspace_id and e.id = '50000000-0000-4000-8000-000000000001' returning e.id;
select expires_at::date = (now() + interval '90 days')::date and file_key = 'exports/x.mp4' as pro_export_kept_90_days
  from exports where id = '50000000-0000-4000-8000-000000000001';

\echo '--- plan ends: projects stay readable and editable on free'
update workspaces set plan = 'free' where owner_id = '00000000-0000-4000-8000-000000000001';
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', false);
select count(*) = 1 as own_project_readable_on_free from projects where id = '30000000-0000-4000-8000-000000000001';
select count(*) = 1 as own_clip_readable_on_free from clips where id = '40000000-0000-4000-8000-000000000001';
update clips set start_ms = 1000 where id = '40000000-0000-4000-8000-000000000001' returning id is not null as own_clip_editable_on_free;
select count(*) = 1 as own_export_row_readable_on_free from exports where id = '50000000-0000-4000-8000-000000000001';
reset role;

\echo '--- brand templates: members read, only the server writes'
insert into brand_templates (workspace_id, name, logo_key)
  select id, 'Utama', 'ws/' || id || '/brand/logo.png' from workspaces where owner_id = '00000000-0000-4000-8000-000000000001';
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', false);
select count(*) = 1 as own_brand_readable from brand_templates;
reset role;
create or replace function pg_temp.try(q text) returns boolean language plpgsql as $$
begin execute q; return true; exception when insufficient_privilege then return false; end $$;
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', false);
select not pg_temp.try($q$update brand_templates set logo_key = 'ws/other/brand/x.png'$q$) as member_cannot_update_brand;
select not pg_temp.try($q$insert into brand_templates (workspace_id, name) select id, 'x' from workspaces$q$) as member_cannot_insert_brand;
reset role;
select count(*) = 1 and bool_and(logo_key like 'ws/%/brand/logo.png') as brand_unchanged_by_member from brand_templates;

\echo '--- manual (TNG) payments: members read, only the server writes and approves'
insert into manual_payments (id, workspace_id, item, amount_myr, reference)
  select '60000000-0000-4000-8000-000000000001', id, 'pro_month', 119, 'KM-ABC234' from workspaces where owner_id = '00000000-0000-4000-8000-000000000001';
insert into manual_payments (id, workspace_id, item, amount_myr, reference)
  select '60000000-0000-4000-8000-000000000002', id, 'starter_month', 39, 'KM-XYZ789' from workspaces where owner_id = '00000000-0000-4000-8000-000000000001';
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', false);
select count(*) = 2 as own_payments_readable from manual_payments;
select not pg_temp.try($q$update manual_payments set status = 'approved'$q$) as member_cannot_approve;
select not pg_temp.try($q$insert into manual_payments (workspace_id, item, amount_myr, reference) select id, 'business_month', 1, 'KM-AAAAAA' from workspaces$q$) as member_cannot_insert_payment;
do $$ begin perform approve_manual_payment('60000000-0000-4000-8000-000000000001', 'x'); raise exception 'FAIL approve callable';
  exception when insufficient_privilege then raise notice 'ok: approve_manual_payment not callable by users'; end $$;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000002', false);
select count(*) = 0 as other_user_sees_no_payments from manual_payments;
reset role;
do $$ begin insert into manual_payments (workspace_id, item, amount_myr, reference) select id, 'pro_month', 79, 'km-lower' from workspaces limit 1;
  raise exception 'FAIL bad reference accepted';
  exception when check_violation then raise notice 'ok: reference format checked'; end $$;
set role service_role;
create temp table bal as select w.id, credit_balance(w.id) as before from workspaces w where owner_id = '00000000-0000-4000-8000-000000000001';
select approve_manual_payment('60000000-0000-4000-8000-000000000001', 'admin@contoh.test') = 'approved' as approved;
select approve_manual_payment('60000000-0000-4000-8000-000000000001', 'admin@contoh.test') = 'not pending' as approve_twice_does_nothing;
select credit_balance(b.id) = b.before + 6000 as pro_credits_granted_once from bal b;
select plan = 'pro' and plan_until between now() + interval '27 days' and now() + interval '32 days' as plan_pro_for_a_month
  from workspaces w join bal b on b.id = w.id;
select reject_manual_payment('60000000-0000-4000-8000-000000000002', 'admin@contoh.test', 'Tiada bayaran diterima') = 'rejected' as rejected;
select approve_manual_payment('60000000-0000-4000-8000-000000000002', 'admin@contoh.test') = 'not pending' as rejected_cannot_be_approved;
select credit_balance(b.id) = b.before + 6000 as reject_grants_nothing from bal b;
update workspaces set plan_until = now() - interval '1 day' where id = (select id from bal);
select end_manual_plans() = 1 as expired_plan_ended;
select plan = 'free' and plan_until is null as back_to_free from workspaces where id = (select id from bal);
reset role;
