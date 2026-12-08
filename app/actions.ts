"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  createProject, cancelProject, setSharing, InsufficientCreditsError, SourceRejectedError,
  type AspectRatio, type Language,
} from "@/lib/data";
import { checkRange } from "@/lib/range";
import { toGenre } from "@/lib/genre";

export type CreateState = { error?: string; needUpgrade?: boolean };

const LANGS: Language[] = ["auto", "ms", "en", "ms-en"];
const ASPECTS: AspectRatio[] = ["9:16", "1:1", "16:9"];

export async function createProjectAction(_prev: CreateState, form: FormData): Promise<CreateState> {
  const sourceType = form.get("sourceType") === "url" ? "url" : "upload";
  const durationMs = Number(form.get("durationMs"));
  const language = String(form.get("language")) as Language;
  const aspect = String(form.get("aspectRatio")) as AspectRatio;
  const minClipSec = Number(form.get("minClipSec"));
  const maxClipSec = Number(form.get("maxClipSec"));
  if (!Number.isFinite(durationMs) || durationMs <= 0) return { error: "Tempoh video belum diketahui. Pilih fail atau isi tempoh." };
  if (!LANGS.includes(language) || !ASPECTS.includes(aspect)) return { error: "Tetapan tidak sah." };
  if (!(minClipSec >= 5 && maxClipSec <= 180 && minClipSec < maxClipSec)) return { error: "Panjang klip tidak sah." };
  const range = form.get("useRange") === "on"
    ? checkRange(durationMs, String(form.get("rangeFrom") ?? ""), String(form.get("rangeTo") ?? ""))
    : { ok: true as const, range: null };
  if (!range.ok) return { error: range.error };
  let id: string;
  try {
    const p = await createProject({
      title: String(form.get("title") ?? "").slice(0, 120),
      sourceType,
      sourceUrl: sourceType === "url" ? String(form.get("sourceUrl") ?? "") : undefined,
      fileName: sourceType === "upload" ? String(form.get("fileName") ?? "") : undefined,
      sourceKey: sourceType === "upload" ? String(form.get("sourceKey") ?? "") || undefined : undefined,
      durationMs, language,
      settings: { minClipSec, maxClipSec, aspectRatio: aspect, prompt: String(form.get("prompt") ?? "").slice(0, 500), genre: toGenre(form.get("genre")), range: range.range },
    });
    id = p.id;
  } catch (e) {
    if (e instanceof InsufficientCreditsError) return { error: `Projek ini perlukan ${e.needed} kredit, baki anda ${e.balance}.`, needUpgrade: true };
    if (e instanceof SourceRejectedError) return { error: e.message };
    throw e;
  }
  revalidatePath("/projek");
  redirect(`/projek/${id}`);
}

export async function cancelProjectAction(form: FormData) {
  const id = String(form.get("id"));
  await cancelProject(id);
  revalidatePath(`/projek/${id}`);
}

export async function setSharingAction(form: FormData) {
  const id = String(form.get("id"));
  await setSharing(id, form.get("on") === "1");
  revalidatePath(`/projek/${id}`);
}
