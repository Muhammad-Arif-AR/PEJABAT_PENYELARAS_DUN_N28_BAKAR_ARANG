# Parity report: Klip Melayu vs OpusClip

Date: 2026-12-08. Build: branch `claude/replica-skill-install-qx2xhn`.

## Summary

| | Score |
| --- | --- |
| Feature parity (today) | **64.4 / 100**. Must-haves done: 8 of 20 |
| Feature parity once the accounts are connected and checked | **76.5 / 100** (estimate). Must-haves done: 15 of 20 |
| Layout score per screen | **not measured**: there are no screenshots of the original (see below) |
| Open S1 / S2 bugs | 0 / 0 (`bugs.md`) |

How the score grew on 2026-12-08:

| Score | Change |
| --- | --- |
| 40.8 | Starting point |
| 49.4 | Reframe, caption presets, time range, word cuts |
| 55.2 | Share by public link, genre hint, export expiry by plan |
| 56.3 | Keyword highlight |
| 58.0 | Caption timing edit, which completes the "Edit caption words and timing" must-have |
| 59.8 | Per-scene crop correction (must-have) |
| 63.2 | XML export for Premiere/Resolve; MP4 in another aspect ratio (partial until R2) |
| 64.4 | Brand template: highlight colour and logo on exports, then caption font and intro/outro (partial until R2) |

**Verdict: not shippable yet.** 12 must-haves are not "yes".

### Why the score is low: many items are built but not yet run on real services

Ten must-haves are counted as "partial" only because they cannot run here without the user's accounts. The code and tests for each are done:
- sign-up
- R2 upload
- ASR
- clip picking
- scores
- titles
- status email
- gallery previews
- MP4 render
- Stripe

Once each is run against the real service and works, it becomes "yes". The 76.5 figure assumes all ten pass, plus the multi-aspect export and the brand template (intro/outro upload). It is an estimate, not a result.

Even then, these must-haves still need work:
1. **Auto reframe that follows the speaker** (partial). Face tracking is built; it still needs checking on real footage.
2. **Import from Google Drive / Dropbox** (partial: direct links only). This needs the user's OAuth app keys.

Done today:
- caption style presets
- time range
- word cuts in the render
- caption timing edit
- per-scene crop correction

## Layout diff

`replica/screens/` is empty: no screenshots of OpusClip were taken. The original is behind a sign-up, and the skill forbids scripting the original's servers. If the user wants a layout score:

1. Sign in to your OpusClip account by hand.
2. Take screenshots at 1440×900 and 390×844 of S03 (import), S04 (settings), S06 (gallery), S07 (clip) and S08 (editor). Name them `S06.png` and so on, and put them in `replica/screens/`.
3. Run `python3 imgdiff.py replica/screens/S06.png replica/clone-screens/S06.png --json > replica/diffs/S06.json`.

The clone's screenshots are already in `replica/clone-screens/` (18 images). Layout is a secondary score: colours and look will differ on purpose after `/replica-brand`.

## Behaviour diff

| Flow | Original does | Clone does | Fix or keep |
| --- | --- | --- | --- |
| F01 link to clips | About 5 clicks: paste, Google sign-up, confirm, wait, open | About 3–4 clicks: paste, Jana klip, open. The duration is asked for only when it cannot be read from the link | keep (fewer clicks) |
| F01 YouTube link | Accepts YouTube links | Refuses, explains why, and suggests uploading the file | keep (YouTube terms) |
| F01 short of credits | Upgrade wall when processing starts | Cost and balance shown before submit, the button is off, and the message says how many credits are missing, with a link (BUG-001 fixed) | keep |
| F01 cancel | Not clearly offered | Cancel while processing, credits returned at once | keep |
| F01 failure | Generic error | Reason in Malay and "Kredit telah dipulangkan" | keep |
| F03 caption fix | Edit captions in the timeline editor | Click a word in the transcript to fix it, set its caption start/end, or highlight it as a keyword. Words below 0.7 confidence are underlined. Changes carry to the SRT and the MP4 | keep |
| F03 trim | Delete words in the transcript | Set start/end on a word (5–180 s, checked). Deleted words are cut from the SRT and the MP4 | keep |
| F03 reframe | Follows the speaker, with manual correction | Face tracking with hold and cut. Manual framing for the clip start and for up to 20 scenes, each one set or following | keep; check on real footage |
| F04 export | Multi-select, render queue, link expires on the free plan | Multi-select, SRT at once, MP4 rendered by the worker. Files are kept 7/30/90 days by plan, and re-rendering is free | keep |
| F05 brand | Brand template (font, colour, logo, intro/outro) | Caption font (4 open-licence fonts), highlight colour, a PNG/JPEG logo in a chosen corner, and intro/outro clips joined to every MP4. Intro/outro upload is not yet checked against R2. Also a vocabulary of proper names and a baku/sebutan spelling setting, which the original does not have | keep; check intro/outro upload with R2 |
| F06 upgrade | Stripe in USD | Stripe in MYR with FPX top-ups (code ready, needs keys) | keep |
| F07 share | Public link | Unguessable read-only link, noindex, can be turned off | keep |
| Malay | Generic transcription, no Malay spelling choice | Vocabulary, a guarded LLM correction pass, baku/sebutan spelling, words to check marked | **advantage; must be measured on real Malay audio** |

## Top five to build next

