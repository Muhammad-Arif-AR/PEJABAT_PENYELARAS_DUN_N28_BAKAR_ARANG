// Stripe webhook handling, written against a small DB interface so it can be tested
// without Stripe or Supabase. Every handler is safe to run twice: Stripe retries.
import type Stripe from "stripe";
import { EXPIRY_DAYS, PLAN_CREDITS, TOPUP_CREDITS, planForPrice } from "./billing.ts";

export interface BillingDb {
  /** Record the event. Returns false if it was already processed. */
  beginEvent(id: string, type: string): Promise<boolean>;
  finishEvent(id: string): Promise<void>;
  /** Insert a grant; a second call with the same stripeRef must do nothing. */
  grantCredits(g: { workspaceId: string; source: "plan" | "topup"; amount: number; expiresAt: Date; stripeRef: string }): Promise<void>;
  upsertSubscription(s: {
    workspaceId: string; customerId: string; subscriptionId: string | null; plan: "starter" | "pro";
    interval: "month" | "year"; status: string; currentPeriodEnd: Date | null;
  }): Promise<void>;
  setWorkspacePlan(workspaceId: string, plan: "free" | "starter" | "pro", seats: number): Promise<void>;
  workspaceForCustomer(customerId: string): Promise<string | null>;
}

const days = (n: number) => new Date(Date.now() + n * 86400_000);
const idOf = (x: string | { id: string } | null | undefined) => (typeof x === "string" ? x : x?.id ?? null);
const ACTIVE = new Set(["active", "trialing", "past_due"]);

/* eslint-disable @typescript-eslint/no-explicit-any */
function invoiceSubscriptionId(inv: any): string | null {
  return idOf(inv.parent?.subscription_details?.subscription) ?? idOf(inv.subscription) ?? null;
}
function subscriptionPrice(sub: any): string | null {
  return sub.items?.data?.[0]?.price?.id ?? null;
}
function subscriptionPeriodEnd(sub: any): Date | null {
  const t = sub.items?.data?.[0]?.current_period_end ?? sub.current_period_end;
  return t ? new Date(t * 1000) : null;
}

export async function handleStripeEvent(event: Stripe.Event, db: BillingDb, env?: Record<string, string | undefined>): Promise<string> {
  if (!(await db.beginEvent(event.id, event.type))) return "duplicate";
  const o: any = event.data.object;
  let result = "ignored";

  switch (event.type) {
    case "checkout.session.completed": {
      const workspaceId = o.client_reference_id as string | null;
      if (!workspaceId) { result = "no workspace"; break; }
      if (o.mode === "payment" && o.metadata?.kind === "topup") {
        if (o.payment_status !== "paid") { result = "unpaid"; break; } // FPX can settle later: async_payment_succeeded
        await db.grantCredits({ workspaceId, source: "topup", amount: Number(o.metadata?.credits ?? TOPUP_CREDITS), expiresAt: days(EXPIRY_DAYS.topup), stripeRef: idOf(o.payment_intent) ?? o.id });
        result = "topup granted";
      } else if (o.mode === "subscription") {
        const plan = o.metadata?.plan === "pro" ? "pro" : "starter";
        const interval = o.metadata?.interval === "year" ? "year" : "month";
        await db.upsertSubscription({ workspaceId, customerId: idOf(o.customer)!, subscriptionId: idOf(o.subscription), plan, interval, status: "active", currentPeriodEnd: null });
        await db.setWorkspacePlan(workspaceId, plan, PLAN_CREDITS[plan].seats);
        result = "subscription started";
      }
      break;
    }
    case "checkout.session.async_payment_succeeded": {
      const workspaceId = o.client_reference_id as string | null;
      if (workspaceId && o.metadata?.kind === "topup") {
        await db.grantCredits({ workspaceId, source: "topup", amount: Number(o.metadata?.credits ?? TOPUP_CREDITS), expiresAt: days(EXPIRY_DAYS.topup), stripeRef: idOf(o.payment_intent) ?? o.id });
        result = "topup granted";
      }
      break;
    }
    case "invoice.paid": {
      const workspaceId = await db.workspaceForCustomer(idOf(o.customer)!);
      const priceId = o.lines?.data?.[0]?.pricing?.price_details?.price ?? o.lines?.data?.[0]?.price?.id ?? null;
      const mapped = priceId ? planForPrice(idOf(priceId)!, env) : null;
      if (!workspaceId || !mapped || !invoiceSubscriptionId(o)) { result = "not a plan invoice"; break; }
      await db.grantCredits({
        workspaceId, source: "plan", amount: PLAN_CREDITS[mapped.plan][mapped.interval],
        expiresAt: days(EXPIRY_DAYS[mapped.interval]), stripeRef: o.id,
      });
      result = "plan credits granted";
      break;
    }
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const workspaceId = o.metadata?.workspace_id ?? (await db.workspaceForCustomer(idOf(o.customer)!));
      const priceId = subscriptionPrice(o);
      const mapped = priceId ? planForPrice(priceId, env) : null;
      if (!workspaceId || !mapped) { result = "unknown subscription"; break; }
      const status = event.type === "customer.subscription.deleted" ? "canceled" : o.status;
      await db.upsertSubscription({
        workspaceId, customerId: idOf(o.customer)!, subscriptionId: o.id, plan: mapped.plan,
        interval: mapped.interval, status, currentPeriodEnd: subscriptionPeriodEnd(o),
      });
      if (ACTIVE.has(status)) await db.setWorkspacePlan(workspaceId, mapped.plan, PLAN_CREDITS[mapped.plan].seats);
      else await db.setWorkspacePlan(workspaceId, "free", 1);
      result = `subscription ${status}`;
      break;
    }
    case "invoice.payment_failed":
      // status moves to past_due through customer.subscription.updated; Stripe emails the customer
      result = "payment failed noted";
      break;
  }
  await db.finishEvent(event.id);
  return result;
}
