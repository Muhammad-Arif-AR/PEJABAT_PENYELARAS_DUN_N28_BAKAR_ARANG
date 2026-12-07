import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { verify } from "@/lib/signing";
import { adminClient } from "@/lib/supabase/server";
import { emails, sendEmail } from "@/lib/email";

const Body = z.object({ project_id: z.string().uuid(), event: z.enum(["done", "failed"]) });

// The worker writes results to the database itself; this only notifies the user.
export async function POST(request: Request) {
  const secret = process.env.WORKER_SHARED_SECRET;
  if (!secret) return NextResponse.json({ error: "not configured" }, { status: 503 });
  const body = await request.text();
  if (!verify(body, secret, request.headers.get("x-timestamp"), request.headers.get("x-signature"))) {
    return NextResponse.json({ error: "bad signature" }, { status: 401 });
  }
  const parsed = Body.safeParse(JSON.parse(body));
  if (!parsed.success) return NextResponse.json({ error: "bad request" }, { status: 400 });
  const db = adminClient();
  const { data: p } = await db.from("projects").select("id, title, created_by, status").eq("id", parsed.data.project_id).single();
  if (!p) return NextResponse.json({ error: "not found" }, { status: 404 });
  revalidatePath(`/projek/${p.id}`);
  if (p.created_by) {
    const { data: u } = await db.auth.admin.getUserById(p.created_by);
    const to = u.user?.email;
    if (to) {
      if (parsed.data.event === "done") {
        const { count } = await db.from("clips").select("id", { count: "exact", head: true }).eq("project_id", p.id);
        const m = emails.clipsReady(p.title, count ?? 0, p.id);
        await sendEmail(to, m.subject, m.text);
      } else {
        const m = emails.processingFailed(p.title, p.id);
        await sendEmail(to, m.subject, m.text);
      }
    }
  }
  return NextResponse.json({ ok: true });
}
