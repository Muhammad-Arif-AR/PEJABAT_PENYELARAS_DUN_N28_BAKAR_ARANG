# Fixes and positioning (replica-entrepreneur)

## Sample size: 0 reviews collected

Every review source was blocked by this session's network. Each was tried once, on 2026-12-08:

| Source | Result |
| --- | --- |
| Trustpilot (www, au, ie, uk) | DNS refused (host not allowed) |
| G2, Capterra | DNS refused |
| Product Hunt | DNS refused |
| Reddit | fetch refused |
| Hacker News Algolia API, Apple RSS | proxy 403 |

The skill's rule is that every quote must be copied word for word, with a link. Search-engine summaries are not word for word, so **no quotes are in this file and none were made up**. `reviews.csv` holds only the header.

A web search on the same day pointed to the following themes. They are **leads to check, not evidence**:
- Caption and transcription mistakes, mostly in languages other than English.
- Credit and renewal complaints.
- Projects lost when a subscription ends.

The search found no review mentioning Malay or Bahasa.

## How to fill this in (about 30 minutes, in your own browser)

1. Open these pages and sort each by newest:
   - trustpilot.com/review/opus.pro
   - g2.com/products/opusclip/reviews
   - producthunt.com/products/opus-clip/reviews
   - a Reddit search for "opusclip alternative" and "opus clip malay"
2. For each review, add a row to `replica/reviews.csv` with: `source,url,date,rating,"text copied exactly"`. Include the 3 and 4 star reviews.
3. Run: `python3 ~/.claude/skills/replica-entrepreneur/reviews.py replica/reviews.csv --out replica/feedback.md`
4. Ask me to "teruskan entrepreneur". I will rank the three lists and change the fix plan below to match the evidence.

Most useful for this product: Malaysian users on Facebook groups and TikTok who complain about Malay captions in OpusClip or CapCut. Copy their words exactly, with the link.

## Fix plan (provisional, from the product's own premise, not from reviews)

| # | Fix | Size | Skill | Evidence |
| --- | --- | --- | --- | --- |
| 1 | Malay accuracy measured and published (WER on our own test set) | M | replica-build + malay-accuracy.md | premise; to confirm with reviews |
| 2 | Credits shown before every charge; cancel refunds at once; no hidden renewals | S | done (F01-E2, F01-E3) | search lead: credit and renewal complaints, unverified |
| 3 | Projects stay readable after a plan ends (read-only, export SRT) | S | replica-backend | search lead: "projects vanish", unverified |
| 4 | MYR pricing with FPX, no USD card needed | S | done in code (needs Stripe) | premise, Malaysian market |
| 5 | Words to check underlined, plus a proper-name vocabulary | S | done | premise |

Row 3 is new and is added to `features.csv` with `original=no`.

## Positioning options

1. **For Malaysian creators and offices that publish in Bahasa Melayu**, who correct every auto caption by hand: Klip Melayu gets names, places and Malay spelling right the first time, in baku or ikut sebutan.
   *Evidence:* premise. Reviews still needed.
2. **For community and government offices** that turn long speeches and briefings into short clips: one upload gives ready clips with correct titles and names, paid in ringgit.
   *Evidence:* the user's own context. Reviews still needed.
3. **For creators tired of credit surprises:** the cost is shown before you start, and cancelling refunds the credits at once.
   *Evidence:* an unverified search lead.

**Recommendation: option 1.** It is the one thing the original does not do and that is hard to copy. Confirm it with real Malay reviews before spending on ads.
