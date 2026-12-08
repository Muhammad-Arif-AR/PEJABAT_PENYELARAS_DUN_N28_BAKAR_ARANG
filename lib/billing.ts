// Plans and what they grant. Prices (in MYR) live in Stripe; their ids come from env.
// 1 credit = 1 minute of source video.
export type PlanKey = "starter" | "pro";
export type Item = "starter_month" | "pro_month" | "pro_year" | "topup_100";

export const PLAN_CREDITS: Record<PlanKey, { month: number; year: number; seats: number }> = {
  starter: { month: 150, year: 1800, seats: 1 },
  pro: { month: 300, year: 3600, seats: 2 },
};
export const TOPUP_CREDITS = 100;
// Monthly credits expire after 60 days, yearly after 12 months, top-ups after 12 months.
export const EXPIRY_DAYS = { month: 60, year: 365, topup: 365 } as const;

// Days a rendered export stays downloadable. Mirror of export_keep_days() in
// supabase/migrations/20261208000004_export_keep_days.sql.
export const EXPORT_KEEP_DAYS = { free: 7, starter: 30, pro: 90, business: 90 } as const;

export function priceIds(env: Record<string, string | undefined> = process.env) {
  return {
    starter_month: env.STRIPE_PRICE_STARTER_MONTH,
    pro_month: env.STRIPE_PRICE_PRO_MONTH,
    pro_year: env.STRIPE_PRICE_PRO_YEAR,
    topup_100: env.STRIPE_PRICE_TOPUP_100,
  } satisfies Record<Item, string | undefined>;
}

export function planForPrice(priceId: string, env?: Record<string, string | undefined>): { plan: PlanKey; interval: "month" | "year" } | null {
  const p = priceIds(env);
  if (priceId === p.starter_month) return { plan: "starter", interval: "month" };
  if (priceId === p.pro_month) return { plan: "pro", interval: "month" };
  if (priceId === p.pro_year) return { plan: "pro", interval: "year" };
  return null;
}

// Display prices in ringgit. The amount actually charged is the Stripe price behind each id
// above: keep the two in step (see replica/launch/pricing.md).
export const PRICE_MYR = { starter_month: 39, pro_month: 79, pro_year: 790, topup_100: 25 } as const satisfies Record<Item, number>;
