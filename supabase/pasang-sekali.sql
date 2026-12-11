-- Klip Melayu: pemasangan pangkalan data sekali gus.
-- Tampal SEMUA teks ini dalam Supabase > SQL Editor pada projek BAHARU yang kosong, kemudian tekan Run.
-- Jangan jalankan dua kali. Fail ini dijana oleh scripts/setup-sql.mjs; jangan ubah dengan tangan.
begin;

-- ===== 20261207000001_init.sql =====
-- Copied from replica/schema.sql (design source). Later changes go in new migrations.
-- Schema for Klip Melayu (web core loop).
-- Target: Postgres 15+ on Supabase (auth.users, auth.uid() come from Supabase Auth).
-- Every time is timestamptz in UTC. Money is integer sen/cents + currency.
-- Access: row level security on every table the browser can reach; the
-- processing worker uses the service role and bypasses RLS.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- helpers

create or replace function set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ---------------------------------------------------------------- people

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  locale text not null default 'ms' check (locale in ('ms', 'en')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references profiles(id) on delete restrict,
  plan text not null default 'free' check (plan in ('free', 'starter', 'pro', 'business')),
  seats int not null default 1 check (seats >= 1),
  -- caption defaults for the Malay differentiator (malay-accuracy.md)
  caption_spelling text not null default 'baku' check (caption_spelling in ('baku', 'sebutan')),
  numbers_as text not null default 'digits' check (numbers_as in ('digits', 'words')),
  learn_from_corrections boolean not null default false,  -- opt-in, PDPA
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on workspaces (owner_id);

create table workspace_members (
  workspace_id uuid not null references workspaces(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);
create index on workspace_members (user_id);

create or replace function is_member(ws uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from workspace_members m
    where m.workspace_id = ws and m.user_id = auth.uid()
  )
$$;

create or replace function is_admin(ws uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from workspace_members m
    where m.workspace_id = ws and m.user_id = auth.uid() and m.role in ('owner', 'admin')
  )
$$;

-- ---------------------------------------------------------------- billing

create table subscriptions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null unique references workspaces(id) on delete cascade,
  stripe_customer_id text not null unique,
  stripe_subscription_id text unique,
  plan text not null check (plan in ('starter', 'pro', 'business')),
  billing_interval text not null check (billing_interval in ('month', 'year')),
  status text not null check (status in ('trialing', 'active', 'past_due', 'canceled', 'incomplete')),
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Credits: 1 credit = 1 minute of source video, rounded down, minimum 1.
-- Each grant expires on its own; usage is taken from the grant that expires first.
create table credit_grants (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  source text not null check (source in ('free_monthly', 'plan', 'topup', 'trial', 'refund', 'admin')),
  amount int not null check (amount > 0),
  remaining int not null check (remaining >= 0),
  expires_at timestamptz not null,
  stripe_ref text,                     -- invoice or payment intent id
  created_at timestamptz not null default now(),
  constraint remaining_le_amount check (remaining <= amount)
);
create index on credit_grants (workspace_id, expires_at) where remaining > 0;
create unique index on credit_grants (stripe_ref) where stripe_ref is not null;  -- webhook idempotency

create table credit_transactions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  project_id uuid,                     -- fk added after projects exists
  kind text not null check (kind in ('hold', 'capture', 'release', 'grant', 'expire')),
  amount int not null,                 -- negative = taken from balance
  created_at timestamptz not null default now()
);
create index on credit_transactions (workspace_id, created_at desc);
create index on credit_transactions (project_id);

-- ---------------------------------------------------------------- brand + vocabulary

create table brand_templates (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  name text not null,
  caption_preset text not null default 'bold',
  font_family text not null default 'Inter',
  colors jsonb not null default '{}',          -- {text, highlight, stroke, background}
  logo_key text,                               -- R2 object key
  logo_position text check (logo_position in ('tl', 'tr', 'bl', 'br')),
  intro_key text,
  outro_key text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on brand_templates (workspace_id);

-- Custom vocabulary: names, places, brands the ASR must spell right.
create table vocabulary_terms (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  term text not null,                          -- correct spelling, e.g. "Bakar Arang"
  sounds_like text[] not null default '{}',    -- common mishearings, e.g. {"bakar arung"}
  source text not null default 'user' check (source in ('user', 'learned')),
  times_corrected int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index on vocabulary_terms (workspace_id, lower(term));

-- ---------------------------------------------------------------- projects

create table projects (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  created_by uuid references profiles(id) on delete set null,
  title text not null default 'Untitled',
  source_type text not null check (source_type in ('upload', 'url', 'gdrive', 'dropbox')),
  source_url text,
  source_key text,                             -- R2 key of the original once ingested
  duration_ms int check (duration_ms > 0),
  language text not null default 'auto' check (language in ('auto', 'ms', 'en', 'ms-en')),
  settings jsonb not null default '{}',        -- genre, min/max clip length, range, aspect, prompt, keywords, brand_template_id
  status text not null default 'uploading' check (status in
    ('uploading', 'queued', 'transcribing', 'correcting', 'clipping', 'rendering', 'done', 'failed', 'canceled')),
  progress smallint not null default 0 check (progress between 0 and 100),
  error text,
  asr_engine text,                             -- which engine produced the transcript (bake-off winner)
  credits_held int not null default 0 check (credits_held >= 0),
  credits_used int not null default 0 check (credits_used >= 0),
  visibility text not null default 'private' check (visibility in ('private', 'public')),
  share_slug text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint source_present check (source_url is not null or source_key is not null or status = 'uploading')
);
create index on projects (workspace_id, created_at desc);
create index on projects (status) where status not in ('done', 'failed', 'canceled');

alter table credit_transactions
  add constraint credit_transactions_project_fk
  foreign key (project_id) references projects(id) on delete set null;

-- One transcript per project. words: [{i, w, s, e, conf, spk, lang}]
-- i = stable word index (edits and captions refer to it), s/e = ms.
create table transcripts (
  project_id uuid primary key references projects(id) on delete cascade,
  workspace_id uuid not null references workspaces(id) on delete cascade,
  language text not null,
  raw_words jsonb not null,                    -- straight from the ASR engine
  words jsonb not null,                        -- after vocabulary + LLM correction
  correction_rate real,                        -- share of words changed by the correction pass
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on transcripts (workspace_id);

create table clips (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  workspace_id uuid not null references workspaces(id) on delete cascade,
  rank smallint not null,
  start_ms int not null check (start_ms >= 0),
  end_ms int not null,
  title text not null,
  description text not null default '',
  hashtags text[] not null default '{}',
  score smallint not null check (score between 0 and 99),
  score_breakdown jsonb not null default '{}', -- {hook, flow, value, trend} each 0-99
  aspect_ratio text not null default '9:16' check (aspect_ratio in ('9:16', '1:1', '16:9', '4:5')),
  caption_style jsonb not null default '{}',
  edits jsonb not null default '{}',           -- {deleted: [[i0,i1],...], caption_overrides: {i: "word"}}
  reframe jsonb not null default '[]',         -- [{t_ms, x, y, w, h, manual}]
  brand_template_id uuid references brand_templates(id) on delete set null,
  preview_key text,
  status text not null default 'ready' check (status in ('ready', 'rendering', 'failed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint clip_length check (end_ms > start_ms)
);
create index on clips (project_id, score desc);
create index on clips (workspace_id);
create index on clips (brand_template_id);

create table exports (
  id uuid primary key default gen_random_uuid(),
  clip_id uuid not null references clips(id) on delete cascade,
  workspace_id uuid not null references workspaces(id) on delete cascade,
  requested_by uuid references profiles(id) on delete set null,
  format text not null check (format in ('mp4', 'xml', 'srt')),
  resolution text not null default '1080p' check (resolution in ('720p', '1080p', '4k')),
  aspect_ratio text not null check (aspect_ratio in ('9:16', '1:1', '16:9', '4:5')),
  watermark boolean not null,
  edits_hash text not null,                    -- re-use a render when nothing changed
  status text not null default 'queued' check (status in ('queued', 'rendering', 'ready', 'failed')),
  file_key text,
  expires_at timestamptz,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on exports (clip_id, created_at desc);
create index on exports (workspace_id);
create index on exports (expires_at) where file_key is not null;
create unique index exports_dedupe on exports (clip_id, format, resolution, aspect_ratio, watermark, edits_hash)
  where status in ('queued', 'rendering', 'ready');

-- Opt-in learning data: what users fix in captions (malay-accuracy.md step 4).
create table caption_corrections (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  clip_id uuid references clips(id) on delete set null,
  word_index int not null,
  wrong text not null,
  corrected text not null,
  asr_engine text,
  created_at timestamptz not null default now()
);
create index on caption_corrections (workspace_id, lower(wrong));
create index on caption_corrections (clip_id);

-- ---------------------------------------------------------------- jobs + webhooks (server only)

create table jobs (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('ingest', 'process_project', 'render_export', 'expire_credits', 'cleanup')),
  project_id uuid references projects(id) on delete cascade,
  export_id uuid references exports(id) on delete cascade,
  payload jsonb not null default '{}',
  status text not null default 'queued' check (status in ('queued', 'running', 'done', 'failed')),
  attempts smallint not null default 0,
  max_attempts smallint not null default 3,
  run_after timestamptz not null default now(),
  locked_at timestamptz,
  locked_by text,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index jobs_ready on jobs (run_after) where status = 'queued';
create index on jobs (project_id);
create index on jobs (export_id);
create unique index jobs_one_active_per_project on jobs (project_id, kind) where status in ('queued', 'running');

create table stripe_events (
  id text primary key,                         -- Stripe event id: a second delivery is a no-op
  type text not null,
  received_at timestamptz not null default now(),
  processed_at timestamptz
);

-- ---------------------------------------------------------------- credit functions (called with service role)

-- Balance that can still be spent.
create or replace function credit_balance(ws uuid) returns int
language sql stable as $$
  select coalesce(sum(remaining), 0)::int from credit_grants
  where workspace_id = ws and remaining > 0 and expires_at > now()
$$;

-- Take credits for a project, earliest-expiring grant first. Raises if short.
-- Locks the workspace's grants so two uploads cannot spend the same credits.
create or replace function hold_credits(ws uuid, proj uuid, needed int) returns void
language plpgsql as $$
declare
  g record;
  left_to_take int := needed;
  take int;
begin
  if needed <= 0 then
    raise exception 'needed must be positive';
  end if;
  perform 1 from workspaces where id = ws for update;
  if credit_balance(ws) < needed then
    raise exception 'insufficient_credits' using errcode = 'P0001';
  end if;
  for g in
    select id, remaining from credit_grants
    where workspace_id = ws and remaining > 0 and expires_at > now()
    order by expires_at, created_at
    for update
  loop
    exit when left_to_take = 0;
    take := least(g.remaining, left_to_take);
    update credit_grants set remaining = remaining - take where id = g.id;
    left_to_take := left_to_take - take;
  end loop;
  update projects set credits_held = credits_held + needed where id = proj and workspace_id = ws;
  insert into credit_transactions (workspace_id, project_id, kind, amount) values (ws, proj, 'hold', -needed);
end $$;

-- Job succeeded: the hold becomes usage.
create or replace function capture_credits(proj uuid) returns void
language plpgsql as $$
declare p record;
begin
  select id, workspace_id, credits_held into p from projects where id = proj for update;
  if p.credits_held = 0 then return; end if;  -- already captured or released: idempotent
  update projects set credits_used = credits_used + p.credits_held, credits_held = 0 where id = proj;
  insert into credit_transactions (workspace_id, project_id, kind, amount) values (p.workspace_id, proj, 'capture', 0);
end $$;

-- Job failed for a reason that is ours: give the credits back as a refund grant.
create or replace function release_credits(proj uuid) returns void
language plpgsql as $$
declare p record;
begin
  select id, workspace_id, credits_held into p from projects where id = proj for update;
  if p.credits_held = 0 then return; end if;
  insert into credit_grants (workspace_id, source, amount, remaining, expires_at)
    values (p.workspace_id, 'refund', p.credits_held, p.credits_held, now() + interval '60 days');
  insert into credit_transactions (workspace_id, project_id, kind, amount) values (p.workspace_id, proj, 'release', p.credits_held);
  update projects set credits_held = 0 where id = proj;
end $$;

-- Worker: claim the next job without two workers taking the same one.
create or replace function claim_job(worker text, kinds text[]) returns setof jobs
language sql as $$
  update jobs set status = 'running', locked_at = now(), locked_by = worker, attempts = attempts + 1
  where id = (
    select id from jobs
    where status = 'queued' and run_after <= now() and kind = any(kinds)
    order by run_after
    for update skip locked
    limit 1
  )
  returning *
$$;

-- ---------------------------------------------------------------- updated_at triggers

do $$
declare t text;
begin
  foreach t in array array['profiles', 'workspaces', 'subscriptions', 'brand_templates', 'vocabulary_terms',
                           'projects', 'transcripts', 'clips', 'exports', 'jobs']
  loop
    execute format('create trigger %I_updated_at before update on %I for each row execute function set_updated_at()', t, t);
  end loop;
end $$;

-- ---------------------------------------------------------------- row level security

alter table profiles enable row level security;
alter table workspaces enable row level security;
alter table workspace_members enable row level security;
alter table subscriptions enable row level security;
alter table credit_grants enable row level security;
alter table credit_transactions enable row level security;
alter table brand_templates enable row level security;
alter table vocabulary_terms enable row level security;
alter table projects enable row level security;
alter table transcripts enable row level security;
alter table clips enable row level security;
alter table exports enable row level security;
alter table caption_corrections enable row level security;
alter table jobs enable row level security;           -- no policies: server only
alter table stripe_events enable row level security;  -- no policies: server only

create policy own_profile on profiles for all using (id = auth.uid()) with check (id = auth.uid());

create policy ws_read on workspaces for select using (is_member(id));
create policy ws_update on workspaces for update using (is_admin(id)) with check (is_admin(id));
-- plan and seats change only through the Stripe webhook (service role). A column-level
-- revoke does nothing while a table-level grant exists, so revoke the table and grant columns:
revoke update on workspaces from authenticated;
grant update (name, caption_spelling, numbers_as, learn_from_corrections) on workspaces to authenticated;

create policy members_read on workspace_members for select using (is_member(workspace_id));
create policy members_admin on workspace_members for all using (is_admin(workspace_id)) with check (is_admin(workspace_id));

-- Billing and credits: read-only to members; written by the server.
create policy subs_read on subscriptions for select using (is_member(workspace_id));
create policy grants_read on credit_grants for select using (is_member(workspace_id));
create policy txns_read on credit_transactions for select using (is_member(workspace_id));

-- Workspace content: any member can read and write.
create policy brand_rw on brand_templates for all using (is_member(workspace_id)) with check (is_member(workspace_id));
create policy vocab_rw on vocabulary_terms for all using (is_member(workspace_id)) with check (is_member(workspace_id));

create policy projects_read on projects for select using (is_member(workspace_id));
create policy projects_insert on projects for insert with check (is_member(workspace_id) and created_by = auth.uid());
create policy projects_update on projects for update using (is_member(workspace_id)) with check (is_member(workspace_id));
create policy projects_delete on projects for delete using (is_member(workspace_id));
-- status, credits and engine are the worker's: the browser may only change these columns.
revoke update on projects from authenticated;
grant update (title, settings, language, visibility, share_slug) on projects to authenticated;

create policy transcripts_read on transcripts for select using (is_member(workspace_id));
create policy clips_read on clips for select using (is_member(workspace_id));
create policy clips_update on clips for update using (is_member(workspace_id)) with check (is_member(workspace_id));
create policy exports_read on exports for select using (is_member(workspace_id));
create policy corrections_rw on caption_corrections for all using (is_member(workspace_id)) with check (is_member(workspace_id));

-- Public share pages (S13) are served by a server route that looks up share_slug
-- with the service role and returns only clips + preview URLs; no anon policy here.

-- ===== 20261207000002_signup_and_locks.sql =====
-- 1. Every new auth user gets a profile, a workspace they own, and this month's free credits.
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
    values (ws, 'free_monthly', 60, 60, now() + interval '1 month');
  insert into credit_transactions (workspace_id, kind, amount) values (ws, 'grant', 60);
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users for each row execute function handle_new_user();

-- 2. Credit and queue functions are for the server (service role) only.
--    Postgres lets every role execute new functions by default; take that away.
revoke execute on function hold_credits(uuid, uuid, int) from public;
revoke execute on function capture_credits(uuid) from public;
revoke execute on function release_credits(uuid) from public;
revoke execute on function claim_job(text, text[]) from public;
revoke execute on function handle_new_user() from public;
-- credit_balance is safe to read for members of the workspace only:
revoke execute on function credit_balance(uuid) from public;
create or replace function my_credit_balance(ws uuid) returns int
language sql stable security definer set search_path = public as $$
  select case when is_member(ws) then credit_balance(ws) else 0 end
$$;
grant execute on function my_credit_balance(uuid) to authenticated;

-- 3. Monthly free credits for free workspaces whose last free grant is older than a month.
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
    select id, 'free_monthly', 60, 60, now() + interval '1 month' from due
    returning workspace_id
  )
  insert into credit_transactions (workspace_id, kind, amount) select workspace_id, 'grant', 60 from ins;
  get diagnostics n = row_count;
  return n;
end $$;
revoke execute on function grant_free_monthly() from public;

-- 4. Requeue jobs whose worker died; fail them after max_attempts and release credits.
create or replace function sweep_stuck_jobs(stale interval default interval '30 minutes') returns int
language plpgsql as $$
declare j record; n int := 0;
begin
  for j in select * from jobs where status = 'running' and locked_at < now() - stale for update skip locked loop
    if j.attempts >= j.max_attempts then
      update jobs set status = 'failed', last_error = coalesce(last_error, 'worker timed out') where id = j.id;
      if j.project_id is not null then
        update projects set status = 'failed', error = 'Pemprosesan tamat masa. Kredit telah dipulangkan.' where id = j.project_id;
        perform release_credits(j.project_id);
      end if;
    else
      update jobs set status = 'queued', locked_at = null, locked_by = null, run_after = now() + interval '1 minute' where id = j.id;
    end if;
    n := n + 1;
  end loop;
  return n;
end $$;
revoke execute on function sweep_stuck_jobs(interval) from public;

-- ===== 20261208000003_clip_edit_grants.sql =====
-- Members edit clips in the editor (S08), but only the fields a person should change.
-- preview_key, status, score and workspace_id stay worker-only: a preview_key pointing at
-- another workspace's file would otherwise be signed for this user.
revoke update on clips from authenticated;
grant update (title, description, hashtags, start_ms, end_ms, edits, caption_style, aspect_ratio, brand_template_id)
  on clips to authenticated;

-- Members read exports of their workspace (exports_read); they never write them directly.
revoke insert, update, delete on exports from authenticated;

-- ===== 20261208000004_export_keep_days.sql =====
-- How long a rendered export stays downloadable, by plan. Mirror of EXPORT_KEEP_DAYS in
-- lib/billing.ts. The worker sets exports.expires_at from it; the cleanup cron deletes the
-- file after that, and asking again re-renders at no cost (exports_dedupe).
create or replace function export_keep_days(p text) returns int
language sql immutable as $$
  select case p when 'starter' then 30 when 'pro' then 90 when 'business' then 90 else 7 end
$$;

-- ===== 20261208000005_brand_writes.sql =====
-- Brand templates (S10 "Templat jenama") are written by the server only, after it checks
-- membership: logo_key must point inside the workspace's own brand folder, and a member who
-- could write the row directly could point it at any object. Members still read their own.
revoke insert, update on brand_templates from authenticated;

-- ===== 20261210000006_manual_payments.sql =====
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

-- ===== 20261210000007_monthly_packages.sql =====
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

-- ===== 20261210000008_caption_language.sql =====
-- Captions translated at export (worker/klip_worker/translate.py). Null: the spoken language.
-- Keep the list in step with lib/languages.ts and translate.LANGUAGES (lib/languages.test.ts checks).
alter table exports add column caption_language text
  check (caption_language in ('en','ms','zh','ta','id','ar','ja','ko','th','vi','tl','hi','bn','fr','de','es','pt','ru','tr','it','nl'));

-- the same clip in two languages is two renders
drop index exports_dedupe;
create unique index exports_dedupe on exports (clip_id, format, resolution, aspect_ratio, watermark, edits_hash,
  coalesce(caption_language, ''))
  where status in ('queued', 'rendering', 'ready');

commit;
