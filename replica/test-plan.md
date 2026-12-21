# Test plan: Klip Melayu

This plan covers the flows F01–F07 from `recon.md`.

**Automated:** Playwright specs in `e2e/` (`npm run test:e2e`). They run against a production build in demo mode, with the fake data layer, and need no accounts.

**Every automated test fails on:**
- a console error
- any 5xx response
- an axe WCAG 2.1 AA violation, on the screens that are scanned

**Other suites:**
- `npm test`: unit tests for credits, vocabulary, editor rules, spelling, signing and Stripe webhooks.
- `npm run test:db`: access rules on a real Postgres.
- `npm run test:worker`: the media worker with real FFmpeg.

**Status key:**
- ✅ automated and passing
- 🟦 covered by another suite (named in the row)
- ✋ manual, needs a real account
- ⛔ not built yet

## F01 First clips from a link

| ID | Case | Status |
| --- | --- | --- |
| F01-H1 | Paste a link, enter the duration and title, then Jana klip. Credits are held, the stages show, the gallery appears and the credits are used. Axe scans 3 screens. | ✅ |
| F01-H2 | Process only part of the video: an invalid range is refused; a 10–15 minute range costs 5 credits. | ✅ (and `test:worker`: only the range is transcribed and charged) |
| F01-H3 | Genre hint: 6 choices, "auto" by default; the choice is saved, and the worker adds its guidance line to the prompt. | ✅ e2e, plus `npm test` (genre) and `test:worker` |
| F01-E1 | A YouTube link is refused before anything is spent. | ✅ |
| F01-E2 | Not enough credits: the message says how many are missing, there is a "Tambah kredit" link, and the button is off. | ✅ (BUG-001) |
| F01-E3 | Cancel during processing returns the credits. | ✅ |
| F01-E4 | Double-clicking submit creates one project and charges once. | ✅ |
| F01-E5 | At 390 px width, 7 screens have no sideways scroll. | ✅ |
| F01-E6 | A failed project shows why, and that the credits were returned. | ✅ |
| F01-E7 | A second user's projects are invisible. | 🟦 `test:db` (RLS) |
| F01-E8 | Refresh mid-processing: the status is read from the server. | 🟦 F01-H1 reloads until done |
| F01-E9 | Real ASR on Malay audio: accuracy against the reference set. | ✋ needs the test set (`malay-accuracy.md`) |
| F01-N1 | A project that does not exist returns a 404 page. | ✅ |
| F01-N2 | The worker fails three times: the project fails and the credits are refunded. | 🟦 `test:worker` |

## F02 Upload a file

| ID | Case | Status |
| --- | --- | --- |
| F02-H1 | Choose a 3 s MP4: the duration is read in the browser and 1 credit (the minimum) is held. | ✅ |
| F02-E1 | A file that is not a video: the duration is asked for by hand. | ✅ |
| F02-E2 | Upload of a real 2 GB file to R2 (multipart). | ✋ needs R2 |

## F03 Pick and fix the best clip

