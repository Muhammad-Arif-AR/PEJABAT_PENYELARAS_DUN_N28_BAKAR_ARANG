import { test } from "node:test";
import assert from "node:assert/strict";
import Stripe from "stripe";
import { handleStripeEvent, type BillingDb } from "./stripe-webhook.ts";

const env = { STRIPE_PRICE_STARTER_MONTH: "price_s_m", STRIPE_PRICE_PLUS_MONTH: "price_pl_m", STRIPE_PRICE_PRO_MONTH: "price_p_m", STRIPE_PRICE_BUSINESS_MONTH: "price_b_m" };

function memoryDb() {
  const events = new Map<string, boolean>();
  const grants = new Map<string, { workspaceId: string; amount: number; source: string }>();
  const subs = new Map<string, { status: string; plan: string; customerId: string }>();
  const plans = new Map<string, string>();
  const db: BillingDb = {
    async beginEvent(id) { if (events.get(id)) return false; events.set(id, false); return true; },
    async finishEvent(id) { events.set(id, true); },
    async grantCredits(g) { if (!grants.has(g.stripeRef)) grants.set(g.stripeRef, g); },
    async upsertSubscription(s) { subs.set(s.workspaceId, s); },
    async setWorkspacePlan(ws, plan) { plans.set(ws, plan); },
    async workspaceForCustomer(c) { for (const [ws, s] of subs) if (s.customerId === c) return ws; return null; },
  };
  return { db, grants, subs, plans };
}

const ev = (id: string, type: string, object: object) => ({ id, type, data: { object } }) as unknown as Stripe.Event;

test("webhook signature is verified with the Stripe SDK", async () => {
  const stripe = new Stripe("sk_test_dummy");
  const payload = JSON.stringify({ id: "evt_sig", object: "event", type: "invoice.paid", data: { object: {} } });
  const secret = "whsec_test";
  const header = stripe.webhooks.generateTestHeaderString({ payload, secret });
  const event = await stripe.webhooks.constructEventAsync(payload, header, secret);
  assert.equal(event.id, "evt_sig");
  await assert.rejects(stripe.webhooks.constructEventAsync(payload, header, "whsec_wrong"));
});

test("subscription flow: checkout, invoice credits once, cancel back to free", async () => {
  const { db, grants, plans } = memoryDb();
  await handleStripeEvent(ev("e1", "checkout.session.completed", { mode: "subscription", client_reference_id: "ws1", customer: "cus_1", subscription: "sub_1", metadata: { plan: "pro", interval: "month" } }), db, env);
  assert.equal(plans.get("ws1"), "pro");

  const invoice = { id: "in_1", customer: "cus_1", parent: { subscription_details: { subscription: "sub_1" } }, lines: { data: [{ pricing: { price_details: { price: "price_p_m" } } }] } };
  assert.equal(await handleStripeEvent(ev("e2", "invoice.paid", invoice), db, env), "plan credits granted");
  assert.equal(await handleStripeEvent(ev("e2", "invoice.paid", invoice), db, env), "duplicate");
  await handleStripeEvent(ev("e3", "invoice.paid", invoice), db, env); // same invoice, new event id
  assert.equal(grants.size, 1);
  assert.equal(grants.get("in_1")!.amount, 6000);

  await handleStripeEvent(ev("e4", "customer.subscription.deleted", { id: "sub_1", customer: "cus_1", status: "canceled", metadata: { workspace_id: "ws1" }, items: { data: [{ price: { id: "price_p_m" }, current_period_end: 2000000000 }] } }), db, env);
  assert.equal(plans.get("ws1"), "free");
});

test("each monthly package grants its own minutes; an unknown price grants nothing", async () => {
  const { db, grants, subs } = memoryDb();
  subs.set("ws3", { status: "active", plan: "business", customerId: "cus_3" });
  const paid = (id: string, price: string) => handleStripeEvent(ev(`e_${id}`, "invoice.paid",
    { id, customer: "cus_3", subscription: "sub_3", lines: { data: [{ price: { id: price } }] } }), db, env);
  await paid("in_s", "price_s_m"); await paid("in_pl", "price_pl_m"); await paid("in_b", "price_b_m");
  assert.deepEqual([grants.get("in_s")!.amount, grants.get("in_pl")!.amount, grants.get("in_b")!.amount], [1500, 3000, 12000]);
  assert.equal(await paid("in_x", "price_unknown"), "not a plan invoice");
  assert.equal(grants.has("in_x"), false);
});
