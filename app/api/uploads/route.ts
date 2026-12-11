import { NextResponse } from "next/server";
import { z } from "zod";
import { r2On } from "@/lib/env";
import { MAX_UPLOAD_BYTES, PART_SIZE, startUpload } from "@/lib/r2";
import { uploadScope } from "@/lib/upload-auth";

const Body = z.object({
  filename: z.string().min(1).max(255),
  size: z.number().int().positive().max(MAX_UPLOAD_BYTES),
  type: z.string().regex(/^video\/[\w.+-]+$/),
});

export async function POST(request: Request) {
  if (!r2On) return NextResponse.json({ error: "Storan belum disambung" }, { status: 503 });
  const scope = await uploadScope();
  if (!scope) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Fail mesti video, maksimum 5 GB." }, { status: 400 });
  const ext = (parsed.data.filename.match(/\.([a-z0-9]{1,5})$/i)?.[1] ?? "mp4").toLowerCase();
  const key = `${scope.prefix}${crypto.randomUUID()}.${ext}`;
  const uploadId = await startUpload(key, parsed.data.type);
  return NextResponse.json({ key, uploadId, partSize: PART_SIZE, parts: Math.ceil(parsed.data.size / PART_SIZE) });
}
