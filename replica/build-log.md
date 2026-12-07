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
| S06 Clips gallery | 2026-12-07 | partial | video previews (worker) | |
| S07 Clip detail | 2026-12-07 | partial | video player | |
| S08 Clip editor | 2026-12-07 | stub | everything; the biggest screen after the worker | |
| S09 Export | 2026-12-07 | partial | SRT works; MP4 needs the render worker | |
| S10 Brand templates + vocabulary | 2026-12-07 | stub | | |
| S11 Billing | 2026-12-07 | partial | plan and balance shown; Stripe Checkout with card + FPX in /replica-backend | |
| S12 Settings | 2026-12-07 | stub | | |
| S13 Shared project | 2026-12-07 | stub | | |

Known limits of the demo:

- The fake store lives in server memory. On Vercel, a new project can vanish when a request lands on another instance. The seed projects always show.
- Clips come from an invented demo transcript, not from the uploaded video. The app says this in a banner.

The honest size note: the screens were the small part. The real product is the media worker (ASR, LLM clip picking, reframe, FFmpeg render), which is not started. It is the next big piece, together with the backend.
