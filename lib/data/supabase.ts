import "server-only";
import { createHash } from "node:crypto";
import { creditsFor } from "../credits.ts";
import { billableMs } from "../range.ts";
import { MAX_TERMS, cleanSoundsLike, cleanTerm } from "../vocab.ts";
import { r2On } from "../env.ts";
import { deleteObject, objectSize, putObject, signedView } from "../r2.ts";
import { DEFAULT_FONT, DEFAULT_HIGHLIGHT, isBumperKey, isFont, isHex, isLogoPosition, MAX_BUMPER_BYTES, type Brand, type BrandInput, type BumperKind } from "../brand.ts";
import { checkLink } from "../sources.ts";
import type { CaptionLanguage } from "../languages.ts";
import { toGenre } from "../genre.ts";
import { isShareSlug, newShareSlug, sharedFirstLine } from "../share.ts";
import { cleanPayerRef, MAX_PENDING, newReference, packageFor } from "../manual-pay.ts";
import { adminClient, currentUser, userClient } from "../supabase/server.ts";
import {
  DuplicateTermError, InsufficientCreditsError, SourceRejectedError,
  type AspectRatio, type Clip, type ClipEdit, type ExportInfo, type VocabTerm, type WorkspaceSettings, type NewProjectInput, type Project, type SharedProject, type Word, type Workspace,
  type ManualPayment, type ExportFormat,
} from "./types.ts";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

function toProject(r: Row): Project {
  const s = r.settings ?? {};
  return {
    id: r.id, workspaceId: r.workspace_id, title: r.title,
    sourceType: r.source_type === "upload" ? "upload" : "url",
    sourceUrl: r.source_url, fileName: s.file_name ?? null,
    durationMs: r.duration_ms ?? 0, language: r.language,
    settings: { minClipSec: s.min_clip_sec ?? 15, maxClipSec: s.max_clip_sec ?? 90, aspectRatio: s.aspect_ratio ?? "9:16", prompt: s.prompt ?? "", genre: toGenre(s.genre),
      range: s.range_start_ms != null || s.range_end_ms != null ? { startMs: s.range_start_ms ?? 0, endMs: s.range_end_ms ?? r.duration_ms } : null },
    status: r.status, progress: r.progress, error: r.error,
    creditsHeld: r.credits_held, creditsUsed: r.credits_used, createdAt: r.created_at,
    shareSlug: r.visibility === "public" ? r.share_slug ?? null : null,
  };
}

function toClip(r: Row): Clip {
  return {
    id: r.id, projectId: r.project_id, rank: r.rank, startMs: r.start_ms, endMs: r.end_ms,
    title: r.title, description: r.description, hashtags: r.hashtags ?? [], score: r.score,
    scoreBreakdown: { hook: 0, flow: 0, value: 0, trend: 0, ...(r.score_breakdown ?? {}) },
    aspectRatio: r.aspect_ratio, previewUrl: null,
    captionOverrides: r.edits?.caption_overrides ?? {},
    cropX: typeof r.edits?.crop_x === "number" ? r.edits.crop_x : null,
    captionPreset: r.caption_style?.preset ?? "kunyit",
    deleted: Array.isArray(r.edits?.deleted) ? r.edits.deleted : [],
    highlight: Array.isArray(r.edits?.highlight) ? r.edits.highlight : [],
    timing: r.edits?.timing && typeof r.edits.timing === "object" ? r.edits.timing : {},
    scenes: Array.isArray(r.edits?.crop_scenes) ? r.edits.crop_scenes : [],
  };
}

async function withPreview(r: Row): Promise<Clip> {
  const c = toClip(r);
  if (r2On && r.preview_key && r.status === "ready") c.previewUrl = await signedView(r.preview_key);
  return c;
}

function fail(what: string, error: { message: string } | null): never {
  throw new Error(`${what}: ${error?.message ?? "unknown error"}`);
}

