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

Set by the owner on 2026-12-10: four monthly packages only, from 1,500 minutes at RM39, and 300 free minutes a month.

- **Free plan, no card needed.** 300 credits a month, watermark on exports.
- **Four monthly packages.** Each doubles the minutes for less than double the price. No yearly plan and no top-ups: a workspace that runs out moves up a package.
- **Unused monthly minutes are kept 60 days**, so they carry into the next month.
- **Flat price per workspace, not per seat.** Seats are not built yet, so no package promises more users.
- **Paid by Touch 'n Go / DuitNow QR**, approved by the owner (`/admin/bayaran`). Stripe is built but optional.
- **1 credit = 1 minute of source video.**

| Package (plan key) | Price | Credits / month | Per minute | Downloads kept | Stripe price, if used (env var) |
| --- | --- | --- | --- | --- | --- |
| Percuma (`free`) | RM0 | 300 | – | 7 days | none: `grant_free_monthly` |
| Asas (`starter`) | **RM39** | 1,500 | RM0.026 | 30 days | `STRIPE_PRICE_STARTER_MONTH` |
| Plus (`plus`) | **RM69** | 3,000 | RM0.023 | 60 days | `STRIPE_PRICE_PLUS_MONTH` |
| Pro (`pro`) | **RM119** | 6,000 | RM0.020 | 90 days | `STRIPE_PRICE_PRO_MONTH` |
| Agensi (`business`) | **RM199** | 12,000 | RM0.017 | 90 days | `STRIPE_PRICE_BUSINESS_MONTH` |

Prices and minutes live in `lib/billing.ts`; the SQL that grants them is in `supabase/migrations/20261210000007_monthly_packages.sql`, and a unit test checks the two agree.

**Margin warning.** At these prices the cost of processing one source minute must stay under about RM0.010 (Asas) and RM0.007 (Agensi) to keep a 60% margin, before counting free minutes. That cost has not been measured yet. Measure it before launch (below), and change minutes or prices if it is higher.

**Why these numbers:**
- The owner set RM39 for 1,500 minutes; the other packages follow it with a falling price per minute.
- All are ringgit amounts that feel normal locally, and TNG / DuitNow QR needs no card.

**Check the margin before launch.** Each finished project logs:
- GPU seconds, from the worker log
- Claude token use, from `ClaudeLlm.usage`

Take the cost of one source minute from those logs. Keep it under about RM0.010 so Asas keeps at least 60% margin (RM0.007 for Agensi). If the bake-off picks a heavier ASR model, run this check again.

## To build (billing fixes)

| Fix | Size | Status |
| --- | --- | --- |
| Cost shown before every charge | S | done |
| Refund on cancel or failure | S | done |
| One-click cancel (Stripe portal) | S | done in code, needs Stripe |
| Renewal reminder email 3 days before a yearly renewal | S | to build (Stripe `invoice.upcoming` webhook to Resend) |
| Projects stay readable after a plan ends | S | to build (`features.csv`) |
