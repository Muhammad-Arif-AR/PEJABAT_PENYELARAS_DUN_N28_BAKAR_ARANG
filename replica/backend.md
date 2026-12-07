# Backend

Status, 2026-12-07: the code is written and tested where it can be without accounts. Nothing is connected yet, because no service keys exist. With no keys the app runs in demo mode. As each set of keys is added, that part switches on (`lib/env.ts`).

## What is built

| part | files | tested how |
| --- | --- | --- |
| Database | `supabase/migrations/*.sql` (15 tables, RLS, credit + queue functions, sign-up trigger, monthly free credits, stuck-job sweep) | `npm run test:db`: a throwaway Postgres 16 with a stub of Supabase's `auth` schema. It checks the sign-up trigger, hold/capture of credits, a stuck job failing after max attempts, that users cannot call credit functions or grant themselves credits, and that a second user sees nothing of the first. |
| Data layer | `lib/data/supabase.ts` (same signatures as `fake.ts`), switched in `lib/data/index.ts` | type-checked; **not yet run against a real Supabase project** |
| Auth | `proxy.ts` (session refresh, protects `/projek`, `/jenama`, `/bil`, `/tetapan`), `/masuk` (Google + email link), `/auth/callback`, `/auth/keluar` (this device or every device), `DELETE /api/akaun` (deletes the user, owned workspaces by cascade, and their R2 files) | real-mode build against an unreachable Supabase: signed-out users are redirected to `/masuk?ke=...`, the login page renders, and a `?ke=//other-site` redirect is ignored |
| Uploads | `lib/r2.ts`, `/api/uploads` (+ `/sign`, `/complete`), `lib/uploader.ts` (10 MB parts, 3 in parallel, 3 retries, abort on failure); upload starts as soon as a file is picked | type-checked; **not yet run against R2** |
| Payments | `lib/billing.ts`, `lib/stripe-webhook.ts`, `/api/billing/checkout`, `/api/billing/portal`, `/api/webhooks/stripe` | `npm test`: signature check with the real Stripe SDK; credits granted once even when Stripe resends; cancel returns the workspace to free; an FPX top-up is granted only after it settles; a yearly plan grants 3600 |
| Email | `lib/email.ts` (Resend HTTP API): "clips ready" and "processing failed" | type-checked |
| Worker callback | `/api/webhooks/worker` with HMAC + timestamp (`lib/signing.ts`) | `npm test`: valid, tampered, wrong secret and replayed requests |
| Jobs | `/api/cron/kredit-bulanan`, `/kerja-tersangkut`, `/bersih` + `vercel.json` crons (daily: the Vercel Hobby plan allows nothing more frequent; the worker also sweeps stuck jobs on each loop) | 401 without the secret |

## What you need to set up (only you can create these accounts)

Put every value in `.env.local` locally and in Vercel → Settings → Environment Variables. Every name is listed in `.env.example`.

1. **Supabase.** Create a project in region **ap-southeast-1 (Singapore)**.
   - Run `supabase/migrations/*.sql` in order (SQL editor, or `supabase db push`). Don't run `seed.sql` in production.
   - Auth → Providers → Google: create an OAuth client in your own Google Cloud project. The redirect URL is `https://<project>.supabase.co/auth/v1/callback`. These scopes need no Google verification.
   - Auth → URL configuration: add `https://<your domain>/auth/callback` and the Vercel preview URL.
   - Check that daily backups are on (Database → Backups).
2. **Cloudflare R2.** Create a bucket and an API token with read/write on that bucket only.
   - Set CORS on the bucket to allow `PUT` from your site URL and expose the `ETag` header. Without `ETag`, uploads cannot complete.
3. **Stripe (test mode first).**
   - Create products with **MYR** prices: Starter monthly, Pro monthly, Pro yearly, and a one-off 100-credit top-up. Put their price ids in env.
   - Turn on **FPX** in Settings → Payment methods. FPX works for one-off payments only, so subscriptions use cards and top-ups accept cards and FPX.
   - Add a webhook to `https://<site>/api/webhooks/stripe` with these events:
     - `checkout.session.completed`
     - `checkout.session.async_payment_succeeded`
     - `invoice.paid`
     - `invoice.payment_failed`
     - `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`
   - Turn on the Customer Portal (cancel allowed, plan switching between the three prices).
4. **Resend.** Verify a sending domain (SPF + DKIM) and set `EMAIL_FROM`.
5. **CRON_SECRET and WORKER_SHARED_SECRET.** Long random strings, for example from `openssl rand -hex 32`.

## Not built yet

- **The media worker** (Python on Modal: transcription, correction, clip picking, reframe, render). Until it exists, a real project waits in the queue as "Dalam giliran". **This is the next big piece**, and it is the product.
- MP4 export rendering and signed downloads (they need the worker's renders).
- Google Drive / Dropbox import (official pickers and OAuth): a "should" item.
- Admin roles beyond owner (members and invites): a "could" item.
- Per-user rate limits on our own routes. Supabase Auth already rate-limits sign-in emails.

## Security checklist

- [x] secrets only in env vars, `.env*` ignored by git, no service keys in client code (only `NEXT_PUBLIC_SUPABASE_URL` and the anon key reach the browser, by design)
- [x] input validated on the server (zod) on every API route and in the server action
- [x] authorisation on every read and write: RLS on every table, privileged functions revoked from users, tested with a second user
- [~] rate limits: Supabase Auth limits sign-in email; our own routes have none yet
- [x] webhooks verify signatures (Stripe SDK; HMAC + timestamp for the worker); cron needs a bearer secret
- [x] uploads: video MIME only, maximum 5 GB, keys namespaced per workspace and checked on sign/complete, stored in a separate bucket
- [x] no user data in URLs or logs (the logs record event ids and error messages only)
- [x] `npm audit --omit=dev`: 0 vulnerabilities
- [ ] privacy policy listing processors: Supabase, Cloudflare, Stripe, Resend, Vercel, Modal, Anthropic and the ASR provider (written in /replica-launch)
