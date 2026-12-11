# Recon map: OpusClip (web)

Scope: the core loop only. A long video goes in, AI-picked short clips with captions and a 9:16 reframe come out, and the user edits and exports them. Publishing, the timeline editor, B-roll and teams are out of this slice.
For: a product to sell (SaaS for creators and agencies; a Malaysian / Bahasa Melayu angle is the obvious gap to test in /replica-entrepreneur)
Date: 2026-12-07

Method: public sources only (marketing site, help center listings, pricing, public API docs as indexed by search). I could not fetch help.opus.pro directly from this session; the host does not resolve here, so API field names below come from search snippets and are marked medium confidence. I did not use the user's own OpusClip account or connector. I could not read OpusClip's full Terms of Service; check them before driving your own account for recon, and stay on public sources until then.

## Sources

| # | source | URL | notes |
| --- | --- | --- | --- |
| 1 | marketing site | https://www.opus.pro/home | core loop in their words, "#1 AI video clipping tool" |
| 2 | help center | https://help.opus.pro/ | not fetchable from this session; read in a browser |
| 3 | help: ClipAnything | https://help.opus.pro/docs/article/9947095-clip-anything | multimodal clipping: visual, audio, sentiment cues; each scene rated for virality |
| 4 | ClipAnything page | https://www.opus.pro/de-de/clipanything | AI Reframe to 9:16, 1:1, 16:9 |
| 5 | pricing | https://opus.pro/pricing | Free / Starter $15 / Pro $29 / Business |
| 6 | Pro plan blog | https://www.opus.pro/blog/introducing-opusclip-pro-plan-more-features-more-credits-same-price | what Pro adds |
| 7 | pricing guide (3rd party) | https://www.castmagic.io/blog/opus-clip-pricing | credits = minutes, expiry rules |
| 8 | pricing guide (3rd party) | https://creatify.ai/blog/opusclip-pricing-plans-and-what-you-ll-actually-pay-in-2026 | cross-check |
| 9 | API overview | https://help.opus.pro/api-reference/overview | data model, almost for free |
| 10 | API: create project | https://help.opus.pro/api-reference/endpoints/create-project | POST /api/clip-projects |
| 11 | API: get clips | https://help.opus.pro/api-reference/endpoints/get-clips | clip object |
| 12 | API: upload + create | https://help.opus.pro/api-reference/endpoints/upload-video-create-project | resumable upload link flow |
| 13 | API: v2 clip API | https://help.opus.pro/api-reference/v2/clip-api | GET /api/clip-projects/{id} |
| 14 | review (3rd party) | https://shotkit.com/opus-clip-review-ai-viral-shorts/ | flows as a user sees them |
| 15 | review (3rd party) | https://thecmo.com/nb/tools/opusclip-anmeldelse-fordeler-ulemper-funksjoner-og-priser/ | score used to triage clips |
| 16 | blog: clipping techniques | https://www.opus.pro/blog/video-clipping-techniques | score 0-99 from hook, flow, value, trend; captions 20+ languages |

To fill in by hand before /replica-build: the app store-style screenshots of every screen (a public walkthrough video is the best source), into `replica/screens/S01.png` and so on.

## Core loop

Paste or upload one long video, get back a ranked set of ready-to-post vertical clips with captions, then tweak and download the best ones.

## Screens

