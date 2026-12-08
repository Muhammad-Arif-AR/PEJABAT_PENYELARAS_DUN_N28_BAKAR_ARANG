import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSharedProject } from "@/lib/data";
import { formatDuration } from "@/lib/credits";
import { ButtonLink } from "@/components/ui";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

// Share links are unlisted: keep them out of search results.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getSharedProject((await params).slug);
  return { title: p ? `${p.title} · klip dikongsi` : "Pautan tidak sah", robots: { index: false, follow: false } };
}

// S13: read-only gallery of a shared project. Shows only what SharedProject carries.
export default async function Shared({ params }: Props) {
  const p = await getSharedProject((await params).slug);
  if (!p) notFound();
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <p className="mb-2 text-sm text-text-muted">Klip dikongsi</p>
      <h1 className="text-xl break-words">{p.title}</h1>
      <p className="mt-1 mb-8 text-text-muted">{p.clips.length} klip daripada video {formatDuration(p.durationMs)}</p>
      {p.clips.length === 0 ? (
        <p className="text-text-muted">Tiada klip dalam projek ini.</p>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {p.clips.map((c) => (
            <li key={c.id} className="flex flex-col overflow-hidden rounded-lg border border-border bg-surface">
              {c.previewUrl ? (
                <video src={c.previewUrl} controls playsInline preload="metadata" className="aspect-[9/16] w-full bg-black object-contain"
                  aria-label={`Pratonton: ${c.title}`} />
              ) : (
                <div className="flex aspect-[9/16] items-center justify-center bg-surface-raised p-5 text-center text-lg font-semibold">
                  “{c.firstLine}”
                </div>
              )}
              <div className="grid gap-1 p-4">
                <h2 className="text-base break-words">{c.title}</h2>
                <p className="text-sm text-text-muted">{formatDuration(c.endMs - c.startMs)}</p>
                {c.description && <p className="text-sm">{c.description}</p>}
                {c.hashtags.length > 0 && <p className="text-sm text-text-muted">{c.hashtags.map((h) => `#${h.replace(/^#/, "")}`).join(" ")}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
      <footer className="mt-12 flex flex-wrap items-center gap-3 border-t border-border pt-6 text-sm text-text-muted">
        Dibuat dengan Klip Melayu.
        <ButtonLink href="/" variant="ghost" size="sm">Ketahui lebih lanjut</ButtonLink>
      </footer>
    </main>
  );
}
