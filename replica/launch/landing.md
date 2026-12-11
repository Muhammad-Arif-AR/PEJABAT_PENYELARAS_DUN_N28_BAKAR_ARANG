# Landing page (built: `app/page.tsx`, `components/pricing-table.tsx`)

| Section | Content | Grounded in |
| --- | --- | --- |
| Hero | "Klip pendek daripada video panjang, dengan kapsyen Melayu yang mengeja nama anda dengan betul." One line saying who it is for. "Cuba percuma" plus a demo link. Note: 60 minutes free, no card. | angle option 1 (`fixes.md`) |
| Problem | Auto captions get names, places and local terms wrong; the cost of credits is often only clear afterwards. Paraphrased, with no reviewer quotes. | premise, plus the search lead on credits |
| How it works | upload → best moments picked → check, fix, export | F01–F04 |
| Features | vocabulary, baku/sebutan spelling, words to check marked, cost shown up front, ringgit and FPX | fix plan rows 2–5 |
| Pricing | three tiers plus top-up (`pricing.md`) | |
| FAQ | YouTube, Malay accuracy, credits, privacy, code-switching | real objections |
| Final call to action | "Cuba dengan satu video anda sendiri" | |
| Footer | Privasi, Terma (drafts, see `launch-plan.md`) | |

## What changed from the earlier landing page

The earlier hero said the captions "faham loghat dan Manglish" (understand dialects and Manglish). That has not been measured, so it was removed. The FAQ now says plainly that accuracy is being measured and the figures will be published.

## Checks

- **Proof section:** none, on purpose. There are no users yet, and no made-up numbers, logos or testimonials. Add real beta users' words, with their written permission, after launch.
- **Contrast:** the page uses only tokens, and `contrast.py` reports 0 failures. The e2e axe scan on `/` passes, as does the 390 px no-overflow check.
- **Product screenshot in the hero:** not added yet. Take one from the real gallery once real clips exist. A demo transcript is not a real product shot.
