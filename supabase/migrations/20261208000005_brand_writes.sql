-- Brand templates (S10 "Templat jenama") are written by the server only, after it checks
-- membership: logo_key must point inside the workspace's own brand folder, and a member who
-- could write the row directly could point it at any object. Members still read their own.
revoke insert, update on brand_templates from authenticated;
