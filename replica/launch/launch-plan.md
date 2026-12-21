# Launch plan

Klip Melayu launches as a **web app first**. `listing.json` is ready and linted for when an app ships, but no mobile build exists yet.

## Before launch (blocking)

| # | Task | Who |
| --- | --- | --- |
| 1 | Create the accounts and keys: Supabase, Cloudflare R2, Stripe (MYR + FPX), Resend, Modal, Anthropic. See `/replica-deploy`. | you |
| 2 | Run the manual checklist in `replica/test-plan.md` on staging. | you, with me |
| 3 | Malay accuracy bake-off: 40–60 clips with your own reference transcripts (`malay-accuracy.md`). Publish the WER figure in the FAQ. | you record, I score |
| 4 | Pick the name (`brand.md`) and run the MyIPO, domain and handle checks. | you |
| 5 | Fill the placeholders in `/privasi` and `/terma`: company name and registration number, address, email, deletion period. Have a lawyer review them for PDPA 2010. | you, plus a lawyer |
| 6 | Create the Stripe prices in `pricing.md`, and check the cost per minute from the logs. | you |
| 7 | Error tracking (Sentry or similar) and analytics with no ad tracking (Plausible or Vercel Analytics). | me, once accounts exist |

## Waitlist / beta (2–4 weeks)

- Keep it to about 20 hand-picked users. Two groups are most useful:
  - **community offices** with weekly speeches and briefings (the user's own context)
  - **Malay-speaking podcasters**
- What we offer: Pro free for the beta period, in exchange for a 20-minute call and permission to use their real words on the landing page.
- What we measure:
  - the share of caption words corrected per clip (from `caption_corrections`, for those who opted in)
  - time from upload to first export
  - clips exported per project

## Where to find the first users

- Malaysian creator groups on Facebook and Telegram, and TikTok creators who post Malay talking-head content.
- Communications staff at community offices: they turn long speeches into short clips every week.
- Search "kapsyen auto Bahasa Melayu" and "sarikata BM" complaints on TikTok and Facebook. Answer by hand, without spam and without naming competitors.

## Launch posts

- **Lead with the fix, not the clone.** For example: "Klip pendek dengan kapsyen Melayu yang mengeja nama anda dengan betul", with a 30-second before/after video of one real clip, used with permission.
- Product Hunt and Hacker News (Show HN): in English, lead with "Malay-first captions: vocabulary + baku/colloquial spelling + measured WER". Post only once the WER figure exists.
- Do not use the original's name in ads, keywords or the listing.

## The first 10 conversations (by hand)

For each person: watch them run one of their own videos, end to end, on a call. Write down:
1. every caption word they fix
2. every moment they hesitate
3. what they would pay

Turn what you learn into `features.csv` rows.
