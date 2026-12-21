-- Manual payments (Touch 'n Go / DuitNow QR straight to the owner's wallet, no gateway).
-- The payer gets a unique reference to type in the transfer note; the app owner checks the
-- wallet and approves. Approval grants the credits and sets a plan with an end date, because
-- there is no subscription to renew it. Only the server (service role) writes these rows.

alter table workspaces add column plan_until timestamptz;  -- end of a manually paid plan; null otherwise

create table manual_payments (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  item text not null check (item in ('starter_month', 'pro_month', 'pro_year', 'topup_100')),
  amount_myr int not null check (amount_myr > 0),
  reference text not null unique check (reference ~ '^KM-[A-Z2-9]{6}$'),
  payer_ref text check (char_length(payer_ref) <= 64),   -- transaction id the payer typed
  paid_claimed_at timestamptz,                             -- when the payer said "saya sudah bayar"
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'canceled')),
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  decided_by text,                                         -- the approving admin's email
  note text check (char_length(note) <= 300)               -- reason shown to the payer on rejection
);
create index on manual_payments (status, created_at);
create index on manual_payments (workspace_id, created_at desc);

alter table manual_payments enable row level security;
create policy manual_payments_read on manual_payments for select using (is_member(workspace_id));
revoke insert, update, delete on manual_payments from authenticated, anon;

-- Credits per item. Keep in step with lib/billing.ts (PLAN_CREDITS, TOPUP_CREDITS, EXPIRY_DAYS).
create or replace function approve_manual_payment(pid uuid, admin_email text) returns text
language plpgsql security definer set search_path = public as $$
declare
  p manual_payments;
  credits int; keep interval; src text; new_plan text; span interval;
begin
  update manual_payments set status = 'approved', decided_at = now(), decided_by = admin_email
    where id = pid and status = 'pending' returning * into p;
  if not found then return 'not pending'; end if;
  case p.item
    when 'starter_month' then credits := 150;  keep := interval '60 days';  src := 'plan'; new_plan := 'starter'; span := interval '1 month';
    when 'pro_month'     then credits := 300;  keep := interval '60 days';  src := 'plan'; new_plan := 'pro';     span := interval '1 month';
    when 'pro_year'      then credits := 3600; keep := interval '365 days'; src := 'plan'; new_plan := 'pro';     span := interval '1 year';
    else                      credits := 100;  keep := interval '365 days'; src := 'topup';
  end case;
  insert into credit_grants (workspace_id, source, amount, remaining, expires_at, stripe_ref)
    values (p.workspace_id, src, credits, credits, now() + keep, 'manual:' || p.id);
  insert into credit_transactions (workspace_id, kind, amount) values (p.workspace_id, 'grant', credits);
  if new_plan is not null then
    -- a renewal before the end adds on to the time left
    update workspaces set plan = new_plan, seats = case new_plan when 'pro' then 2 else 1 end,
      plan_until = greatest(coalesce(plan_until, now()), now()) + span
      where id = p.workspace_id;
  end if;
  return 'approved';
end $$;

create or replace function reject_manual_payment(pid uuid, admin_email text, reason text) returns text
language plpgsql security definer set search_path = public as $$
begin
  update manual_payments set status = 'rejected', decided_at = now(), decided_by = admin_email, note = left(reason, 300)
    where id = pid and status = 'pending';
  return case when found then 'rejected' else 'not pending' end;
end $$;

-- Daily: a manually paid plan that ran out goes back to free, unless a Stripe subscription is live.
create or replace function end_manual_plans() returns int
language plpgsql as $$
declare n int;
begin
  update workspaces w set plan = 'free', seats = 1, plan_until = null
    where w.plan_until is not null and w.plan_until < now()
      and not exists (select 1 from subscriptions s where s.workspace_id = w.id and s.status in ('active', 'trialing', 'past_due'));
  get diagnostics n = row_count;
  return n;
end $$;

revoke execute on function approve_manual_payment(uuid, text) from public;
revoke execute on function reject_manual_payment(uuid, text, text) from public;
revoke execute on function end_manual_plans() from public;
