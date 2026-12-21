import { NextResponse } from "next/server";
import { stripeOn, need } from "@/lib/env";
import { stripe, supabaseBillingDb } from "@/lib/stripe";
import { handleStripeEvent } from "@/lib/stripe-webhook";

export async function POST(request: Request) {
  if (!stripeOn) return NextResponse.json({ error: "billing not configured" }, { status: 503 });
  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "missing signature" }, { status: 400 });
  const payload = await request.text(); // raw body: the signature is over these exact bytes
  let event;
  try {
    event = await stripe().webhooks.constructEventAsync(payload, signature, need("STRIPE_WEBHOOK_SECRET"));
  } catch {
    return NextResponse.json({ error: "bad signature" }, { status: 400 });
  }
  try {
    const result = await handleStripeEvent(event, supabaseBillingDb());
    return NextResponse.json({ received: true, result });
  } catch (e) {
    console.error("stripe webhook", event.type, event.id, e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "handler failed" }, { status: 500 }); // Stripe retries
  }
}