export async function getWorkspace(): Promise<Workspace> {
  const sb = await userClient();
  const { data, error } = await sb.from("workspaces").select("id, name, plan, caption_spelling, learn_from_corrections, plan_until").order("created_at").limit(1).single();
  if (error || !data) fail("workspace", error);
  return {
    id: data.id, name: data.name, plan: data.plan, captionSpelling: data.caption_spelling,
    learnFromCorrections: data.learn_from_corrections, planUntil: data.plan_until ?? null,
  };
}

export async function getCreditBalance(): Promise<number> {
  const ws = await getWorkspace();
  const sb = await userClient();
  const { data, error } = await sb.rpc("my_credit_balance", { ws: ws.id });
  if (error) fail("credit balance", error);
  return data ?? 0;
}

export async function listProjects(): Promise<Project[]> {
  const sb = await userClient();
  const { data, error } = await sb.from("projects").select("*").order("created_at", { ascending: false }).limit(100);
  if (error) fail("projects", error);
  return (data ?? []).map(toProject);
}

export async function getProject(id: string): Promise<Project | null> {
  const sb = await userClient();
  const { data, error } = await sb.from("projects").select("*").eq("id", id).maybeSingle();
  if (error) fail("project", error);
  return data ? toProject(data) : null;
}

export async function createProject(input: NewProjectInput): Promise<Project> {
  if (input.sourceType === "url") {
    const c = checkLink(input.sourceUrl ?? "");
    if (!c.ok) throw new SourceRejectedError(c.reason);
  } else if (!input.sourceKey) {
    throw new SourceRejectedError("Fail belum dimuat naik.");
  }
  const ws = await getWorkspace();
  const sb = await userClient();
  const { data: user } = await sb.auth.getUser();
  const needed = creditsFor(billableMs(input.durationMs, input.settings.range));

  // RLS proves membership on insert; status and credits are then set by the service role.
  const { data: row, error } = await sb.from("projects").insert({
    workspace_id: ws.id, created_by: user.user?.id, title: input.title || "Tanpa tajuk",
    source_type: input.sourceType, source_url: input.sourceUrl ?? null,
    language: input.language,
    settings: {
      min_clip_sec: input.settings.minClipSec, max_clip_sec: input.settings.maxClipSec,
      aspect_ratio: input.settings.aspectRatio, prompt: input.settings.prompt, genre: input.settings.genre ?? "auto", file_name: input.fileName ?? null,
      ...(input.settings.range ? { range_start_ms: input.settings.range.startMs, range_end_ms: input.settings.range.endMs } : {}),
    },
  }).select("id").single();
  if (error || !row) fail("create project", error);

  const admin = adminClient();
  const { error: holdErr } = await admin.rpc("hold_credits", { ws: ws.id, proj: row.id, needed });
  if (holdErr) {
    await admin.from("projects").delete().eq("id", row.id);
    if (holdErr.message.includes("insufficient_credits")) {
      throw new InsufficientCreditsError(needed, await getCreditBalance());
    }
    fail("hold credits", holdErr);
  }
  const { error: upErr } = await admin.from("projects").update({
    status: "queued", duration_ms: Math.round(input.durationMs), source_key: input.sourceKey ?? null,
  }).eq("id", row.id);
  if (upErr) fail("queue project", upErr);
  const { error: jobErr } = await admin.from("jobs").insert({ kind: "process_project", project_id: row.id });
  if (jobErr) fail("enqueue", jobErr);
  void wakeWorker();
  return (await getProject(row.id))!;
}

async function wakeWorker() {
  const url = process.env.WORKER_WAKE_URL;
  if (!url) return;
  try {
    await fetch(url, { method: "POST", headers: { authorization: `Bearer ${process.env.WORKER_SHARED_SECRET ?? ""}` }, signal: AbortSignal.timeout(3000) });
  } catch {
    // the worker also polls; a missed wake only delays the job
  }
}

export async function cancelProject(id: string): Promise<void> {
  const p = await getProject(id); // RLS: only members get a row back
  if (!p || ["done", "failed", "canceled"].includes(p.status)) return;
  const admin = adminClient();
  await admin.from("jobs").update({ status: "failed", last_error: "canceled by user" }).eq("project_id", id).in("status", ["queued", "running"]);
  await admin.from("projects").update({ status: "canceled" }).eq("id", id);
  const { error } = await admin.rpc("release_credits", { proj: id });
  if (error) fail("release credits", error);
}

