-- Four monthly packages (Asas, Plus, Pro, Agensi) and 300 free minutes a month.
-- Plan keys: starter = Asas, plus = Plus, pro = Pro, business = Agensi. Mirror of lib/billing.ts.

alter table workspaces drop constraint workspaces_plan_check;
alter table workspaces add constraint workspaces_plan_check check (plan in ('free', 'starter', 'plus', 'pro', 'business'));
alter table subscriptions drop constraint subscriptions_plan_check;
alter table subscriptions add constraint subscriptions_plan_check check (plan in ('starter', 'plus', 'pro', 'business'));
alter table manual_payments drop constraint manual_payments_item_check;
alter table manual_payments add constraint manual_payments_item_check
  check (item in ('starter_month', 'plus_month', 'pro_month', 'business_month'));

-- FREE_CREDITS = 300, at sign-up and each month.
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare ws uuid;
begin
  insert into profiles (id, full_name, avatar_url)
    values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  insert into workspaces (name, owner_id)
    values (coalesce(nullif(split_part(new.email, '@', 1), ''), 'Ruang kerja') , new.id)
    returning id into ws;
  insert into workspace_members (workspace_id, user_id, role) values (ws, new.id, 'owner');
  insert into credit_grants (workspace_id, source, amount, remaining, expires_at)
    values (ws, 'free_monthly', 300, 300, now() + interval '1 month');
  insert into credit_transactions (workspace_id, kind, amount) values (ws, 'grant', 300);
  return new;
end $$;
revoke execute on function handle_new_user() from public;

create or replace function grant_free_monthly() returns int
language plpgsql as $$
declare n int;
begin
  with due as (
    select w.id from workspaces w
    where w.plan = 'free'
      and not exists (
        select 1 from credit_grants g
        where g.workspace_id = w.id and g.source = 'free_monthly' and g.created_at > now() - interval '1 month'
      )
  ), ins as (
    insert into credit_grants (workspace_id, source, amount, remaining, expires_at)
    select id, 'free_monthly', 300, 300, now() + interval '1 month' from due
    returning workspace_id
  )
  insert into credit_transactions (workspace_id, kind, amount) select workspace_id, 'grant', 300 from ins;
  get diagnostics n = row_count;
  return n;
end $$;
revoke execute on function grant_free_monthly() from public;

create or replace function export_keep_days(p text) returns int
language sql immutable as $$
  select case p when 'starter' then 30 when 'plus' then 60 when 'pro' then 90 when 'business' then 90 else 7 end
$$;

-- PLAN_CREDITS: every package is one month, its credits kept 60 days.
create or replace function approve_manual_payment(pid uuid, admin_email text) returns text
language plpgsql security definer set search_path = public as $$
declare
  p manual_payments;
  credits int; new_plan text;
begin
  update manual_payments set status = 'approved', decided_at = now(), decided_by = admin_email
    where id = pid and status = 'pending' returning * into p;
  if not found then return 'not pending'; end if;
  case p.item
    when 'starter_month'  then credits := 1500;  new_plan := 'starter';
    when 'plus_month'     then credits := 3000;  new_plan := 'plus';
    when 'pro_month'      then credits := 6000;  new_plan := 'pro';
    when 'business_month' then credits := 12000; new_plan := 'business';
  end case;
  insert into credit_grants (workspace_id, source, amount, remaining, expires_at, stripe_ref)
    values (p.workspace_id, 'plan', credits, credits, now() + interval '60 days', 'manual:' || p.id);
  insert into credit_transactions (workspace_id, kind, amount) values (p.workspace_id, 'grant', credits);
  -- a renewal before the end adds a month to the time left
  update workspaces set plan = new_plan, seats = 1,
    plan_until = greatest(coalesce(plan_until, now()), now()) + interval '1 month'
    where id = p.workspace_id;
  return 'approved';
end $$;
revoke execute on function approve_manual_payment(uuid, text) from public;