| ID | screen | route / how to reach | purpose | key components | states seen |
| --- | --- | --- | --- | --- | --- |
| S01 | Landing | / | pitch + "paste a link / upload" hero that starts sign-up | hero input, CTA, logo strip, pricing teaser | default |
| S02 | Sign up / log in | /signup, /login | account | Google button, email form | default, error, loading |
| S03 | Dashboard (projects) | /dashboard | home: start a project, see past ones | import bar (link + upload), project cards, credits badge | empty, processing, filled, out of credits |
| S04 | Project settings | after a link or file is chosen | tell the AI what to make | clip model, genre, clip length range, timeframe slider, language, aspect ratio, prompt/keywords, brand template picker, credit estimate | default, insufficient credits, invalid link |
| S05 | Processing | /project/:id while running | wait | progress bar, stage label, ETA, "we'll email you" | queued, transcribing, clipping, rendering, failed |
| S06 | Clips gallery | /project/:id | triage the results | clip cards (preview, score, title, duration), sort/filter, bulk select, export all | filled, no clips found, partial failure |
| S07 | Clip detail | click a clip | judge one clip | player, score + hook/flow/value/trend breakdown, title, description, hashtags (copy), transcript | default |
| S08 | Clip editor | "Edit" on a clip | fix it | text-based transcript editing (delete words = trim), caption style presets, caption word/timing edit, emoji/highlight, reframe crop per scene, aspect switch, undo | default, saving, re-rendering, error |
| S09 | Export modal | "Download" / "Export" | get the file | resolution, format (MP4 / XML), aspect ratios, watermark note | rendering, ready, expired link |
| S10 | Brand templates | /brand-templates | save a reusable look | caption style, font, colours, logo upload, position, intro/outro | empty, filled, plan limit reached |
| S11 | Billing / plans | /pricing, /billing | pay | plan cards, monthly/yearly toggle, credits balance + expiry, top-up | free, trial, paid, past due |
| S12 | Account settings | /settings | profile, language, delete account | forms | default |
| S13 | Shared project | public link | let a client or teammate view clips | read-only gallery | public, private (404) |

## Flows

```
F01 New user gets first clips from a link
    S01 -> S02 -> S03 -> S04 -> S05 -> S06
    happy path clicks: about 5 (paste, sign up with Google, confirm settings, wait, open project)
    edge: link not public, link not a video, video longer than plan allows,
          not enough credits, language not detected, processing fails midway

F02 Upload a file from the computer
    S03 -> (file picker) -> S04 -> S05 -> S06
    happy path clicks: 4
    edge: huge file / slow connection (resume), unsupported codec, tab closed during upload

F03 Pick and fix the best clip
    S06 -> S07 -> S08 -> S09
    happy path clicks: 4-6
    edge: speaker off-centre after reframe, caption typo, clip starts mid-sentence

F04 Export several clips
    S06 (multi-select) -> S09
    happy path clicks: 3
    edge: free plan watermark, download link expired, one render fails

F05 Make and apply a brand template
    S10 -> S04 (template picker) or S08 (apply to clip)
    happy path clicks: 6
    edge: plan template limit, logo too large / wrong format

F06 Run out of credits and upgrade
    S04 (insufficient) -> S11 -> Stripe Checkout -> S04
    happy path clicks: 4
    edge: card declined, credits expire (60 days monthly), downgrade with unused credits

F07 Share a project
    S06 -> share toggle -> S13
    happy path clicks: 2
```

Number to beat: link to first downloadable clip in about 5 clicks plus processing time.

## Components

| component | variants | states | used on |
| --- | --- | --- | --- |
| Button | primary, secondary, ghost, danger | default, hover, focus, disabled, loading | all |
| Import bar | link input, upload drop zone | empty, valid link, invalid, uploading (progress) | S01, S03 |
| Credits badge | inline, with tooltip | normal, low, zero | S03, S04, S11 |
| Project card | thumbnail + title + status | processing, ready, failed | S03 |
| Clip card | preview, score pill, title, duration, checkbox | default, hover-playing, selected | S06 |
| Score pill / breakdown | compact, detailed (4 bars) | colour by band | S06, S07 |
| Video player | inline, editor | loading, playing, paused, error | S07, S08, S13 |
| Settings form | select, range slider, timeframe slider, textarea | default, error | S04 |
| Transcript editor | word chips, selectable ranges | selected, deleted (struck), active word | S08 |
| Caption style picker | preset grid | selected | S08, S10 |
| Crop / reframe overlay | per scene | dragging, auto, manual | S08 |
| Progress bar | determinate, stage labels | running, failed | S05, S09 |
| Modal | export, confirm, upgrade | open, closing | S06, S09, S04 |
| Toast | success, error, info | auto-dismiss | all |
| Plan card | free, starter, pro, business | current, recommended | S11 |
| Top nav / side nav | logged in, logged out | active item | all |

