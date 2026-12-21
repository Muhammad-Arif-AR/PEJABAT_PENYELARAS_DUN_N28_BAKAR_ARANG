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
