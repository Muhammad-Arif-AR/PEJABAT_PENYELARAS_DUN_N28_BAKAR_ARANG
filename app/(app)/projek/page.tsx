import Link from "next/link";
import type { Metadata } from "next";
import { listProjects, type Project } from "@/lib/data";
import { formatDuration } from "@/lib/credits";
import { ButtonLink, EmptyState, PageHeader } from "@/components/ui";
import { ImportBar } from "@/components/import-bar";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Projek" };
export const dynamic = "force-dynamic";

const STATUS: Record<Project["status"], string> = {
  uploading: "Memuat naik", queued: "Dalam giliran", transcribing: "Transkripsi", correcting: "Semak ejaan",
  clipping: "Pilih klip", rendering: "Render", done: "Sedia", failed: "Gagal", canceled: "Dibatalkan",
};

export default async function Dashboard() {
  const projects = await listProjects();
  return (
    <>
      <PageHeader title="Projek">
        <ButtonLink href="/projek/baharu">Projek baharu</ButtonLink>
      </PageHeader>
      <ImportBar />
      <div className="h-8" />
      {projects.length === 0 ? (
        <EmptyState title="Belum ada projek" body="Tampal pautan atau muat naik video pertama anda. Kami pilih detik terbaik dan sediakan klip berkapsyen." />
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">
          {projects.map((p) => {
            const running = !["done", "failed", "canceled"].includes(p.status);
            return (
              <li key={p.id}>
                <Link href={`/projek/${p.id}`} className="block overflow-hidden rounded-lg border border-border bg-surface shadow-card hover:shadow-pop">
                  <div className="aspect-video bg-gradient-to-br from-surface-raised to-bg" aria-hidden />
                  <div className="p-3">
                    <h2 className="truncate font-semibold" title={p.title}>{p.title}</h2>
                    <p className={cn("mt-1 text-xs", p.status === "failed" ? "text-danger" : running ? "text-accent" : "text-text-subtle")}>
                      {STATUS[p.status]}{running ? ` · ${p.progress}%` : ""} · {formatDuration(p.durationMs)} · {new Date(p.createdAt).toLocaleDateString("ms-MY")}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
