// Plans and what they grant: four monthly packages plus the free plan. 1 credit = 1 minute of
// source video. Mirrored in SQL: grant_free_monthly / handle_new_user (FREE_CREDITS),
// approve_manual_payment (PLAN_CREDITS) and export_keep_days (EXPORT_KEEP_DAYS); see
// supabase/migrations/20261210000007_monthly_packages.sql.
export type PlanKey = "starter" | "plus" | "pro" | "business";
export type Item = "starter_month" | "plus_month" | "pro_month" | "business_month";

export const FREE_CREDITS = 300;
export const PLAN_CREDITS: Record<PlanKey, { month: number; seats: number }> = {
  starter: { month: 1500, seats: 1 },
  plus: { month: 3000, seats: 1 },
  pro: { month: 6000, seats: 1 },
  business: { month: 12000, seats: 1 },
};
export const PLAN_NAME: Record<"free" | PlanKey, string> = { free: "Percuma", starter: "Asas", plus: "Plus", pro: "Pro", business: "Agensi" };
export const ITEM_PLAN: Record<Item, PlanKey> = { starter_month: "starter", plus_month: "plus", pro_month: "pro", business_month: "business" };
// Monthly credits expire after 60 days, so an unused month carries into the next.
export const EXPIRY_DAYS = { month: 60 } as const;

// Days a rendered export stays downloadable.
export const EXPORT_KEEP_DAYS = { free: 7, starter: 30, plus: 60, pro: 90, business: 90 } as const;

// Display prices in ringgit. With Stripe, the amount charged is the Stripe price behind each id
// below: keep the two in step (see replica/launch/pricing.md).
export const PRICE_MYR = { starter_month: 39, plus_month: 69, pro_month: 119, business_month: 199 } as const satisfies Record<Item, number>;

export function priceIds(env: Record<string, string | undefined> = process.env) {
  return {
    starter_month: env.STRIPE_PRICE_STARTER_MONTH,
    plus_month: env.STRIPE_PRICE_PLUS_MONTH,
    pro_month: env.STRIPE_PRICE_PRO_MONTH,
    business_month: env.STRIPE_PRICE_BUSINESS_MONTH,
  } satisfies Record<Item, string | undefined>;
}

export function planForPrice(priceId: string, env?: Record<string, string | undefined>): PlanKey | null {
  const p = priceIds(env);
  const item = (Object.keys(p) as Item[]).find((k) => p[k] && p[k] === priceId);
  return item ? ITEM_PLAN[item] : null;
}

export const isPlanKey = (v: unknown): v is PlanKey => v === "starter" || v === "plus" || v === "pro" || v === "business";