## Inferred data model

```
User         id, email, name, avatar_url, locale, created_at
             evidence: S02, S12
             confidence: high

Workspace    id, owner_id, name, plan (free | starter | pro | business), seats
             evidence: pricing (Pro adds 2 seats), S11
             confidence: medium

CreditLedger id, workspace_id, delta (+grant / -usage), reason (plan_grant | topup | project | refund),
             project_id?, expires_at, created_at
             evidence: pricing (1 credit = 1 min, round down, min 1; monthly credits expire in 60 days,
             yearly in 12 months)
             confidence: high (rules), guess (ledger shape)

Project      id, workspace_id, source_type (upload | url), source_url, storage_key, title,
             duration_s, language, status (queued | transcribing | clipping | rendering | done | failed),
             settings json {clip_model, genre, min_len_s, max_len_s, range_start_s, range_end_s,
             aspect_ratio, prompt, keywords, brand_template_id}, visibility (private | public),
             credits_used, created_at
             evidence: S04 fields, API POST /api/clip-projects (videoUrl, brand template, curation pref,
             renderPref layout), API update-visibility
             confidence: high (fields exist), medium (names)

Transcript   project_id, language, words json [{text, start_ms, end_ms, speaker}]
             evidence: text-based editing in S08, captions with timing
             confidence: medium

Clip         id, project_id, start_ms, end_ms, title, description, hashtags[], score (0-99),
             score_breakdown {hook, flow, value, trend}, caption_style json, edits json
             (deleted word ranges, caption overrides), reframe json (per-scene crop keyframes),
             aspect_ratio, status (ready | rendering | failed), preview_url, created_at
             evidence: S06, S07, S08, blog (score 0-99 from hook/flow/value/trend), API get-clips
             confidence: high (concepts), medium (names)

BrandTemplate id, workspace_id, name, caption_preset, font, colours, logo_url, logo_position,
             intro_url, outro_url
             evidence: S10, pricing (Pro: 2 brand templates)
             confidence: medium

Export       id, clip_id, format (mp4 | xml), resolution, aspect_ratio, watermark bool,
             file_url, expires_at, status
             evidence: S09, free plan 3-day download window, XML export help
             confidence: medium

Subscription id, workspace_id, stripe_customer_id, stripe_subscription_id, plan, interval
             (month | year), status, current_period_end
             evidence: S11
             confidence: guess (standard Stripe shape)
```

Relationships: User n-n Workspace (via membership), Workspace 1-n Project, Project 1-1 Transcript, Project 1-n Clip, Clip 1-n Export, Workspace 1-n BrandTemplate, Workspace 1-n CreditLedger, Workspace 1-1 Subscription.

## Feature matrix

See `features.csv`. Must: 24, should: 13, could: 8, skip: 4. Bahasa Melayu accuracy is the differentiator: see `malay-accuracy.md`.

## Out of scope (cannot or should not be cloned)

- **YouTube link import.** YouTube's terms forbid downloading videos, so a sellable product should take uploads, direct file links and cloud drives, plus a creator's own channel through the official YouTube API.
- **Their virality model and its training data.** Build your own scoring (LLM over the transcript plus simple signals) and say plainly that it is an estimate.
- **Their stock B-roll library, caption template designs, name and brand.**
- **Their user base and social proof** (creator logos, "used by N million").

## Size

Screens 13, flows 7, entities 9. Hard parts:

1. **The clipping brain:** transcription with word timestamps (good Bahasa Melayu and code-switched Manglish is the differentiator), then an LLM that picks self-contained moments with a strong hook, and scores them.
2. **Reframe:** face and speaker tracking to crop 16:9 to 9:16 smoothly, with manual per-scene correction.
3. **The render pipeline:** FFmpeg jobs that burn in animated captions, crop and encode. They run on a queue of workers, with GPU/CPU cost per minute that must stay under what a credit sells for.
4. Resumable large uploads, and credit accounting that never double-charges a failed job.

Size: **L** (a quarter) for the must rows. The should rows push it towards XL; ship the musts first.
