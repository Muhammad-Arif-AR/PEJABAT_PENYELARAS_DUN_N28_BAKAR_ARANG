-- How long a rendered export stays downloadable, by plan. Mirror of EXPORT_KEEP_DAYS in
-- lib/billing.ts. The worker sets exports.expires_at from it; the cleanup cron deletes the
-- file after that, and asking again re-renders at no cost (exports_dedupe).
create or replace function export_keep_days(p text) returns int
language sql immutable as $$
  select case p when 'starter' then 30 when 'pro' then 90 when 'business' then 90 else 7 end
$$;
