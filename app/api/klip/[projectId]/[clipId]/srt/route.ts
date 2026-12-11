import { getClip, getTranscript, getWorkspace } from "@/lib/data";
import { captionLines, toSrt } from "@/lib/captions";
import { fileSlug } from "@/lib/slug";
import { spellWords } from "@/lib/spelling";
import { keepSegments, retime } from "@/lib/cuts";

export async function GET(_req: Request, { params }: { params: Promise<{ projectId: string; clipId: string }> }) {
  const { projectId, clipId } = await params;
  const [clip, words, ws] = await Promise.all([getClip(projectId, clipId), getTranscript(projectId), getWorkspace()]);
  if (!clip || !words) return new Response("Tidak dijumpai", { status: 404 });
  const slug = fileSlug(clip.title);
  // words deleted in the editor are cut out, so the SRT follows the shortened clip, like the MP4
  const keep = keepSegments(words, clip.startMs, clip.endMs, clip.deleted ?? []);
  const timeline = retime(spellWords(words, ws.captionSpelling, clip.captionOverrides), keep, clip.timing ?? {});
  const length = keep.reduce((n, [a, b]) => n + b - a, 0);
  return new Response(toSrt(captionLines(timeline, 0, length)), {
    headers: {
      "content-type": "application/x-subrip; charset=utf-8",
      "content-disposition": `attachment; filename="${slug}.srt"`,
    },
  });
}
