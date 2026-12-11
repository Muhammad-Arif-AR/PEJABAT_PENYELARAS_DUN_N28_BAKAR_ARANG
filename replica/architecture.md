# Architecture: Malay-first AI clipper (a rebuild of OpusClip's core features)

Inputs: `recon.md`, `features.csv`, `malay-accuracy.md`. Schema: `schema.sql`.
Working name only; the real name comes from /replica-brand.

## Shape in one picture

```
Browser ──► Next.js on Vercel ──► Postgres (Supabase, Singapore)
   │            │    ▲                  ▲
   │ presigned  │    │ Stripe webhook   │ claim_job / progress / results
   ▼ multipart  │    │                  │
Cloudflare R2 ◄─┼────┼──────── Python media worker (Modal: GPU for ASR + reframe, CPU for render)
 (video files)  │    │            ├─ FFmpeg            ├─ ASR engine(s) from the bake-off
                │    │            ├─ face tracking     └─ Claude API (clip picking, correction, titles)
                └─ Resend (email when done)
```

There are two deployables: the web app and one worker image. There is one database, and no microservices.

## Stack

| layer | choice | why |
| --- | --- | --- |
| web | Next.js (App Router) + TypeScript | server actions for most writes, and a Vercel project already exists on this repo |
| styling | Tailwind with tokens from /replica-design | fast and consistent |
| database | Postgres on Supabase, region ap-southeast-1 (Singapore) | managed, with RLS; close to Malaysian users; data stays in the region (PDPA) |
| ORM | Drizzle | typed SQL with no magic; `schema.sql` is the first migration |
| auth | Supabase Auth (Google + email magic link) | the same database and `auth.uid()` for RLS, with nothing extra to run |
| files | Cloudflare R2 | video is heavy and R2 has no egress fees; S3-compatible multipart upload makes uploads resumable |
| payments | Stripe Checkout + Billing in MYR, with card + FPX | FPX is how Malaysians pay online; credit top-ups use one-off Checkout |
| email | Resend | "your clips are ready" and receipts |
| media worker | Python on Modal (GPU functions for ASR and reframe, CPU for FFmpeg render) | GPU billed per second, scales to zero, and FFmpeg / faster-whisper / Mesolitica models need Python anyway |
| queue | `jobs` table in Postgres with `for update skip locked` | one less service; the web app enqueues, pings the Modal endpoint to wake it, and the worker claims |
| ASR | the winner of the bake-off in `malay-accuracy.md` (self-hosted Malaysian Whisper or an API) behind one interface | the engine can be swapped per language without touching anything else |
| LLM | Claude via the Anthropic API: a Sonnet-class model for clip picking and scoring, a Haiku-class model for the correction pass and titles | strong in Malay; model IDs pinned in config, not code |
| hosting | Vercel (web), Modal (worker), Supabase, R2 | all managed and close to zero cost at zero users |
| monitoring | Sentry (web + worker), Modal and Supabase dashboards | a failed render must page someone before the user complains |

## Schema

There are 15 tables. Access is enforced by **row level security** on every table the browser reaches. The worker and webhooks use the service role. The SQL is in `schema.sql`. It was tested on Postgres 16 with a stub of Supabase's `auth` schema:

- credits are taken from the grant that expires soonest
- releasing credits twice is a no-op
- a request with too few credits is refused
- two workers cannot claim the same job
- an outsider sees no projects
- the browser cannot change `credits_used` or `plan`

| table | holds |
| --- | --- |
| profiles | one row per auth user: name, locale (ms/en) |
| workspaces | billing unit: plan, seats, caption defaults (`caption_spelling` baku/sebutan, numbers), learning opt-in |
| workspace_members | who is in which workspace, and their role |
| subscriptions | Stripe customer and subscription mirror |
| credit_grants | each block of credits with its own expiry (plan 60 days, yearly 12 months, top-ups) |
| credit_transactions | hold / capture / release / grant / expire log |
| brand_templates | caption preset, font, colours, logo, intro/outro |
| vocabulary_terms | custom vocabulary with mishearings (the Malay differentiator) |
| projects | one source video: source, settings, status, progress, ASR engine, credits |
| transcripts | raw ASR words and corrected words, each with a stable index, time, confidence, speaker and language |
| clips | start/end, title, description, hashtags, score + breakdown, edits, reframe keyframes |
| exports | renders: format (mp4/xml/srt), resolution, aspect, watermark, file and expiry |
| caption_corrections | opt-in record of words users fixed |
| jobs | the queue |
| stripe_events | webhook idempotency |

