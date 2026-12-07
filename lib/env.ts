// Server-side configuration. Each integration is "on" only when all of its keys are set,
// so the app runs in demo mode with none of them and degrades feature by feature.
const e = process.env;

export const supabaseOn = !!(e.NEXT_PUBLIC_SUPABASE_URL && e.NEXT_PUBLIC_SUPABASE_ANON_KEY);
export const r2On = !!(e.R2_ACCOUNT_ID && e.R2_ACCESS_KEY_ID && e.R2_SECRET_ACCESS_KEY && e.R2_BUCKET);
export const stripeOn = !!(e.STRIPE_SECRET_KEY && e.STRIPE_WEBHOOK_SECRET);
export const resendOn = !!(e.RESEND_API_KEY && e.EMAIL_FROM);
export const siteUrl = (e.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export function need(name: string): string {
  const v = e[name];
  if (!v) throw new Error(`Missing environment variable ${name}`);
  return v;
}
