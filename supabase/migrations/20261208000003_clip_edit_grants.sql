-- Members edit clips in the editor (S08), but only the fields a person should change.
-- preview_key, status, score and workspace_id stay worker-only: a preview_key pointing at
-- another workspace's file would otherwise be signed for this user.
revoke update on clips from authenticated;
grant update (title, description, hashtags, start_ms, end_ms, edits, caption_style, aspect_ratio, brand_template_id)
  on clips to authenticated;

-- Members read exports of their workspace (exports_read); they never write them directly.
revoke insert, update, delete on exports from authenticated;
