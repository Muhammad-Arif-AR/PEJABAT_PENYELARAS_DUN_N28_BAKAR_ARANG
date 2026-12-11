import { NextResponse } from "next/server";
import { adminClient } from "@/lib/supabase/server";
import { r2On, supabaseOn } from "@/lib/env";
import { deletePrefix } from "@/lib/r2";

// Vercel Cron calls these with "Authorization: Bearer $CRON_SECRET".
export async function GET(request: Request, { params }: { params: Promise<{ task: string }> }) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  }
  if (!supabaseOn) return NextResponse.json({ skipped: "demo mode" });
  const db = adminClient();
  const { task } = await params;
  switch (task) {
    case "kredit-bulanan": {
      const { data, error } = await db.rpc("grant_free_monthly");
      if (error) throw new Error(error.message);
      return NextResponse.json({ granted: data });
    }
    case "kerja-tersangkut": {
      const { data, error } = await db.rpc("sweep_stuck_jobs");
      if (error) throw new Error(error.message);
      return NextResponse.json({ swept: data });
    }
    case "pelan-tamat": {
      // manually paid (TNG) plans past their end go back to free
      const { data, error } = await db.rpc("end_manual_plans");
      if (error) throw new Error(error.message);
      return NextResponse.json({ ended: data });
    }
    case "bersih": {
      // expired downloads: delete the file, keep the row for history
      const { data: expired } = await db.from("exports").select("id, file_key")
        .lt("expires_at", new Date().toISOString()).not("file_key", "is", null).limit(500);
      for (const e of expired ?? []) {
        if (r2On) await deletePrefix(e.file_key!);
        await db.from("exports").update({ file_key: null }).eq("id", e.id);
      }
      return NextResponse.json({ removed: expired?.length ?? 0 });
    }
    default:
      return NextResponse.json({ error: "unknown task" }, { status: 404 });
  }
}
