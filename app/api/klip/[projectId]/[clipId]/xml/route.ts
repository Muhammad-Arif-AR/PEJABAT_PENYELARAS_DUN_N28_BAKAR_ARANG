import { getClip, getProject, getTranscript } from "@/lib/data";
import { fileSlug } from "@/lib/slug";
import { keepSegments } from "@/lib/cuts";
import { toXmeml } from "@/lib/xmeml";

// Edit list for Premiere / DaVinci Resolve (FCP7 XML). See lib/xmeml.ts.
export async function GET(_req: Request, { params }: { params: Promise<{ projectId: string; clipId: string }> }) {
  const { projectId, clipId } = await params;
  const [project, clip, words] = await Promise.all([getProject(projectId), getClip(projectId, clipId), getTranscript(projectId)]);
  if (!project || !clip || !words) return new Response("Tidak dijumpai", { status: 404 });
  const slug = fileSlug(clip.title);
  let fromUrl = "";
  try {
    if (project.sourceUrl) fromUrl = decodeURIComponent(new URL(project.sourceUrl).pathname.split("/").pop() ?? "");
  } catch { /* keep the fallback name */ }
  const fileName = project.fileName || fromUrl || `${fileSlug(project.title)}.mp4`;
  const keep = keepSegments(words, clip.startMs, clip.endMs, clip.deleted ?? []);
  return new Response(toXmeml({ title: clip.title, fileName, sourceDurationMs: project.durationMs, keep, aspect: clip.aspectRatio }), {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "content-disposition": `attachment; filename="${slug}.xml"`,
    },
  });
}
