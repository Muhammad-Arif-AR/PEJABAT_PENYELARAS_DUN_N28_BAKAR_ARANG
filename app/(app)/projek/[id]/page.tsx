import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProject, listClips, getTranscript, isDemo } from "@/lib/data";
import { r2On, siteUrl } from "@/lib/env";
import { SharePanel } from "@/components/share-panel";
import { captionLines } from "@/lib/captions";
import { cancelProjectAction } from "@/app/actions";
import { ButtonLink, EmptyState, PageHeader, Panel, Button } from "@/components/ui";
import { ProgressStages } from "@/components/stages";
import { Poller } from "@/components/poller";
import { ClipGallery } from "@/components/clip-gallery";
import { formatDuration } from "@/lib/credits";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = await getProject((await params).id);
  return { title: p?.title ?? "Projek" };
}

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await getProject(id);
  if (!p) notFound();

  if (p.status === "failed" || p.status === "canceled") {
    return (
      <>
        <PageHeader title={p.title} />
        <EmptyState
          title={p.status === "failed" ? "Pemprosesan gagal" : "Projek dibatalkan"}
          body={p.error ?? "Kredit yang ditahan untuk projek ini telah dipulangkan."}
          action={<ButtonLink href="/projek/baharu">Cuba dengan video lain</ButtonLink>}
        />
      </>
    );
  }

  if (p.status !== "done") {
    return (
      <>
        <Poller />
        <PageHeader title={p.title} />
        <Panel className="grid gap-5">
          <p className="text-text-muted">Video {formatDuration(p.durationMs)} sedang diproses. Anda boleh tutup halaman ini; kami akan hantar e-mel apabila klip sedia.</p>
          <ProgressStages status={p.status} progress={p.progress} />
          <form action={cancelProjectAction}>
            <input type="hidden" name="id" value={p.id} />
            <Button variant="ghost" size="sm">Batal dan pulangkan {p.creditsHeld} kredit</Button>
          </form>
        </Panel>
      </>
    );
  }

  const [clips, words] = await Promise.all([listClips(p.id), getTranscript(p.id)]);
  const firstLines = Object.fromEntries(clips.map((c) => [c.id, captionLines(words ?? [], c.startMs, c.endMs)[0]?.text ?? ""]));
  return (
    <>
      <PageHeader title={p.title} />
      <p className="-mt-4 mb-6 text-text-muted">{clips.length} klip daripada video {formatDuration(p.durationMs)} · {p.creditsUsed} kredit digunakan</p>
      <SharePanel projectId={p.id} url={p.shareSlug ? `${siteUrl}/s/${p.shareSlug}` : null} />
      {clips.length === 0 ? (
        <EmptyState title="Tiada detik yang sesuai dijumpai" body="Cuba julat panjang klip yang lain atau tambah arahan tentang apa yang perlu dicari." />
      ) : (
        <ClipGallery projectId={p.id} clips={clips} firstLines={firstLines} mp4Enabled={!isDemo && r2On} />
      )}
    </>
  );
}
