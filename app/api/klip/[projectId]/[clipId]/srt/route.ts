import { getClip, getTranscript } from "@/lib/data";
import { captionLines, toSrt } from "@/lib/captions";
import { fileSlug } from "@/lib/slug";
import { withOverrides } from "@/lib/clip-edit";

export async function GET(_req: Request, { params }: { params: Promise<{ projectId: string; clipId: string }> }) {
  const { projectId, clipId } = await params;
  const [clip, words] = await Promise.all([getClip(projectId, clipId), getTranscript(projectId)]);
  if (!clip || !words) return new Response("Tidak dijumpai", { status: 404 });
  const slug = fileSlug(clip.title);
  return new Response(toSrt(captionLines(withOverrides(words, clip.captionOverrides), clip.startMs, clip.endMs)), {
    headers: {
      "content-type": "application/x-subrip; charset=utf-8",
      "content-disposition": `attachment; filename="${slug}.srt"`,
    },
  });
}
