import { NextResponse } from "next/server";
import { z } from "zod";
import { signParts } from "@/lib/r2";
import { uploadScope } from "@/lib/upload-auth";

const Body = z.object({ key: z.string(), uploadId: z.string().min(1), partNumbers: z.array(z.number().int().min(1).max(10000)).min(1).max(50) });

export async function POST(request: Request) {
  const scope = await uploadScope();
  if (!scope) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !parsed.data.key.startsWith(scope.prefix)) return NextResponse.json({ error: "bad request" }, { status: 400 });
  return NextResponse.json({ urls: await signParts(parsed.data.key, parsed.data.uploadId, parsed.data.partNumbers) });
}
