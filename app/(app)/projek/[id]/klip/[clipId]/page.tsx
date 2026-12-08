import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getClip, getProject, getTranscript } from "@/lib/data";
import { captionLines } from "@/lib/captions";
import { withOverrides } from "@/lib/clip-edit";
import { formatDuration } from "@/lib/credits";
import { ButtonLink, PageHeader, Panel, ScorePill, buttonClass } from "@/components/ui";
import { CopyButton } from "@/components/copy-button";
import { cn } from "@/lib/cn";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Klip" };

const LABELS: Array<[keyof import("@/lib/data").ScoreBreakdown, string]> = [["hook", "Hook"], ["flow", "Aliran"], ["value", "Nilai"], ["trend", "Trend"]];

export default async function ClipPage({ params }: { params: Promise<{ id: string; clipId: string }> }) {
  const { id, clipId } = await params;
  const [project, clip, rawWords] = await Promise.all([getProject(id), getClip(id, clipId), getTranscript(id)]);
  if (!project || !clip || !rawWords) notFound();
  const words = withOverrides(rawWords, clip.captionOverrides);
  const inClip = words.filter((w) => w.s >= clip.startMs && w.e <= clip.endMs);
  const lines = captionLines(words, clip.startMs, clip.endMs);
  const unsure = inClip.filter((w) => w.conf < 0.7).length;
  const caption = `${clip.title}\n\n${clip.description}\n\n${clip.hashtags.join(" ")}`;

  return (
    <>
      <nav aria-label="Laluan" className="mb-2 text-xs text-text-subtle">
        <Link href={`/projek/${id}`} className="hover:text-text">← {project.title}</Link>
      </nav>
      <PageHeader title={clip.title}>
        <ButtonLink href={`/projek/${id}/klip/${clip.id}/edit`} variant="secondary">Edit</ButtonLink>
        <a href={`/api/klip/${id}/${clip.id}/srt`} download className={buttonClass()}>Muat turun SRT</a>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_1fr]">
        <div className="grid content-start gap-4">
          {clip.previewUrl ? (
            <video src={clip.previewUrl} controls playsInline preload="metadata"
              className={cn("w-full max-w-[320px] rounded-lg bg-black", clip.aspectRatio === "9:16" ? "aspect-[9/16]" : clip.aspectRatio === "1:1" ? "aspect-square" : "aspect-video")}>
              Pelayar anda tidak dapat memainkan video ini.
            </video>
          ) : (
            <>
              <div className="relative flex aspect-[9/16] w-full max-w-[320px] items-end justify-center rounded-lg bg-gradient-to-b from-surface-raised to-bg px-4 pb-[22%]">
                <p className="text-center font-caption text-xl font-extrabold uppercase leading-tight text-white [text-shadow:0_2px_0_#000,0_0_6px_#000]">{lines[0]?.text}</p>
                <span className="absolute right-2 top-2 rounded-pill bg-black/60 px-2 py-0.5 text-xs text-white">{formatDuration(clip.endMs - clip.startMs)}</span>
              </div>
              <p className="text-xs text-text-subtle">Pratonton video muncul setelah worker merender klip ini.</p>
            </>
          )}
        </div>

        <div className="grid content-start gap-4">
          <Panel>
            <div className="mb-4 flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 font-semibold">Skor <ScorePill score={clip.score} /></span>
              <span className="text-xs text-text-subtle">Anggaran AI, bukan jaminan tontonan</span>
            </div>
            <dl className="grid max-w-md grid-cols-[72px_1fr_32px] items-center gap-x-3 gap-y-2">
              {LABELS.map(([k, label]) => (
                <div key={k} className="contents">
                  <dt>{label}</dt>
                  <dd className="h-2 overflow-hidden rounded-pill bg-surface-raised"><div className="h-full bg-accent" style={{ width: `${clip.scoreBreakdown[k]}%` }} /></dd>
                  <dd className="text-right tabular-nums">{clip.scoreBreakdown[k]}</dd>
                </div>
              ))}
            </dl>
          </Panel>

          <Panel>
            <div className="mb-2 flex items-center justify-between"><h2 className="font-semibold">Kapsyen untuk siaran</h2><CopyButton text={caption} /></div>
            <p>{clip.description}</p>
            <p className="mt-2 text-accent">{clip.hashtags.join(" ")}</p>
          </Panel>

          <Panel>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold">Transkrip</h2>
              {unsure > 0 && <span className="text-xs text-warning">{unsure} perkataan perlu disemak</span>}
            </div>
            <p className="text-base leading-8">
              {inClip.map((w, n) => {
                const newLang = n === 0 || inClip[n - 1].lang !== w.lang;
                return (
                  <span key={w.i}>
                    {newLang && <span className="mr-1 rounded-sm border border-border px-1 align-[2px] text-[10px] font-semibold leading-4 text-text-muted">{w.lang === "ms" ? "BM" : "EN"}</span>}
                    <span className={cn("rounded-sm px-0.5", w.conf < 0.7 && "underline decoration-word-unsure decoration-dotted decoration-2 underline-offset-4")}
                      title={w.conf < 0.7 ? "Semak perkataan ini" : undefined}>{w.w}</span>{" "}
                  </span>
                );
              })}
            </p>
          </Panel>
        </div>
      </div>
    </>
  );
}
