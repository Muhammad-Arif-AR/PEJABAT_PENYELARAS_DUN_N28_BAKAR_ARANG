import { NextResponse } from "next/server";
import { z } from "zod";
import { requestExport } from "@/lib/data";
import { CAPTION_LANGUAGE_CODES } from "@/lib/languages";

// mp4: the clip rendered with captions; srt: only with a language (captions translated by the
// worker). A plain SRT in the spoken language comes from /api/klip/[projectId]/[clipId]/srt.
const Body = z.object({
  projectId: z.string().uuid(), clipId: z.string().uuid(), format: z.enum(["mp4", "srt"]),
  aspect: z.enum(["9:16", "1:1", "16:9"]).optional(),
  language: z.enum(CAPTION_LANGUAGE_CODES).optional(),
}).refine((b) => b.format === "mp4" || b.language, { message: "srt needs a language" });

export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "bad request" }, { status: 400 });
  const { projectId, clipId, format, aspect, language } = parsed.data;
  try {
    const e = await requestExport(projectId, clipId, format, format === "mp4" ? aspect : undefined, language);
    return NextResponse.json({ id: e.id, status: e.status, error: e.error });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Eksport gagal." }, { status: 400 });
  }
}
