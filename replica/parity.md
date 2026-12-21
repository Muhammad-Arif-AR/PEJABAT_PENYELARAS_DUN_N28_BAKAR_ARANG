## Parity: 65.5 / 100

features 65.5  (37 counted, must-haves 8 of 20 done)

Not shippable yet: 12 must-have features are not done.

## By area, weakest first
- team                           0.0  (1 features)
- publishing                     0.0  (1 features)
- api                            0.0  (1 features)
- clips                         37.5  (2 features)
- onboarding                    50.0  (1 features)
- brand                         50.0  (1 features)
- processing                    57.5  (8 features)
- export                        72.2  (4 features)
- editor                        73.8  (9 features)
- import                        75.0  (4 features)
- billing                       77.3  (4 features)
- sharing                      100.0  (1 features)

## Missing, in build order
- [must] billing: Paid plans with Stripe and credit top-ups, partial  (TNG/DuitNow QR with owner approval built and tested (demo e2e + db tests; needs Supabase and the owner's QR); Stripe checkout/portal/webhook also built and unit-tested, needs keys)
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
- [should] billing: Watermark on free exports, partial  (burned in on free-plan exports)
- [should] brand: Brand template: caption style; font; colours; logo; intro/outro, partial  (original gates count by plan; clone: caption font (4 OFL fonts) + highlight colour + logo in a chosen corner + intro/outro (first 10 s each) on every MP4. Partial until checked with R2: intro/outro upload goes straight to storage)
- [should] editor: Captions in 20+ languages / translation, partial  (export dialog 'Bahasa kapsyen': 21 languages; worker translates sentence by sentence with Claude and keeps sentence timing (no word highlight); MP4 burned in (Noto fonts for CJK/Tamil/Arabic/Thai, wide lines fitted) or SRT; tested with a stand-in model; needs ANTHROPIC_API_KEY and R2)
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