| ID | Case | Status |
| --- | --- | --- |
| F03-H1 | Clip detail shows the score breakdown, the disclaimer and a copy button. Axe scan. | ✅ |
| F03-H2 | Fix a caption word: it is saved, shown on the clip page and included in the SRT. Axe scan of the editor. | ✅ (BUG-002) |
| F03-E1 | Keyboard only: choose a word and set the start. | ✅ |
| F03-H3 | Framing: set the crop by hand; it is kept after a reload, and switching back to auto works. Axe scan. | ✅ |
| F03-H5 | Caption style: pick a preset and it is kept after a reload. | ✅ |
| F03-H6 | Delete a word: it is gone from the SRT, and "Kembalikan" brings it back. | ✅ (and `test:worker`: the MP4 is shorter by the cut) |
| F03-H7 | Keyword highlight: mark a word or use "Sorot nama & nombor". The mark is kept after a reload and can be cleared. The worker burns it in teal (yellow while spoken), in every preset. Axe scan. | ✅ (and `test:worker`, `npm test` highlight) |
| F03-H8 | Caption timing: move the first word's caption 0.1 s later. The SRT starts at 00:00:00,100, the value is kept after a reload, and "Masa asal" restores it. An end before the start is refused on the page, and Simpan is off. | ✅ (and `test:worker`: the export SRT follows; `npm test` timing, retime) |
| F03-H9 | Per-scene framing: add a scene from a word, set it by hand (90), and it is kept after a reload. Switch it to "follow", then remove it. No sideways scroll at 1280 px. Axe scan. | ✅ (and `test:worker`: a rendered clip switches from left to right at the scene's word) |
| F03-H4 | The crop follows the speaker, and a fixed position from the editor wins. | 🟦 `test:worker` (test_reframe: planner, render, override) |
| F03-N1 | A cut shorter than 5 s is refused by the server. | ✅ |
| F03-N2 | A clip that does not exist returns a 404. | ✅ |
| F03-N3 | A member cannot write the score or preview_key; another workspace's clip is untouched. | 🟦 `test:db` |

## F04 Export several clips

| ID | Case | Status |
| --- | --- | --- |
| F04-H1 | Select 2 clips: the dialog lists both, the SRT downloads, MP4 is off in demo mode, and Esc closes the dialog and returns focus. | ✅ |
| F04-E1 | The export button is off until a clip is selected. | ✅ |
| F04-E2 | The SRT follows the workspace spelling setting (baku). | ✅ (BUG-003) |
| F04-N1 | The export API refuses bad input and demo MP4; an unknown export gives 404. | ✅ |
| F04-H2 | MP4 export renders on the worker and the download link works. | 🟦 `test:worker` and ✋ needs R2 and Modal |
| F04-E3 | The file is kept for as long as the plan allows (free 7, Starter 30, Pro 90 days), and the pricing shows it. | ✅ `test:db` (worker's statement) and `npm test` (mirror) |
| F04-H3 | XML for Premiere/Resolve downloads from the dialog: well-formed xmeml, one cut per kept part. An unknown clip gives 404. | ✅ (and `npm test` xmeml). ✋ import into Premiere and Resolve by hand |
| F04-H4 | MP4 in another shape: the dialog offers 4 choices; the API refuses an unknown shape; the worker renders 1:1 and 16:9 from a 9:16 clip. | ✅ e2e (UI, API), `test:worker` (render). ✋ needs R2 |

## F05 Brand template, vocabulary and caption spelling

| ID | Case | Status |
| --- | --- | --- |
| F05-H1 | Vocabulary: add a term with an accent and an apostrophe, refuse a duplicate that differs only in case, import a CSV (1 added, 1 already there), delete. | ✅ |
| F05-E1 | The spelling choice (baku / sebutan) is saved and stays after a reload. | ✅ |
| F05-E2 | Vocabulary "sounds like" fixes reach the transcript. | 🟦 `test:worker` (test_vocabulary_*) |
| F05-H2 | Brand template (`f10-brand.spec.ts` F10-H1): pick the Anton caption font (the preview loads the same file the worker uses), set the highlight colour, upload a PNG logo, pick the bottom-left corner; all three stay after a reload and show in the 9:16 preview; removing the logo removes it. Axe scan. | ✅ |
| F05-N1 | Brand template (F10-N1): a file named .png that is really SVG is refused ("Logo mesti fail PNG atau JPEG."); type comes from the bytes. | ✅ and `npm test` (brand) |
| F05-E3 | The colour and logo reach the MP4; a logo key outside the workspace's own brand folder is ignored; a member cannot write brand_templates directly. | 🟦 `test:worker` (test_brand_*, test_export_carries_the_brand_logo_*, test_libass_finds_every_caption_font_by_name) and `test:db` |
| F05-E4 | Intro and outro in demo mode (F10-E1): the section shows, the file inputs are off with "Perlu storan fail (R2) disambung dahulu.", and the signing route answers 503. Keys are checked by `isBumperKey` (`npm test`). | ✅ |
| F05-E5 | The worker joins the intro (cut to 10 s, letterboxed, silence added) and outro to the clip, skips a file that is not video, and ignores another workspace's key. | 🟦 `test:worker` (test_media, test_export_joins_the_brand_intro_*) |
| F05-H3 | Real export with a logo uploaded to R2: logo visible in the chosen corner, watermark moved out of its way. | ✋ needs R2 and the worker |
| F05-H4 | With R2: upload a 15 s phone video as intro and a short MOV as outro; both preview on /jenama; an MP4 export starts with the first 10 s of the intro and ends with the outro; "Buang intro" removes it from the next export. | ✋ needs R2 and the worker |

## F06 Run out of credits and upgrade

| ID | Case | Status |
| --- | --- | --- |
| F06-H1 | The billing page shows the plan and the balance in minutes. Axe scan. | ✅ |
| F06-N1 | The checkout API refuses when Stripe is not configured or the user is not signed in. | ✅ |
| F06-H2 | Pay with test card 4242 4242 4242 4242: the webhook adds credits once, even when Stripe retries it. | 🟦 `npm test` (stripe-webhook) and ✋ needs Stripe test mode |
| F06-E1 | The plan ends (subscription deleted): the workspace drops to free, and its projects, clips and exports stay readable and editable. | ✅ `npm test` (stripe-webhook) and `test:db` |
| F06-N2 | Card declined with 4000 0000 0000 0002: no credits, and a clear message. | ✋ needs Stripe test mode |
| F06-H3 | TNG QR (`f06-tng.spec.ts`): four packages; a top-up opens its QR page (amount, unique KM- reference, recipient name, QR with alt text); a too-short transaction number is refused; "Saya sudah bayar" moves it to "Menunggu pengesahan"; the admin page lists it, refuses a rejection without a reason, and approval adds exactly 100 credits. Axe on each screen. | ✅ |
| F06-E3 | Cancel a pending payment; another workspace's payment id is a 404. | ✅ |
| F06-E4 | Approval grants once (a second approve does nothing), a rejected payment cannot be approved, a renewal adds to the time left, a lapsed TNG plan returns to free, and members can read but not write or approve their payments. | 🟦 `test:db` and `npm test` (manual-pay) |
| F06-H4 | Real TNG: pay RM1 test (temporarily change a price), see the transfer note carry the reference, approve, check credits and "sehingga" date; the email to ADMIN_EMAILS arrives. | ✋ needs Supabase, Resend and a real QR |

## F07 Share a project

| ID | Case | Status |
| --- | --- | --- |
| F07-H1 | Share a done project: the link opens a read-only gallery for a visitor with no session. It has no credits, file name or edit/export controls, and it is marked noindex. Axe scan on both pages. | ✅ |
| F07-N1 | Stop sharing: the old link returns 404. Sharing again gives a new link. | ✅ |
| F07-N2 | A made-up or malformed slug returns 404, with no 5xx. | ✅ |
| F07-E1 | A project that is not done has no share control, and the server refuses it too. | ✅ |
| F07-E2 | Second user's data: the public lookup uses the service role and returns only projects that are public and done, through the SharedProject shape. | 🟦 code review. ✋ check with two real accounts

## Landing

| ID | Case | Status |
| --- | --- | --- |
| L-H1 | The landing page renders. Axe scan. | ✅ |

## Manual checklist, once the accounts exist

1. Sign up with email: the confirmation email arrives from Resend, and the link signs you in.
2. Upload a real Malay video of 10–20 minutes:
   - the clips arrive
   - the captions match the speech
   - names from the vocabulary are spelt right
3. Export an MP4 and play it on a phone: the captions are readable, the watermark shows on the free plan, and the sound is in sync.
4. Stripe test mode:
   - upgrade with card 4242: the credits show within a few seconds
   - card 4000 0000 0000 0002 is refused, and no credits are added
5. Cancel the subscription in the customer portal: the plan drops at the end of the period.
6. Sign in from a second account: the first account's projects are not visible, and their links return 404.

## Last run

Run on 2026-12-08:
- e2e: 24/24 passed, and 48/48 with `--repeat-each=2`.
- unit: 16/16.
- db: passed.
- worker: 36/36.
