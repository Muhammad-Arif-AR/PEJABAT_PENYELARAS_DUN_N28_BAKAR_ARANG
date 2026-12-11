import { NextResponse } from "next/server";
import { z } from "zod";
import { r2On } from "@/lib/env";
import { signedPut } from "@/lib/r2";
import { getWorkspace } from "@/lib/data";
import { currentUser } from "@/lib/supabase/server";
import { BUMPER_TYPES, MAX_BUMPER_BYTES } from "@/lib/brand";

// Signs one PUT of an intro or outro straight to R2, under the workspace's own brand folder.
// The client then calls setBrandBumperAction with the key, which checks it again.
const Body = z.object({
  kind: z.enum(["intro", "outro"]),
  size: z.number().int().positive().max(MAX_BUMPER_BYTES),
  type: z.enum(Object.keys(BUMPER_TYPES) as [string, ...string[]]),
});

export async function POST(request: Request) {
  if (!r2On) return NextResponse.json({ error: "Storan fail belum disambung." }, { status: 503 });
  if (!(await currentUser())) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Fail mesti video MP4, MOV atau WebM, maksimum 50 MB." }, { status: 400 });
  const ws = await getWorkspace();
  const { kind, size, type } = parsed.data;
  const key = `ws/${ws.id}/brand/${kind}-${crypto.randomUUID()}.${BUMPER_TYPES[type]}`;
  return NextResponse.json({ key, url: await signedPut(key, type, size) });
}
