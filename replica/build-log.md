# Build log

Milestone 1: vertical slice on a fake data layer (`lib/data/fake.ts`). Same function signatures as the Supabase layer to come, so /replica-backend swaps one import in `lib/data/index.ts`.

Checked end to end in Chromium (production build). The run:

- refused a YouTube link with an explanation
- uploaded a 3:05 test file and read its duration (3 credits)
- held the credits (60 → 57) while processing ran through every stage
- got 5 clips sorted by score
- selected 2 clips, opened the export modal and downloaded an SRT with the right timings
- closed the modal with Esc and opened the clip detail
- showed the failed project state and a 404 for a missing project

There was no horizontal overflow at 390px. The only console error was the expected 404.

| ID | date | status | missing | harder than expected |
| --- | --- | --- | --- | --- |
| S01 Landing | 2026-12-07 | partial | real copy and visuals come after /replica-brand and /replica-launch | |
| S02 Sign up / log in | 2026-12-07 | stub | Supabase Auth (Google + email) in /replica-backend | |
| S03 Dashboard | 2026-12-07 | done (fake data) | project thumbnails need the worker | |
| S04 Project settings | 2026-12-07 | partial | timeframe slider, keywords, genre, brand template picker; real upload to R2; the native file button label follows the browser language | probing duration from a remote link only works when the host allows it; a manual minutes field covers the rest |
| S05 Processing | 2026-12-07 | done (simulated) | email when done; real worker stages | |
| S06 Clips gallery | 2026-12-08 | partial | previews play on hover once the worker and R2 are connected | |
| S07 Clip detail | 2026-12-07 | partial | video player | |
| S08 Clip editor | 2026-12-07 | stub | everything; the biggest screen after the worker | |
| S09 Export | 2026-12-08 | partial | SRT works; MP4 button renders through the worker and downloads by signed link (off in demo) | |
| S10 Brand templates + vocabulary | 2026-12-07 | stub | | |
| S11 Billing | 2026-12-07 | partial | plan and balance shown; Stripe Checkout with card + FPX in /replica-backend | |
| S12 Settings | 2026-12-07 | stub | | |
| S13 Shared project | 2026-12-07 | stub | | |

Known limits of the demo:

- The fake store lives in server memory. On Vercel, a new project can vanish when a request lands on another instance. The seed projects always show.
- Clips come from an invented demo transcript, not from the uploaded video. The app says this in a banner.

The honest size note: the screens were the small part. The real product is the media worker (ASR, LLM clip picking, reframe, FFmpeg render).

## 2026-12-08: media worker

`worker/` holds the Python worker, deployable on Modal. See `worker/README.md` for how it works. It runs the whole pipeline:
- fetch the video
- probe it
- transcribe it
- apply the vocabulary
- run the controlled LLM correction
- pick and score clips over numbered sentences, so clips start and end on whole sentences
- render previews with burned-in captions (Montserrat, active word highlighted, baku/sebutan spelling)
- capture the credits

It also renders MP4/SRT exports, with a watermark on the free plan. Failures we cause are retried with backoff and then refunded. A file the user must fix fails at once and is refunded. A cancel stops the work and charges nothing.

What is proven, and what is not:
- **Proven:** 36 tests pass, including the pipeline end to end against Postgres with the real migrations, and real FFmpeg renders. I also checked a rendered frame by eye: the captions draw, and the highlight follows the spoken word.
- **Not proven:** the speech engine and the LLM are stand-ins in the tests. Hugging Face model downloads are blocked in this environment, and no keys exist yet. The first real run on Malay audio, with real Claude and R2, is the next check. Until the bake-off, the clip and transcript quality is unmeasured.
