"use server";
import { revalidatePath } from "next/cache";
import {
  addVocabulary, deleteVocabulary, saveBrand, setBrandBumper, DuplicateTermError, getClip, getTranscript, updateClip, updateWorkspaceSettings,
} from "@/lib/data";
import { checkClipEdit } from "@/lib/clip-edit";
import { MAX_TERMS, parseVocabCsv } from "@/lib/vocab";
import { checkBrand, isBumperKind, MAX_LOGO_BYTES } from "@/lib/brand";

export type FormState = { ok?: string; error?: string };

export async function addTermAction(_prev: FormState, form: FormData): Promise<FormState> {
  const term = String(form.get("term") ?? "");
  const sounds = String(form.get("soundsLike") ?? "").split(/[;,]/);
  try {
    const v = await addVocabulary(term, sounds);
    revalidatePath("/jenama");
    return { ok: `"${v.term}" ditambah.` };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Tidak dapat menambah istilah." };
  }
}

export async function deleteTermAction(form: FormData) {
  await deleteVocabulary(String(form.get("id")));
  revalidatePath("/jenama");
}

export async function importTermsAction(_prev: FormState, form: FormData): Promise<FormState> {
  const file = form.get("csv");
  if (!(file instanceof File) || file.size === 0) return { error: "Pilih fail CSV." };
  if (file.size > 200_000) return { error: "Fail CSV terlalu besar (maksimum 200 KB)." };
  const rows = parseVocabCsv(await file.text()).slice(0, MAX_TERMS);
  if (!rows.length) return { error: "Tiada istilah dijumpai. Format: istilah,bunyi seperti 1;bunyi seperti 2" };
  let added = 0, skipped = 0;
  for (const r of rows) {
    try { await addVocabulary(r.term, r.soundsLike); added++; } catch (e) {
      if (e instanceof DuplicateTermError) skipped++; else return { error: `${added} ditambah, kemudian berhenti: ${e instanceof Error ? e.message : "ralat"}` };
    }
  }
  revalidatePath("/jenama");
  return { ok: `${added} istilah ditambah${skipped ? `, ${skipped} sudah ada` : ""}.` };
}

export async function saveSettingsAction(_prev: FormState, form: FormData): Promise<FormState> {
  const spelling = form.get("captionSpelling") === "sebutan" ? "sebutan" : "baku";
  try {
    await updateWorkspaceSettings({ captionSpelling: spelling, learnFromCorrections: form.get("learn") === "on" });
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Tetapan tidak dapat disimpan." };
  }
  revalidatePath("/tetapan");
  return { ok: "Tetapan disimpan." };
}

export async function saveClipAction(_prev: FormState, form: FormData): Promise<FormState> {
  const projectId = String(form.get("projectId"));
  const clipId = String(form.get("clipId"));
  let overrides: Record<string, string> = {};
  try {
    const parsed = JSON.parse(String(form.get("overrides") ?? "{}"));
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      overrides = Object.fromEntries(Object.entries(parsed).filter(([, v]) => typeof v === "string")) as Record<string, string>;
    }
  } catch {
    return { error: "Suntingan tidak sah." };
  }
  let deleted: unknown = [];
  let highlight: unknown = [];
  let timing: unknown = {};
  let scenes: unknown = [];
  try {
    deleted = JSON.parse(String(form.get("deleted") ?? "[]"));
    highlight = JSON.parse(String(form.get("highlight") ?? "[]"));
    timing = JSON.parse(String(form.get("timing") ?? "{}"));
    scenes = JSON.parse(String(form.get("scenes") ?? "[]"));
  } catch {
    return { error: "Suntingan tidak sah." };
  }
  const [clip, words] = await Promise.all([getClip(projectId, clipId), getTranscript(projectId)]);
  if (!clip || !words) return { error: "Klip tidak dijumpai." };
  const r = checkClipEdit(words, { startIndex: Number(form.get("startIndex")), endIndex: Number(form.get("endIndex")), overrides, cropX: form.get("cropX") ?? undefined, preset: form.get("preset") ?? undefined, deleted, highlight, timing, scenes });
  if (!r.ok) return { error: r.error };
  try {
    await updateClip(projectId, clipId, r.edit, r.corrections);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Tidak dapat disimpan." };
  }
  revalidatePath(`/projek/${projectId}`);
  revalidatePath(`/projek/${projectId}/klip/${clipId}`);
  return { ok: "Disimpan." };
}

export async function saveBrandAction(_prev: FormState, form: FormData): Promise<FormState> {
  const file = form.get("logo");
  let logo: Uint8Array | null = null;
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_LOGO_BYTES) return { error: "Logo terlalu besar. Hadnya 200 KB." };
    logo = new Uint8Array(await file.arrayBuffer());
  }
  const checked = checkBrand({
    highlight: form.get("highlight"), font: form.get("font"), logoPosition: form.get("logoPosition"), removeLogo: form.get("removeLogo") === "on", logo,
  });
  if (!checked.ok) return { error: checked.error };
  try {
    await saveBrand(checked.input);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Templat jenama tidak dapat disimpan." };
  }
  revalidatePath("/jenama");
  return { ok: "Templat jenama disimpan. Ia digunakan pada eksport MP4 seterusnya." };
}

export async function setBrandBumperAction(kind: unknown, key: string | null): Promise<FormState> {
  if (!isBumperKind(kind)) return { error: "Jenis klip tidak sah." };
  try {
    await setBrandBumper(kind, key);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Klip tidak dapat disimpan." };
  }
  revalidatePath("/jenama");
  const name = kind === "intro" ? "Intro" : "Outro";
  return { ok: key ? `${name} disimpan. Ia disambung pada eksport MP4 seterusnya.` : `${name} dibuang.` };
}