export async function listClips(projectId: string): Promise<Clip[]> {
  const sb = await userClient();
  const { data, error } = await sb.from("clips").select("*").eq("project_id", projectId).order("score", { ascending: false });
  if (error) fail("clips", error);
  return Promise.all((data ?? []).map(withPreview));
}

export async function getClip(projectId: string, clipId: string): Promise<Clip | null> {
  const sb = await userClient();
  const { data, error } = await sb.from("clips").select("*").eq("project_id", projectId).eq("id", clipId).maybeSingle();
  if (error) fail("clip", error);
  return data ? withPreview(data) : null;
}

export async function updateClip(
  projectId: string, clipId: string, edit: ClipEdit, corrections: Array<{ i: number; wrong: string; corrected: string }>,
): Promise<void> {
  const sb = await userClient();
  const { data: cur, error: e0 } = await sb.from("clips").select("id, workspace_id, start_ms, end_ms, edits, caption_style")
    .eq("project_id", projectId).eq("id", clipId).maybeSingle(); // RLS: members only
  if (e0) fail("clip", e0);
  if (!cur) throw new Error("Klip tidak dijumpai.");
  const { error } = await sb.from("clips").update({
    start_ms: edit.startMs, end_ms: edit.endMs,
    edits: { ...(cur.edits ?? {}), caption_overrides: edit.captionOverrides, crop_x: edit.cropX, deleted: edit.deleted, highlight: edit.highlight, timing: edit.timing, crop_scenes: edit.scenes },
    caption_style: { ...(cur.caption_style ?? {}), preset: edit.preset },
  }).eq("id", clipId);
  if (error) fail("save clip", error);
  if (cur.start_ms !== edit.startMs || cur.end_ms !== edit.endMs || (cur.edits?.crop_x ?? null) !== edit.cropX
    || (cur.caption_style?.preset ?? "kunyit") !== edit.preset
    || JSON.stringify(cur.edits?.deleted ?? []) !== JSON.stringify(edit.deleted)
    || JSON.stringify(cur.edits?.highlight ?? []) !== JSON.stringify(edit.highlight)
    || JSON.stringify(cur.edits?.timing ?? {}) !== JSON.stringify(edit.timing)
    || JSON.stringify(cur.edits?.crop_scenes ?? []) !== JSON.stringify(edit.scenes)) {
    // the old preview shows the old cut or framing; the gallery falls back to text until a new render
    await adminClient().from("clips").update({ preview_key: null }).eq("id", clipId).eq("workspace_id", cur.workspace_id);
  }
  const ws = await getWorkspace();
  if (ws.learnFromCorrections && corrections.length) {
    const { data: p } = await sb.from("projects").select("asr_engine").eq("id", projectId).maybeSingle();
    await sb.from("caption_corrections").insert(corrections.map((c) => ({
      workspace_id: cur.workspace_id, clip_id: clipId, word_index: c.i, wrong: c.wrong, corrected: c.corrected,
      asr_engine: p?.asr_engine ?? null,
    })));
  }
}

export async function setSharing(projectId: string, on: boolean): Promise<string | null> {
  const sb = await userClient();
  const { data: cur, error: e0 } = await sb.from("projects").select("status, visibility, share_slug").eq("id", projectId).maybeSingle(); // RLS
  if (e0) fail("project", e0);
  if (!cur || cur.status !== "done") throw new Error("Hanya projek yang siap boleh dikongsi.");
  const slug = on ? (cur.visibility === "public" && cur.share_slug ? cur.share_slug : newShareSlug()) : null;
  const { error } = await sb.from("projects").update({ visibility: on ? "public" : "private", share_slug: slug }).eq("id", projectId);
  if (error) fail("share", error);
  return slug;
}

