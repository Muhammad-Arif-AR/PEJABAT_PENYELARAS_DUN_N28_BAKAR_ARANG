# Deploy checklist: Klip Melayu

Date: 2026-12-08. Commit: ad141ed. **Go from user: not yet.**

## Verdict: not ready to go live

The code checks pass. What blocks launch:
- parity must-haves (3 of 20)
- the real services, which have never been run
- the user's own accounts

Nothing has been deployed.

## Preflight

| Check | Result |
| --- | --- |
| e2e suite (`npx playwright test`) | ✅ 25/25. Also `npm test` 16/16, `test:db` passed, `test:worker` 36/36 |
| No open S1 or S2 bugs | ✅ 0 open (`bugs.md`: 3 found and fixed) |
| Parity: all must-haves done | ❌ **8 of 20**, feature score 63.2 (`parity.md`). About 10 more become "yes" once the services are connected and checked (estimate: 74.2). Still to do: reframe checked on real footage, Drive/Dropbox import (needs OAuth keys). |
| Rebrand sweep clean (`sweep.py` exit 0) | ✅ clean |
| Store listing (`listing.py`) | ✅ 0 errors (web launch first; no mobile build) |
| Production build | ✅ `next build` passes (run by the e2e web server) |
| Privacy policy and terms live, every processor listed | ⚠️ `/privasi` and `/terma` are live and list all 6 processors. They are **drafts**: the company name, address, email and deletion period are blank, and a lawyer has not checked them (PDPA 2010). |
| Account deletion works | ⚠️ built (`components/account-actions.tsx`), but only runs with Supabase; never run against a real project |
| Favicon, titles, OG image, emails, app icon are yours | ⚠️ titles and emails are yours; **there is no favicon, OG image or icon** (waiting for a logo, see `brand.md`) |
| Cookie banner | not needed: only essential sign-in cookies, and analytics is planned without cookies |

## Production services: your steps, in this order

None of these can be done from here: each needs your account and card. When you have them, tell me "sambung akaun" and I will check each one with you.

1. **Supabase**
   - Create a new project for production (region ap-southeast-1, Singapore) and turn on backups (PITR on a paid plan).
   - Apply the migrations from your own computer: `npx supabase link --project-ref <ref>`, then `npx supabase db push`. Never by hand in the SQL editor.
   - Under Auth → URL Configuration, set the Site URL and redirect `https://<domain>/auth/callback`.
   - For Google: in Google Cloud Console, create an OAuth client. Add `https://<ref>.supabase.co/auth/v1/callback` as a redirect URI and your domain as an origin. Use only email and profile, so no verification review is needed.
2. **Cloudflare R2**
   - Create a bucket and an API token limited to it.
   - Set CORS on the bucket: PUT and GET from `https://<domain>`, allowed header `content-type`, exposed header `ETag` (multipart uploads read it).
   - Brand files live in `ws/<workspace>/brand/`: the server writes the logo, the browser uploads intro/outro there with a signed PUT, and the worker reads brand files only from that folder. Nothing extra to set up.
3. **Payments: Touch 'n Go QR (chosen by the owner) or Stripe (optional, later)**
   - TNG: save your TNG eWallet / DuitNow receive QR as an image in `public/bayar/` (e.g. `qr-tng.png`), and set `TNG_QR_FILE=bayar/qr-tng.png`, `TNG_PAY_NAME` (the name payers see in their app) and `ADMIN_EMAILS` (your sign-in email). The QR is public by design: anyone who opens the payment page sees it and your name.
   - Approve payments at `/admin/bayaran` only after the money shows in your wallet with the same amount and reference. You get an email for each claimed payment once Resend is set up.
   - Check TNG's terms and wallet limits for receiving business payments into your account.
   - The daily cron `/api/cron/pelan-tamat` returns lapsed TNG plans to free.
   - Stripe, if you add it later:
     - Activate the account (business in Malaysia, MYR) and turn on FPX.
     - In live mode, create the 4 prices in `launch/pricing.md`.
     - Add the webhook `https://<domain>/api/webhooks/stripe` with these events: checkout.session.completed, checkout.session.async_payment_succeeded (FPX), customer.subscription.created, customer.subscription.updated, customer.subscription.deleted, invoice.paid, invoice.payment_failed.
     - Make one real purchase and refund it.
4. **Resend:** verify the domain (it shows the SPF and DKIM records), and set `EMAIL_FROM=Klip Melayu <hai@<domain>>`.
5. **Anthropic:** create an API key and choose the model ID for `KLIP_LLM_MODEL`.
6. **Modal:** follow `worker/README.md` → Deploy on Modal, then copy the wake URL into `WORKER_WAKE_URL`.
7. **Secrets you generate yourself:** `openssl rand -hex 32`, once for `CRON_SECRET` and once for `WORKER_SHARED_SECRET`. The second must be the same in Vercel and in Modal.
8. **Vercel**
   - Import the GitHub repository, so `main` goes to production and pull requests get previews.
   - Fill every variable in `.env.example` for Production.
   - Cron jobs are already in `vercel.json` (3 jobs).

## Domain (after you buy it, e.g. `.my` through a MYNIC registrar)

| Record | Name | Value |
| --- | --- | --- |
| A | @ | the IP shown in Vercel → Domains |
| CNAME | www | `cname.vercel-dns.com` |
| TXT / CNAME | as shown by Resend | SPF and DKIM |
| TXT | _dmarc | `v=DMARC1; p=none; rua=mailto:dmarc@<domain>`, then `p=quarantine` once the reports are clean |

Use the apex as the canonical host, and redirect www to it in Vercel. HTTPS is automatic; check the padlock.

## Watch (first week)

- **Errors:** Sentry (Next.js and the Python worker), or Vercel's logs at minimum.
- **Uptime:** a monitor on `/` and on `/api/health` (not built yet), with alerts to your email or phone.
- **Analytics:** Plausible or Vercel Analytics, which need no cookies.
- **Every day:**
  - projects that failed, and their `error`
  - jobs stuck for more than 30 minutes (the sweep cron should clear them)
  - GPU minutes and Claude tokens per source minute, against the margin target in `pricing.md`
- **By hand:**
  - run the core flow on the live site, on a desktop and on your phone
  - run the manual checklist in `test-plan.md`

## Before you say "go", what else is needed

1. The accounts above, plus the manual checklist passed.
2. The ASR bake-off on real Malay audio, with the WER figure written in the FAQ.
3. A name chosen and screened, then the favicon, OG image and logo.
4. The legal pages filled in and checked.
5. Decide whether to launch as a **beta** without speaker-following reframe (centre crop). This works for one person talking to the camera; it fails for two-person podcasts. Without reframe, parity stays below the "shippable" bar. A small beta is still reasonable.
