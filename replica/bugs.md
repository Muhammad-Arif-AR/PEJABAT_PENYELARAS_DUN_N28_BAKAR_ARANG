# Bugs

Severity:
- **S1:** data loss, security, payments, or the core flow blocked.
- **S2:** a feature broken with no workaround.
- **S3:** broken with a workaround, or visibly wrong.
- **S4:** cosmetic.

Open S1: none. Open S2: none.

### BUG-001: no reason shown when credits are short; button simply greyed out

- Severity: S3
- Flow / case: F01 / F01-E2
- Screen: S04 (new project)
- Build: before this fix, Chromium (Playwright), 1280 px

Steps
1. Have a balance of 60 credits.
2. Open /projek/baharu with a link, and enter 500 minutes.

Expected: a message that credits are short, by how many, and a link to add credits.
Actual: "Jana klip" is greyed out with no reason. The "Tambah kredit" link only appeared after a server round trip, which the disabled button prevented.
Evidence: e2e F01-E2 (timed out clicking a disabled button).
Status: fixed in the commit that adds `e2e/`. A line now reads "Kredit tidak cukup: perlu 440 lagi. Tambah kredit".

### BUG-002: editor context words fail colour contrast (WCAG AA)

- Severity: S3
- Flow / case: F03 / F03-H2
- Screen: S08 (caption editor)

Steps
1. Open any clip, then choose Sunting.
2. Run axe.

Expected: no violations.
Actual: `color-contrast` failed on every word outside the clip, styled `text-text-subtle` at 60% opacity.
Evidence: e2e F03-H2 axe output (136 nodes).
Status: fixed in the same commit. Those words now use `text-text-muted`, which passes AA.

### BUG-003: SRT download ignored the workspace's spelling setting

- Severity: S2 (the spelling choice is a headline feature, and nothing fixed it for the SRT)
- Flow / case: F04 / F04-E2
- Screen: S09 (export) and S07 (clip detail)

Steps
1. Settings: Ejaan baku (the default).
2. Download the SRT of a clip that contains "tak".

Expected: "tidak", as in the burned-in MP4 captions from the worker.
Actual: "tak". The web SRT route used the raw transcript, and only the worker applied the spelling rules.
Evidence: e2e F04-E2. A unit test in `lib/spelling.test.ts` mirrors the worker's cases.
Status: fixed in the same commit:
- `lib/spelling.ts` mirrors `worker/klip_worker/spelling.py`.
- The SRT route applies the spelling, then the editor fixes, which win.
- Words are looked up in a `Map`, so a word like "constructor" cannot hit an object prototype key.

## To check (not reproduced as bugs)

- **Line grouping differs.** The web SRT groups up to 5 words / 1.8 s. The worker's captions use 3 words / 22 characters. Both are valid, but an SRT may not line up one-to-one with the burned-in lines. If users mind, use one rule.
- **Real-service paths untested here:** R2 uploads, Stripe checkout, Resend email and real ASR. See the manual checklist in `test-plan.md`.
- **The editor's "deleted words"** (`edits.deleted`) are not cut from the render yet. This is documented in the worker README.
