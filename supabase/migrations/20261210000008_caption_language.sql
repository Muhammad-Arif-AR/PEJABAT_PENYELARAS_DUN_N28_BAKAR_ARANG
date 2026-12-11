-- Captions translated at export (worker/klip_worker/translate.py). Null: the spoken language.
-- Keep the list in step with lib/languages.ts and translate.LANGUAGES (lib/languages.test.ts checks).
alter table exports add column caption_language text
  check (caption_language in ('en','ms','zh','ta','id','ar','ja','ko','th','vi','tl','hi','bn','fr','de','es','pt','ru','tr','it','nl'));

-- the same clip in two languages is two renders
drop index exports_dedupe;
create unique index exports_dedupe on exports (clip_id, format, resolution, aspect_ratio, watermark, edits_hash,
  coalesce(caption_language, ''))
  where status in ('queued', 'rendering', 'ready');
