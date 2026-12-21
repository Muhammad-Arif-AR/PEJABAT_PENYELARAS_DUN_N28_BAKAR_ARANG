import { NextResponse } from "next/server";
import { siteUrl, stripeOn } from "@/lib/env";
import { stripe } from "@/lib/stripe";
import { billingScope } from "@/lib/workspace-admin";
import { adminClient } from "@/lib/supabase/server";

// Stripe's customer portal: change plan, update card, cancel in one click.
export async function POST() {
  if (!stripeOn) return NextResponse.json({ error: "Pembayaran belum disambung" }, { status: 503 });
  const scope = await billingScope();
  if (!scope) return NextResponse.json({ error: "Hanya pemilik atau admin boleh urus bil" }, { status: 403 });
  const { data } = await adminClient().from("subscriptions").select("stripe_customer_id").eq("workspace_id", scope.workspace.id).maybeSingle();
  if (!data) return NextResponse.json({ error: "Tiada langganan" }, { status: 404 });
  const s = await stripe().billingPortal.sessions.create({ customer: data.stripe_customer_id, return_url: `${siteUrl}/bil`, locale: "ms" });
  return NextResponse.json({ url: s.url });
}
