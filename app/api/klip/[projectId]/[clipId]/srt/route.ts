import { getClip, getTranscript, getWorkspace } from "@/lib/data";
import { captionLines, toSrt } from "@/lib/captions";
import { fileSlug } from "@/lib/slug";
import { spellWords } from "@/lib/spelling";

export async function GET(_req: Request, { params }: { params: Promise<{ projectId: string; clipId: string }> }) {
  const { projectId, clipId } = await params;
  const [clip, words, ws] = await Promise.all([getClip(projectId, clipId), getTranscript(projectId), getWorkspace()]);
  if (!clip || !words) return new Response("Tidak dijumpai", { status: 404 });
  const slug = fileSlug(clip.title);
  return new Response(toSrt(captionLines(spellWords(words, ws.captionSpelling, clip.captionOverrides), clip.startMs, clip.endMs)), {
    headers: {
      "content-type": "application/x-subrip; charset=utf-8",
      "content-disposition": `attachment; filename="${slug}.srt"`,
    },
  });
}