// Public page lookup: the service role reads only a project that is public and done, and
// returns only the fields in SharedProject. There is no anon policy on these tables.
export async function getSharedProject(slug: string): Promise<SharedProject | null> {
  if (!isShareSlug(slug)) return null;
  const admin = adminClient();
  const { data: p, error } = await admin.from("projects").select("id, title, duration_ms, workspaces(caption_spelling)")
    .eq("share_slug", slug).eq("visibility", "public").eq("status", "done").maybeSingle();
  if (error) fail("shared project", error);
  if (!p) return null;
  const [{ data: rows, error: e1 }, { data: t }] = await Promise.all([
    admin.from("clips").select("*").eq("project_id", p.id).order("score", { ascending: false }),
    admin.from("transcripts").select("words").eq("project_id", p.id).maybeSingle(),
  ]);
  if (e1) fail("shared clips", e1);
  const words = (t?.words as Word[] | undefined) ?? [];
  const spelling = (p as Row).workspaces?.caption_spelling === "sebutan" ? "sebutan" : "baku";
  const clips = await Promise.all((rows ?? []).map(withPreview));
  return {
    title: p.title, durationMs: p.duration_ms ?? 0,
    clips: clips.map((c) => ({
      id: c.id, title: c.title, description: c.description, hashtags: c.hashtags, startMs: c.startMs, endMs: c.endMs,
      aspectRatio: c.aspectRatio, previewUrl: c.previewUrl, firstLine: sharedFirstLine(words, c, spelling),
    })),
  };
}

export async function getTranscript(projectId: string): Promise<Word[] | null> {
  const sb = await userClient();
  const { data, error } = await sb.from("transcripts").select("words").eq("project_id", projectId).maybeSingle();
  if (error) fail("transcript", error);
  return (data?.words as Word[] | undefined) ?? null;
}

// RLS: only owners/admins may update the workspace; the column grant limits what they can change.
export async function updateWorkspaceSettings(v: WorkspaceSettings): Promise<void> {
  const ws = await getWorkspace();
  const sb = await userClient();
  const { data, error } = await sb.from("workspaces")
    .update({ caption_spelling: v.captionSpelling, learn_from_corrections: v.learnFromCorrections })
    .eq("id", ws.id).select("id");
  if (error) fail("settings", error);
  if (!data?.length) throw new Error("Hanya pemilik atau admin boleh menukar tetapan ini.");
}

function toTerm(r: Row): VocabTerm {
  return { id: r.id, term: r.term, soundsLike: r.sounds_like ?? [], source: r.source };
}

export async function listVocabulary(): Promise<VocabTerm[]> {
  const ws = await getWorkspace();
  const sb = await userClient();
  const { data, error } = await sb.from("vocabulary_terms").select("*").eq("workspace_id", ws.id).order("term").limit(MAX_TERMS);
  if (error) fail("vocabulary", error);
  return (data ?? []).map(toTerm);
}

export async function addVocabulary(rawTerm: string, rawSounds: string[]): Promise<VocabTerm> {
  const term = cleanTerm(rawTerm);
  if (!term) throw new Error("Istilah kosong.");
  const ws = await getWorkspace();
  const sb = await userClient();
  const { count } = await sb.from("vocabulary_terms").select("id", { count: "exact", head: true }).eq("workspace_id", ws.id);
  if ((count ?? 0) >= MAX_TERMS) throw new Error(`Kamus penuh (${MAX_TERMS} istilah).`);
  const { data, error } = await sb.from("vocabulary_terms")
    .insert({ workspace_id: ws.id, term, sounds_like: cleanSoundsLike(rawSounds, term), source: "user" })
    .select("*").single();
  if (error?.code === "23505") throw new DuplicateTermError(term);
  if (error || !data) fail("add term", error);
  return toTerm(data);
}

export async function deleteVocabulary(id: string): Promise<void> {
  const sb = await userClient();
  const { error } = await sb.from("vocabulary_terms").delete().eq("id", id); // RLS: members of its workspace
  if (error) fail("delete term", error);
}

function toExport(r: Row, clipTitle: string): ExportInfo {
  return { id: r.id, status: r.status, error: r.error, fileKey: r.file_key, expiresAt: r.expires_at, clipTitle,
    format: r.format, language: r.caption_language ?? null };
}

