import { NextResponse } from "next/server";
import { z } from "zod";
import { siteUrl, stripeOn } from "@/lib/env";
import { ITEM_PLAN, priceIds, type Item } from "@/lib/billing";
import { stripe } from "@/lib/stripe";
import { billingScope } from "@/lib/workspace-admin";
import { adminClient } from "@/lib/supabase/server";

const Body = z.object({ item: z.enum(["starter_month", "plus_month", "pro_month", "business_month"]) });

export async function POST(request: Request) {
  if (!stripeOn) return NextResponse.json({ error: "Pembayaran belum disambung" }, { status: 503 });
  const scope = await billingScope();
  if (!scope) return NextResponse.json({ error: "Hanya pemilik atau admin boleh urus bil" }, { status: 403 });
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "bad request" }, { status: 400 });
  const item: Item = parsed.data.item;
  const price = priceIds()[item];
  if (!price) return NextResponse.json({ error: "Harga belum ditetapkan" }, { status: 503 });

  const db = adminClient();
  const { data: sub } = await db.from("subscriptions").select("stripe_customer_id").eq("workspace_id", scope.workspace.id).maybeSingle();
  let customer = sub?.stripe_customer_id as string | undefined;
  if (!customer) {
    const c = await stripe().customers.create({ email: scope.user.email, metadata: { workspace_id: scope.workspace.id } });
    customer = c.id;
  }
  const common = {
    customer, client_reference_id: scope.workspace.id, locale: "ms" as const,
    success_url: `${siteUrl}/bil?berjaya=1`, cancel_url: `${siteUrl}/bil`,
    line_items: [{ price, quantity: 1 }],
  };
  const session = await stripe().checkout.sessions.create({
    ...common, mode: "subscription",
    metadata: { plan: ITEM_PLAN[item], interval: "month" },
    subscription_data: { metadata: { workspace_id: scope.workspace.id } },
  });
  return NextResponse.json({ url: session.url });
}
