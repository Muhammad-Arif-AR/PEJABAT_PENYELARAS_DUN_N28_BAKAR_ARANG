import "server-only";
import Stripe from "stripe";
import { need } from "@/lib/env";
import { adminClient } from "@/lib/supabase/server";
import type { BillingDb } from "@/lib/stripe-webhook";

let client: Stripe | null = null;
export const stripe = () => (client ??= new Stripe(need("STRIPE_SECRET_KEY")));

export function supabaseBillingDb(): BillingDb {
  const db = adminClient();
  const check = (what: string, error: { message: string } | null) => { if (error) throw new Error(`${what}: ${error.message}`); };
  return {
    async beginEvent(id, type) {
      const { error } = await db.from("stripe_events").insert({ id, type });
      if (!error) return true;
      if (error.code !== "23505") check("stripe_events", error);
      const { data } = await db.from("stripe_events").select("processed_at").eq("id", id).single();
      return !data?.processed_at; // seen before but not finished: run again (handlers are idempotent)
    },
    async finishEvent(id) {
      check("finish event", (await db.from("stripe_events").update({ processed_at: new Date().toISOString() }).eq("id", id)).error);
    },
    async grantCredits(g) {
      const { error } = await db.from("credit_grants").insert({
        workspace_id: g.workspaceId, source: g.source, amount: g.amount, remaining: g.amount,
        expires_at: g.expiresAt.toISOString(), stripe_ref: g.stripeRef,
      });
      if (error && error.code !== "23505") check("grant", error); // 23505: already granted for this stripe_ref
      if (!error) await db.from("credit_transactions").insert({ workspace_id: g.workspaceId, kind: "grant", amount: g.amount });
    },
    async upsertSubscription(s) {
      check("subscription", (await db.from("subscriptions").upsert({
        workspace_id: s.workspaceId, stripe_customer_id: s.customerId, stripe_subscription_id: s.subscriptionId,
        plan: s.plan, billing_interval: s.interval, status: s.status,
        current_period_end: s.currentPeriodEnd?.toISOString() ?? null,
      }, { onConflict: "workspace_id" })).error);
    },
    async setWorkspacePlan(workspaceId, plan, seats) {
      check("plan", (await db.from("workspaces").update({ plan, seats }).eq("id", workspaceId)).error);
    },
    async workspaceForCustomer(customerId) {
      const { data } = await db.from("subscriptions").select("workspace_id").eq("stripe_customer_id", customerId).maybeSingle();
      return data?.workspace_id ?? null;
    },
  };
}