Two rules the database enforces, not the UI:

1. **Credits cannot be double-spent.** `hold_credits` locks the workspace row and then takes from grants in expiry order. Two uploads started at the same moment queue behind each other.
2. **A render is not done twice.** A partial unique index on `exports` makes a second "Download" click on an unchanged clip reuse the same render.

## API

All writes go through server actions or route handlers that check membership. Reads in the browser go straight to Supabase under RLS.

### F01 / F02: new project (link or upload)

| method path | does | who | input | output |
| --- | --- | --- | --- | --- |
| POST /api/uploads | start an R2 multipart upload and return presigned part URLs | member | filename, size, mime | upload_id, key, part URLs |
| POST /api/uploads/:id/complete | finish the multipart upload | member | parts + etags | key |
| POST /api/projects/probe | read duration and format from a link or upload (ffprobe on the worker) and estimate credits | member | source_url or key | duration_ms, credits needed, warnings |
| POST /api/projects | create the project, `hold_credits`, enqueue `process_project`, wake the worker | member | source, settings, brand_template_id | project id |
| GET /api/projects/:id/events | Server-Sent Events of status and progress (or Supabase Realtime on `projects`) | member | none | stream |
| POST /api/projects/:id/cancel | cancel the job and release the credits | member | none | ok |

### F03: review and edit

| method path | does | who | input | output |
| --- | --- | --- | --- | --- |
| GET project page (RSC) | clips sorted by score, with signed preview URLs | member | none | page |
| PATCH /api/clips/:id | save edits: trim by word ranges, caption overrides, style, reframe keyframes, aspect | member | partial clip | clip |
| POST /api/clips/:id/corrections | record a fixed word, and grow the vocabulary if the user opted in | member | word_index, wrong, corrected | ok |
| POST /api/clips/:id/preview | re-render a short preview after edits | member | none | preview job id |

### F04: export

| method path | does | who | input | output |
| --- | --- | --- | --- | --- |
| POST /api/exports | create or re-use an export and enqueue `render_export` | member | clip_ids[], format, resolution, aspects[] | export ids |
| GET /api/exports/:id/download | sign a short-lived R2 URL if the export is not expired | member | none | 302 to file |

### F05: brand and vocabulary

| method path | does | who | input | output |
| --- | --- | --- | --- | --- |
| CRUD /api/brand-templates | manage templates; the plan limits the count | member | template | template |
| CRUD /api/vocabulary | manage custom terms; CSV import | member | term, sounds_like[] | term |

### F06: billing

| method path | does | who | input | output |
| --- | --- | --- | --- | --- |
| POST /api/billing/checkout | Stripe Checkout for a plan or a top-up (MYR, card + FPX) | admin | price_id | checkout url |
| POST /api/billing/portal | Stripe customer portal | admin | none | portal url |

### F07: share

| method path | does | who | input | output |
| --- | --- | --- | --- | --- |
| POST /api/projects/:id/share | set visibility and create `share_slug` | member | public bool | url |
| GET /s/:slug | public read-only gallery, served with the service role | anyone | none | page |

### Webhooks in

- `POST /api/webhooks/stripe` handles `checkout.session.completed`, `invoice.paid` (adds a plan grant), `customer.subscription.updated/deleted` (sets plan and seats) and `charge.refunded`. Each event is inserted into `stripe_events` first, and a duplicate is a no-op.
- `POST /api/webhooks/worker` is how the worker reports a stage change, signed with an HMAC secret. The worker writes to the database directly. This route only sends the "ready" email and revalidates pages.

### Webhooks out

None in this slice. A public API and outbound webhooks are "could" items.

### Jobs

| job | trigger | what it does |
| --- | --- | --- |
| process_project | on create | ingest → probe → ASR → vocabulary + LLM correction → pick and score clips → titles and hashtags → reframe keyframes → previews → `capture_credits`; on our failure `release_credits` |
| render_export | on export | FFmpeg: cut by word ranges, crop by keyframes, burn captions in the chosen style, add logo/intro/outro and the watermark if on the free plan, upload to R2 |
| sweep_stuck | Vercel Cron, every 5 min | requeue `running` jobs locked for more than 30 min, and fail them after `max_attempts` |
| expire_credits | Vercel Cron, daily | log expired grants as `expire` transactions |
| free_monthly_grant | Vercel Cron, daily | give free workspaces 60 credits on their monthly anniversary |
| cleanup | Vercel Cron, daily | delete expired export files and abandoned multipart uploads; delete source videos N days after the project is done (a retention setting) |

### The processing pipeline, stage by stage

