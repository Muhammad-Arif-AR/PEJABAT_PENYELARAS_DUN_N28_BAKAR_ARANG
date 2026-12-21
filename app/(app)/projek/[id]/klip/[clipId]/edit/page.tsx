import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getClip, getProject, getTranscript, listVocabulary } from "@/lib/data";
import { PageHeader } from "@/components/ui";
import { ClipEditor } from "@/components/clip-editor";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Edit klip" };

const CONTEXT_MS = 30_000; // words this far either side can be pulled into the clip

export default async function EditPage({ params }: { params: Promise<{ id: string; clipId: string }> }) {
  const { id, clipId } = await params;
  const [project, clip, words, vocab] = await Promise.all([getProject(id), getClip(id, clipId), getTranscript(id), listVocabulary()]);
  if (!project || !clip || !words) notFound();
  const inClip = words.filter((w) => w.s >= clip.startMs && w.e <= clip.endMs);
  if (!inClip.length) notFound();
  const near = words.filter((w) => w.e >= clip.startMs - CONTEXT_MS && w.s <= clip.endMs + CONTEXT_MS);
  return (
    <>
      <nav aria-label="Laluan" className="mb-2 text-xs text-text-subtle">
        <Link href={`/projek/${id}/klip/${clip.id}`} className="hover:text-text">← {clip.title}</Link>
      </nav>
      <PageHeader title="Edit klip" />
      <ClipEditor projectId={id} clipId={clip.id} words={near}
        start={inClip[0].i} end={inClip[inClip.length - 1].i} overrides={clip.captionOverrides ?? {}}
        aspect={clip.aspectRatio} cropX={clip.cropX ?? null} preset={clip.captionPreset ?? "kunyit"} deleted={clip.deleted ?? []}
        highlight={clip.highlight ?? []} timing={clip.timing ?? {}} scenes={clip.scenes ?? []} terms={vocab.map((v) => v.term)} />
    </>
  );
}
