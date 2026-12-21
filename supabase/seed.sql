-- Local development only: two invented users. Never run against production.
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-4000-8000-000000000001', 'demo.satu@contoh.test', '{"full_name": "Pengguna Demo Satu"}'),
  ('00000000-0000-4000-8000-000000000002', 'demo.dua@contoh.test', '{"full_name": "Pengguna Demo Dua"}')
on conflict do nothing;
