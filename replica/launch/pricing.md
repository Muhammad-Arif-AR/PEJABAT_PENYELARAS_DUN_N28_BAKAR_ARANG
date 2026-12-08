# Pricing

## The market

| Product | Free | Entry | Mid | Source, date read |
| --- | --- | --- | --- | --- |
| Original (clipper we studied) | 60 min/month, watermark | Starter US$15/month | Pro US$29/month (more credits, 2 seats) | its public pricing page, read on 2026-12-07 during recon (recon.md source 5; third-party cross-checks are sources 7 and 8) |
| Alternative 2 | to read | to read | to read | not reachable from this session |
| Alternative 3 | to read | to read | to read | not reachable from this session |

The original's prices change often. Read its pricing page again before you publish ours, and write the date here.

## What users said about price and billing

No reviews were collected (see `fixes.md`). A web search turned up these themes. They are **unverified leads, with no counts**:
- renewals that surprised people
- confusion about the credits
- projects lost after a plan ended

We answer each of these in the product anyway, at little cost:
- the cost is shown before submitting
- cancelling refunds the credits at once
- one-click cancel through the Stripe customer portal
- a renewal reminder email (to build: below)

## The model

- **Free plan, no card needed.** 60 credits a month, watermark on exports.
- **Flat price per workspace, not per seat.** Seats are not built yet, so we do not sell them.
- **Monthly, plus Pro yearly with 2 months free.**
- **Top-ups for occasional heavy months.**
- **1 credit = 1 minute of source video** (the same unit as the original, which switchers already understand).

| Tier | For | Price | Credits | Stripe price to create (env var) |
| --- | --- | --- | --- | --- |
| Percuma | trying it out | RM0 | 60 / month | none: granted by `grant_free_monthly` |
| Permulaan | a solo creator | **RM39 / month** | 150 / month | `STRIPE_PRICE_STARTER_MONTH`: recurring monthly, MYR 39 |
| Pro | offices, frequent publishers | **RM79 / month** | 300 / month | `STRIPE_PRICE_PRO_MONTH`: recurring monthly, MYR 79 |
| Pro yearly | | **RM790 / year** | 3,600 / year | `STRIPE_PRICE_PRO_YEAR`: recurring yearly, MYR 790 |
| Top-up | anyone | **RM25** once | +100 | `STRIPE_PRICE_TOPUP_100`: one-off, MYR 25, card + FPX |

The display prices live in `lib/billing.ts` (`PRICE_MYR`). If you change a price in Stripe, change it there too.

**Why these numbers:**
- RM39 and RM79 sit under the original's US$15 and US$29 at any recent exchange rate.
- Both are ringgit amounts that feel normal locally.
- FPX removes the "needs a USD credit card" barrier for offices.

**Check the margin before launch.** Each finished project logs:
- GPU seconds, from the worker log
- Claude token use, from `ClaudeLlm.usage`

Take the cost of one source minute from those logs. Keep it under about RM0.10 so Permulaan keeps at least 60% margin. If the bake-off picks a heavier ASR model, run this check again.

## To build (billing fixes)

| Fix | Size | Status |
| --- | --- | --- |
| Cost shown before every charge | S | done |
| Refund on cancel or failure | S | done |
| One-click cancel (Stripe portal) | S | done in code, needs Stripe |
| Renewal reminder email 3 days before a yearly renewal | S | to build (Stripe `invoice.upcoming` webhook to Resend) |
| Projects stay readable after a plan ends | S | to build (`features.csv`) |
