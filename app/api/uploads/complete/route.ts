import { NextResponse } from "next/server";
import { z } from "zod";
import { abortUpload, completeUpload } from "@/lib/r2";
import { uploadScope } from "@/lib/upload-auth";

const Body = z.object({
  key: z.string(), uploadId: z.string().min(1), abort: z.boolean().optional(),
  parts: z.array(z.object({ partNumber: z.number().int().min(1), etag: z.string().min(1) })).max(10000).default([]),
});

export async function POST(request: Request) {
  const scope = await uploadScope();
  if (!scope) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !parsed.data.key.startsWith(scope.prefix)) return NextResponse.json({ error: "bad request" }, { status: 400 });
  const { key, uploadId, parts, abort } = parsed.data;
  if (abort) await abortUpload(key, uploadId);
  else await completeUpload(key, uploadId, parts);
  return NextResponse.json({ key });
}
