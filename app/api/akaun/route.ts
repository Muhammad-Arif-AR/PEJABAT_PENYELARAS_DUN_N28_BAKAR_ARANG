import { NextResponse } from "next/server";
import { adminClient, currentUser } from "@/lib/supabase/server";
import { deletePrefix } from "@/lib/r2";
import { r2On } from "@/lib/env";

// DELETE /api/akaun: delete the signed-in user, the workspaces they own (with every
// project, clip and transcript by cascade) and those workspaces' files in R2.
export async function DELETE(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  if (body?.confirm !== "PADAM") return NextResponse.json({ error: "Taip PADAM untuk sahkan" }, { status: 400 });

  const admin = adminClient();
  const { data: owned } = await admin.from("workspaces").select("id").eq("owner_id", user.id);
  for (const ws of owned ?? []) {
    if (r2On) await deletePrefix(`ws/${ws.id}/`);
    await admin.from("workspaces").delete().eq("id", ws.id);
  }
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) return NextResponse.json({ error: "Akaun tidak dapat dipadam. Cuba lagi." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