1. **Ingest.** Copy the source to R2 from a direct URL, Google Drive or Dropbox. Drive and Dropbox go through their official pickers and OAuth. YouTube links are refused; see recon "out of scope".
2. **Probe.** ffprobe reads the duration. Credits = floor(minutes), with a minimum of 1. The hold was placed on create; it is adjusted here if the estimate was off.
3. **ASR.** The engine is chosen by language. The workspace's vocabulary terms are sent as a prompt or keyword boost. The output is words with times, confidence, speaker and language, saved as `raw_words`.
4. **Correction.** The LLM sees words by index, plus the vocabulary and the title. It may only replace words at given indices: no reordering, and no dialect words turned into standard ones. The change is rejected if more than 8% of words change. The result is saved as `words`, with `correction_rate`.
5. **Clip picking.** The LLM reads the transcript in windows and proposes self-contained segments within the length range, steered by the prompt and keywords. Each gets a 0-99 score with hook/flow/value/trend sub-scores. Boundaries snap to sentence ends.
6. **Reframe.** Face and speaker detection on sampled frames (MediaPipe or similar) produces crop keyframes per scene, smoothed.
7. **Previews.** Low-resolution renders so the gallery plays instantly. Final quality renders only on export.

## The parts that bite

- **Time zones:** every time is UTC in the database and shown in the browser's zone. Monthly free grants use the workspace's creation day, in UTC.
- **Idempotency:** Stripe events go through the `stripe_events` table. A plan grant is keyed on `stripe_ref`. Capture and release are no-ops the second time. Export renders are de-duplicated by `edits_hash`.
- **Races:** two uploads spending the same credits (a row lock in `hold_credits`); two workers taking the same job (`skip locked`); a user editing a clip while it renders (the render takes a snapshot of `edits` and stores its hash).
- **File size and long uploads:** multipart upload in 10 MB parts that can resume after a dropped connection. There is a maximum duration per plan, checked at probe time, not after the upload.
- **Cost per minute:** GPU ASR + LLM + render must cost well under what a credit sells for. Log cost per project from day one (worker seconds, LLM tokens) and alert if the average goes above the target.
- **Rate limits:** the LLM and ASR APIs need backoff and a concurrency cap per workspace, so one big upload cannot starve everyone else.
- **Email deliverability:** Resend on your own domain with SPF, DKIM and DMARC set before launch (done in /replica-deploy).
- **Multi-tenancy:** every table carries `workspace_id`, and RLS checks it. The worker always filters by the project's workspace.
- **Privacy (PDPA):** users upload videos of people. Source files are deleted after the retention period, learning from corrections is opt-in, account deletion cascades through the database and removes R2 prefixes, and data is stored in Singapore.
- **Copyright:** uploads only of content the user has rights to (in the terms), no YouTube downloading, and a takedown contact.

## Build order

1. **Vertical slice (ugly, end to end).**
   - Screens: S02 sign up, S03 dashboard, S04 settings (language + aspect only), S05 processing, S06 gallery, S09 download MP4.
   - Tables: profiles, workspaces, workspace_members, projects, transcripts, clips, exports, jobs, credit_grants, credit_transactions.
   - Routes: uploads, projects, project events, exports, download.
   - Worker: ingest → ASR with **one** engine → LLM clip picking → plain burned-in captions → 9:16 centre crop → render.
   - Done when a 20-minute Malay talk becomes 5 downloadable captioned clips, and the credits move correctly.
2. **The Malay differentiator.** Run the bake-off (`asr-eval/wer.py`), wire the winning engine(s), add vocabulary_terms + the correction pass + the baku/sebutan setting, and report WER per category on the test set.
3. **Must-haves by area.**
   - Editor: S07 detail with the score breakdown, and S08 with the transcript trim, caption edits, style presets and manual crop.
   - Reframe: speaker tracking.
   - Billing: S11 and Stripe in MYR with FPX, top-ups and watermarks on the free plan.
   - Import: Google Drive and Dropbox.
   - Email when processing is done.
4. **Should-haves.**
   - Brand templates (S10).
   - Prompt, keywords and genre.
   - Multi-aspect export, XML and SRT export.
   - Underlined low-confidence words, and per-segment language for Manglish.
   - Learning from corrections.
   - Share links (S13).
   - Expiring download links on the free plan.
5. **Could-haves.** Multimodal clipping for videos with little speech, a timeline editor, teams, collections, publishing to TikTok, YouTube and Instagram through their official APIs, and a public API.
6. **Fixes from /replica-entrepreneur.** Once it has run.