// Final-quality render, done by the worker. Re-uses an earlier render of the same clip with
// the same edits and options (the exports_dedupe index), so a second click costs nothing.
// aspect: render this clip in another shape than the one it was made in (the crop follows the
// same framing edits); omitted, the clip's own aspect ratio. language: captions translated by
// the worker; omitted, the spoken language (a plain SRT is made on the spot by its own route).
export async function requestExport(projectId: string, clipId: string, format: ExportFormat, aspect?: AspectRatio,
  language?: CaptionLanguage): Promise<ExportInfo> {
  const sb = await userClient();
  const { data: clip, error } = await sb.from("clips")
    .select("id, title, workspace_id, aspect_ratio, edits, caption_style, workspaces(plan)")
    .eq("project_id", projectId).eq("id", clipId).maybeSingle(); // RLS: members only
  if (error) fail("clip", error);
  if (!clip) throw new Error("Klip tidak dijumpai.");
  const { data: user } = await sb.auth.getUser();
  const plan = (clip.workspaces as unknown as { plan: string } | null)?.plan ?? "free";
  const row = {
    clip_id: clip.id, workspace_id: clip.workspace_id, format, resolution: "1080p", aspect_ratio: aspect ?? clip.aspect_ratio,
    watermark: plan === "free", caption_language: language ?? null,
    edits_hash: createHash("sha256").update(JSON.stringify([clip.edits ?? {}, clip.caption_style ?? {}])).digest("hex"),
  };
  const admin = adminClient();
  const { data: existing } = await admin.from("exports").select("*")
    .eq("clip_id", row.clip_id).eq("format", row.format).eq("resolution", row.resolution)
    .eq("aspect_ratio", row.aspect_ratio).eq("watermark", row.watermark).eq("edits_hash", row.edits_hash)
    .filter("caption_language", row.caption_language ? "eq" : "is", row.caption_language ?? null)
    .in("status", ["queued", "rendering", "ready"]).maybeSingle();
  if (existing) {
    const expired = existing.status === "ready" && existing.expires_at && new Date(existing.expires_at) < new Date();
    if (!expired) return toExport(existing, clip.title);
    // the file was cleaned up: render it again under the same row
    const { error: e1 } = await admin.from("exports")
      .update({ status: "queued", file_key: null, expires_at: null, error: null }).eq("id", existing.id);
    if (e1) fail("export", e1);
    await admin.from("jobs").insert({ kind: "render_export", export_id: existing.id });
    void wakeWorker();
    return toExport({ ...existing, status: "queued", file_key: null, expires_at: null }, clip.title);
  }
  const { data: ex, error: e2 } = await admin.from("exports")
    .insert({ ...row, requested_by: user.user?.id ?? null }).select("*").single();
  if (e2 || !ex) fail("export", e2);
  const { error: e3 } = await admin.from("jobs").insert({ kind: "render_export", export_id: ex.id });
  if (e3) fail("enqueue export", e3);
  void wakeWorker();
  return toExport(ex, clip.title);
}

export async function getExport(id: string): Promise<ExportInfo | null> {
  const sb = await userClient();
  const { data, error } = await sb.from("exports").select("*, clips(title)").eq("id", id).maybeSingle(); // RLS
  if (error) fail("export", error);
  if (!data) return null;
  return toExport(data, (data.clips as unknown as { title: string } | null)?.title ?? "klip");
}

export const isDemo = false;

