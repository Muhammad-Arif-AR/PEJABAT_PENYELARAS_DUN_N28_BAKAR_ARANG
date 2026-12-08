import { NextResponse } from "next/server";
import { z } from "zod";
import { requestExport } from "@/lib/data";

const Body = z.object({
  projectId: z.string().uuid(), clipId: z.string().uuid(), format: z.literal("mp4"),
  aspect: z.enum(["9:16", "1:1", "16:9"]).optional(),
});

export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "bad request" }, { status: 400 });
  try {
    const e = await requestExport(parsed.data.projectId, parsed.data.clipId, parsed.data.format, parsed.data.aspect);
    return NextResponse.json({ id: e.id, status: e.status, error: e.error });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Eksport gagal." }, { status: 400 });
  }
}
