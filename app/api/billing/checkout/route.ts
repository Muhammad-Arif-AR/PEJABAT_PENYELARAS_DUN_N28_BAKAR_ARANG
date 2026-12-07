import { NextResponse } from "next/server";
import { z } from "zod";
import { siteUrl, stripeOn } from "@/lib/env";
import { priceIds, TOPUP_CREDITS, type Item } from "@/lib/billing";
import { stripe } from "@/lib/stripe";
import { billingScope } from "@/lib/workspace-admin";
import { adminClient } from "@/lib/supabase/server";

const Body = z.object({ item: z.enum(["starter_month", "pro_month", "pro_year", "topup_100"]) });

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
  const session = item === "topup_100"
    ? await stripe().checkout.sessions.create({
        ...common, mode: "payment",
        allowed_payment_method_types: ["card", "fpx"], // FPX (Malaysian online banking) must be on in the Stripe dashboard; one-off payments only
        metadata: { kind: "topup", credits: String(TOPUP_CREDITS) },
      })
    : await stripe().checkout.sessions.create({
        ...common, mode: "subscription",
        metadata: { plan: item.startsWith("pro") ? "pro" : "starter", interval: item.endsWith("year") ? "year" : "month" },
        subscription_data: { metadata: { workspace_id: scope.workspace.id } },
      });
  return NextResponse.json({ url: session.url });
}