// One brand row per workspace ("Utama"). Members read it through RLS; writes go through the
// service role here, after getWorkspace() (user client, RLS) proved membership, so logo_key
// can only ever point inside ws/{id}/brand/ (see migration 20261208000005).
export async function getBrand(): Promise<Brand> {
  const ws = await getWorkspace();
  const sb = await userClient();
  const { data, error } = await sb.from("brand_templates").select("colors, font_family, logo_key, logo_position, intro_key, outro_key")
    .eq("workspace_id", ws.id).order("created_at").limit(1).maybeSingle();
  if (error) fail("brand", error);
  const highlight = isHex(data?.colors?.highlight) ? data.colors.highlight : DEFAULT_HIGHLIGHT;
  const logoPosition = isLogoPosition(data?.logo_position) ? data.logo_position : "tr";
  const logoUrl = data?.logo_key && r2On ? await signedView(data.logo_key) : null;
  const font = isFont(data?.font_family) ? data.font_family : DEFAULT_FONT;
  const view = async (k: unknown) => (typeof k === "string" && r2On ? signedView(k) : null);
  const [introUrl, outroUrl] = await Promise.all([view(data?.intro_key), view(data?.outro_key)]);
  return { highlight, font, logoPosition, logoUrl, introUrl, outroUrl };
}

export async function saveBrand(v: BrandInput): Promise<void> {
  const ws = await getWorkspace();
  const admin = adminClient();
  const { data: cur, error: e0 } = await admin.from("brand_templates").select("id, colors, logo_key")
    .eq("workspace_id", ws.id).order("created_at").limit(1).maybeSingle();
  if (e0) fail("brand", e0);
  let logoKey: string | null = cur?.logo_key ?? null;
  if (v.logo && v.logo !== "remove") {
    if (!r2On) throw new Error("Storan fail belum disambung, jadi logo tidak dapat dimuat naik.");
    const key = `ws/${ws.id}/brand/logo.${v.logo.type === "image/png" ? "png" : "jpg"}`;
    await putObject(key, v.logo.bytes, v.logo.type);
    if (logoKey && logoKey !== key) await deleteObject(logoKey).catch(() => {});
    logoKey = key;
  } else if (v.logo === "remove") {
    if (logoKey && r2On) await deleteObject(logoKey).catch(() => {});
    logoKey = null;
  }
  const row = { colors: { ...(cur?.colors ?? {}), highlight: v.highlight }, logo_key: logoKey, logo_position: v.logoPosition, font_family: v.font };
  const { error } = cur
    ? await admin.from("brand_templates").update(row).eq("id", cur.id)
    : await admin.from("brand_templates").insert({ ...row, workspace_id: ws.id, name: "Utama" });
  if (error) fail("save brand", error);
}

// key: what /api/jenama/klip signed for this workspace, now uploaded; null removes the clip.
export async function setBrandBumper(kind: BumperKind, key: string | null): Promise<void> {
  const ws = await getWorkspace();
  if (key !== null) {
    if (!isBumperKey(key, ws.id, kind)) throw new Error("Fail tidak sah.");
    if (!r2On) throw new Error("Storan fail belum disambung.");
    const size = await objectSize(key);
    if (size === null) throw new Error("Fail belum selesai dimuat naik. Cuba lagi.");
    if (size > MAX_BUMPER_BYTES) {
      await deleteObject(key).catch(() => {});
      throw new Error("Fail terlalu besar. Hadnya 50 MB.");
    }
  }
  const field = kind === "intro" ? "intro_key" : "outro_key";
  const admin = adminClient();
  const { data: cur, error: e0 } = await admin.from("brand_templates").select(`id, ${field}`)
    .eq("workspace_id", ws.id).order("created_at").limit(1).maybeSingle();
  if (e0) fail("brand", e0);
  const old = (cur as Row | null)?.[field] as string | null | undefined;
  const { error } = cur
    ? await admin.from("brand_templates").update({ [field]: key }).eq("id", (cur as Row).id)
    : await admin.from("brand_templates").insert({ workspace_id: ws.id, name: "Utama", [field]: key });
  if (error) fail("save brand", error);
  if (old && old !== key && r2On) await deleteObject(old).catch(() => {});
}

// ---- manual (TNG) payments. Members read their own through RLS; the server writes with the
// service role after getWorkspace() (user client, RLS) has proved membership.
function toPayment(r: Row): ManualPayment {
  return {
    id: r.id, item: r.item, amountMyr: r.amount_myr, reference: r.reference, payerRef: r.payer_ref ?? null,
    paidClaimedAt: r.paid_claimed_at ?? null, status: r.status, createdAt: r.created_at, decidedAt: r.decided_at ?? null,
    note: r.note ?? null, workspaceName: r.workspaces?.name,
  };
}