1. **Connect the accounts and run the manual checklist** (`test-plan.md`). This turns up to 10 partials into yes, at little coding cost.
2. **Malay ASR bake-off** on 40–60 real Malay clips (`malay-accuracy.md`). This proves the main selling point with numbers.
3. **Check reframe on real footage** (Haar misses profile faces; a better detector may be needed).
4. **Google Drive / Dropbox import** through their official pickers, once the user has OAuth app keys.
5. **Templates of caption style per brand** (could): a default caption look for new clips.

---

Raw output of `parity.py --markdown`:

## Parity: 64.4 / 100

features 64.4  (37 counted, must-haves 8 of 20 done)

Not shippable yet: 12 must-have features are not done.

## By area, weakest first
- team                           0.0  (1 features)
- publishing                     0.0  (1 features)
- api                            0.0  (1 features)
- clips                         37.5  (2 features)
- onboarding                    50.0  (1 features)
- brand                         50.0  (1 features)
- processing                    57.5  (8 features)
- editor                        69.0  (9 features)
- export                        72.2  (4 features)
- import                        75.0  (4 features)
- billing                       77.3  (4 features)
- sharing                      100.0  (1 features)

## Missing, in build order
- [must] billing: Paid plans with Stripe and credit top-ups, partial  (checkout, portal, idempotent webhook, MYR + FPX top-ups built and unit-tested; needs Stripe keys)
- [must] clips: Clips gallery sorted by score with preview player, partial  (sort, select, export; low-res previews rendered by the worker play on hover; needs R2)
- [must] editor: Auto reframe that follows the speaker, partial  (worker reframe.py: face detection 2x/s, holds still and cuts after ~1 s; checked on a synthetic moving face; not yet on real footage; Haar misses profile faces)
- [must] export: Render and download MP4 (1080p), partial  (worker renders 720p/1080p/4k; export button polls and downloads through a 5-min signed link; renders re-used; not yet run against R2)
- [must] import: Import from a direct video URL or cloud drive (Google Drive/Dropbox), partial  (official APIs only; direct links validated and duration probed; Drive/Dropbox not yet)
- [must] import: Upload a video file from the computer (resumable), partial  (large files; resumable upload to object storage; S04 reads the file duration in the browser; real R2 multipart upload comes with the backend; R2 multipart upload built; needs R2 keys)
- [must] onboarding: Sign up with email or Google, partial  (built: Google + email link via Supabase Auth; not yet connected to a project)
- [must] processing: AI picks the best moments into short clips, partial  (worker built: Claude picks sentence-aligned clips in 15-min windows; lengths checked, overlaps removed; tested with a stand-in model; needs ANTHROPIC_API_KEY)
- [must] processing: Auto title + description + hashtags per clip, partial  (written by the LLM in the worker; shown with copy button)
- [must] processing: Automatic transcription with word timestamps, partial  (worker built: faster-whisper with word timestamps, model set by env, engine pluggable for the bake-off winner; not yet run on real Malay audio (no GPU or model download here); targets in malay-accuracy.md)
- [must] processing: Processing status with progress and email when done, partial  (worker moves real stages + progress, notifies the web app (signed) which emails via Resend; cancel stops the worker and refunds)
- [must] processing: Virality score per clip (0-99) with breakdown hook/flow/value/trend, partial  (own scoring (weighted hook/flow/value/trend from the LLM), not their model; UI done (S06, S07))
- [should] editor: Captions in 20+ languages / translation, no
- [should] billing: Watermark on free exports, partial  (burned in on free-plan exports)
- [should] brand: Brand template: caption style; font; colours; logo; intro/outro, partial  (original gates count by plan; clone: caption font (4 OFL fonts) + highlight colour + logo in a chosen corner + intro/outro (first 10 s each) on every MP4. Partial until checked with R2: intro/outro upload goes straight to storage)
- [should] editor: Emoji and keyword highlight in captions, partial  (keywords done: S08 Sorot / Sorot nama & nombor (vocabulary terms + numbers), burned in teal by the worker; emoji not built (libass cannot draw colour emoji; would need an overlay renderer))
- [should] export: Multiple aspect ratio exports of one clip, partial  (export dialog "Bentuk video MP4": the same clip at 9:16, 1:1 or 16:9 with its framing edits; worker test renders 1:1 and 16:9 from a 9:16 clip; not yet run against R2 (needs keys))
- [could] api: Public API for developers, no
- [could] clips: Collections of clips, no
- [could] editor: AI B-roll insertion, no  (needs licensed or generated footage)
- [could] editor: Timeline editor (layers; text; overlays), no  (out of core slice)
- [could] processing: Multimodal clipping for videos with little speech, no  (original: ClipAnything; hard)
- [could] publishing: Schedule and publish to TikTok / YouTube / Instagram, no  (out of core slice; official APIs + app review)
- [could] team: Team seats and shared workspace, no

## Left out on purpose (not scored)
- Import by YouTube link: YouTube terms forbid downloading; allow only for creators via their own channel through official YouTube API or own file upload; refused with an explanation in the import bar and S04
- Their virality model and training data: proprietary; build own scoring
- Their stock B-roll library: licensed content
- Their caption template designs and brand: design own presets

## Yours, not in the original (not scored)
- Bahasa Melayu accuracy measured on own Malaysian test set (asr-eval/wer.py)
- Custom vocabulary per workspace (names; places; brands)
- LLM correction pass that fixes spelling and names only and keeps timestamps
- Caption spelling choice: ejaan baku or ikut sebutan
- Low-confidence words underlined in the editor
- Per-segment language detection for BM-English code-switching
- Learn from user caption corrections (opt-in)
- Own fine-tuned Malay ASR model
- Projects stay readable after a plan ends (read-only; SRT export)