export async function listMyPayments(): Promise<ManualPayment[]> {
  const ws = await getWorkspace();
  const sb = await userClient();
  const { data, error } = await sb.from("manual_payments").select("*").eq("workspace_id", ws.id)
    .order("created_at", { ascending: false }).limit(20);
  if (error) fail("payments", error);
  return (data ?? []).map(toPayment);
}

export async function getMyPayment(id: string): Promise<ManualPayment | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const sb = await userClient();
  const { data, error } = await sb.from("manual_payments").select("*").eq("id", id).maybeSingle(); // RLS
  if (error) fail("payment", error);
  return data ? toPayment(data) : null;
}

export async function createManualPayment(item: string): Promise<ManualPayment> {
  const pkg = packageFor(item);
  if (!pkg) throw new Error("Pakej tidak sah.");
  const ws = await getWorkspace();
  const user = await currentUser();
  const admin = adminClient();
  const { count } = await admin.from("manual_payments").select("id", { count: "exact", head: true })
    .eq("workspace_id", ws.id).eq("status", "pending");
  if ((count ?? 0) >= MAX_PENDING) throw new Error(`Sudah ada ${MAX_PENDING} bayaran menunggu pengesahan. Batalkan yang tidak jadi dahulu.`);
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data, error } = await admin.from("manual_payments").insert({
      workspace_id: ws.id, item: pkg.item, amount_myr: pkg.price, reference: newReference(), created_by: user?.id ?? null,
    }).select("*").single();
    if (error?.code === "23505") continue; // reference taken: draw another
    if (error || !data) fail("create payment", error);
    return toPayment(data);
  }
  throw new Error("Tidak dapat mencipta rujukan bayaran. Cuba lagi.");
}

async function ownPending(id: string) {
  const p = await getMyPayment(id); // RLS: only the caller's workspace
  if (!p || p.status !== "pending") throw new Error("Bayaran ini tidak lagi menunggu.");
  return p;
}

export async function claimManualPayment(id: string, payerRef: string): Promise<ManualPayment> {
  const ref = cleanPayerRef(payerRef);
  if (!ref) throw new Error("Masukkan nombor transaksi daripada resit TNG (sekurang-kurangnya 4 aksara).");
  await ownPending(id);
  const { data, error } = await adminClient().from("manual_payments")
    .update({ payer_ref: ref, paid_claimed_at: new Date().toISOString() }).eq("id", id).eq("status", "pending").select("*").single();
  if (error || !data) fail("claim payment", error);
  return toPayment(data);
}

export async function cancelManualPayment(id: string): Promise<void> {
  await ownPending(id);
  const { error } = await adminClient().from("manual_payments")
    .update({ status: "canceled", decided_at: new Date().toISOString() }).eq("id", id).eq("status", "pending");
  if (error) fail("cancel payment", error);
}

// Admin (app owner) only: the caller must have checked appAdminEmail() first.
export async function listPaymentsForAdmin(): Promise<ManualPayment[]> {
  const admin = adminClient();
  const [pending, recent] = await Promise.all([
    admin.from("manual_payments").select("*, workspaces(name)").eq("status", "pending").order("created_at").limit(200),
    admin.from("manual_payments").select("*, workspaces(name)").neq("status", "pending").order("decided_at", { ascending: false }).limit(30),
  ]);
  if (pending.error) fail("admin payments", pending.error);
  if (recent.error) fail("admin payments", recent.error);
  return [...(pending.data ?? []), ...(recent.data ?? [])].map(toPayment);
}

export async function decidePayment(id: string, approve: boolean, adminEmail: string, reason = ""): Promise<"done" | "not pending"> {
  const admin = adminClient();
  const { data, error } = approve
    ? await admin.rpc("approve_manual_payment", { pid: id, admin_email: adminEmail })
    : await admin.rpc("reject_manual_payment", { pid: id, admin_email: adminEmail, reason });
  if (error) fail("decide payment", error);
  return data === "not pending" ? "not pending" : "done";
}
