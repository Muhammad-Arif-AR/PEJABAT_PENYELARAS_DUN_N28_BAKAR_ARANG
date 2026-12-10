// In-memory data layer for the vertical slice. Same function signatures as the real
// Supabase layer will have (replica-backend), so swapping it changes no screen code.
// Processing is simulated from the time since the project was created.
import { creditsFor } from "../credits.ts";
import { billableMs } from "../range.ts";
import { MAX_TERMS, cleanSoundsLike, cleanTerm } from "../vocab.ts";
import { checkLink } from "../sources.ts";
import { newShareSlug, sharedFirstLine } from "../share.ts";
import { DEFAULT_FONT, DEFAULT_HIGHLIGHT, type Brand, type BrandInput, type BumperKind } from "../brand.ts";
import { demoClips, demoWords, DEMO_DURATION_MS } from "./fixture.ts";
import {
  DuplicateTermError, InsufficientCreditsError, SourceRejectedError,
  type AspectRatio, type Clip, type ClipEdit, type ExportInfo, type VocabTerm, type WorkspaceSettings, type NewProjectInput, type Project, type ProjectStatus, type SharedProject, type Word, type Workspace,
} from "./types.ts";

interface Store {
  workspace: Workspace;
  vocab: VocabTerm[];
  grants: number;
  projects: Map<string, Project>;
  clips: Map<string, Clip[]>;
  brand?: Brand;
}

const STAGES: Array<[ProjectStatus, number]> = [
  ["transcribing", 3000], ["correcting", 2500], ["clipping", 3000], ["rendering", 2500],
];

function seed(): Store {
  const workspace: Workspace = { id: "ws-demo", name: "Ruang kerja demo", plan: "free", captionSpelling: "baku", learnFromCorrections: false };
  const projects = new Map<string, Project>();
  const clips = new Map<string, Clip[]>();
  const base = Date.now() - 2 * 86400_000;
  const mk = (id: string, title: string, dayOffset: number): Project => ({
    id, workspaceId: workspace.id, title, sourceType: "upload", sourceUrl: null, fileName: `${id}.mp4`,
    durationMs: DEMO_DURATION_MS, language: "ms",
    settings: { minClipSec: 15, maxClipSec: 90, aspectRatio: "9:16", prompt: "" },
    status: "done", progress: 100, error: null, creditsHeld: 0, creditsUsed: creditsFor(DEMO_DURATION_MS),
    createdAt: new Date(base + dayOffset * 3600_000).toISOString(), shareSlug: null,
  });
  for (const p of [mk("p-ceramah", "Majlis dialog komuniti", 0), mk("p-taklimat", "Taklimat persiapan banjir", 20)]) {
    projects.set(p.id, p);
    clips.set(p.id, demoClips(p.id, p.settings.aspectRatio));
  }
  projects.set("p-gagal", {
    ...mk("p-gagal", "Rakaman dengan audio rosak", 30),
    status: "failed", progress: 40, error: "Audio tidak dapat dibaca. Kredit telah dipulangkan.", creditsUsed: 0,
  });
  const vocab: VocabTerm[] = [
    { id: "v-1", term: "Bakar Arang", soundsLike: ["bakar arung", "bakaran"], source: "user" },
    { id: "v-2", term: "Sungai Petani", soundsLike: ["sg petani"], source: "user" },
  ];
  return { workspace, vocab, grants: 60, projects, clips };
}

const g = globalThis as unknown as { __fakeStore?: Store };
const store = (): Store => (g.__fakeStore ??= seed());

function advance(p: Project): Project {
  if (!["queued", "transcribing", "correcting", "clipping", "rendering"].includes(p.status)) return p;
  let elapsed = Date.now() - Date.parse(p.createdAt);
  const total = STAGES.reduce((a, [, d]) => a + d, 0);
  if (elapsed >= total) {
    const s = store();
    if (!s.clips.has(p.id)) s.clips.set(p.id, demoClips(p.id, p.settings.aspectRatio));
    const done = { ...p, status: "done" as const, progress: 100, creditsUsed: p.creditsUsed + p.creditsHeld, creditsHeld: 0 };
    s.projects.set(p.id, done);
    return done;
  }
  const progress = Math.floor((elapsed / total) * 100);
  for (const [status, d] of STAGES) {
    if (elapsed < d) return { ...p, status, progress };
    elapsed -= d;
  }
  return p;
}

export async function getWorkspace(): Promise<Workspace> {
  return store().workspace;
}

export async function getCreditBalance(): Promise<number> {
  return store().grants;
}

export async function listProjects(): Promise<Project[]> {
  return [...store().projects.values()].map(advance).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getProject(id: string): Promise<Project | null> {
  const p = store().projects.get(id);
  return p ? advance(p) : null;
}

export async function createProject(input: NewProjectInput): Promise<Project> {
  const s = store();
  if (input.sourceType === "url") {
    const c = checkLink(input.sourceUrl ?? "");
    if (!c.ok) throw new SourceRejectedError(c.reason);
  }
  const needed = creditsFor(billableMs(input.durationMs, input.settings.range));
  if (s.grants < needed) throw new InsufficientCreditsError(needed, s.grants);
  s.grants -= needed; // hold
  const id = "p-" + crypto.randomUUID().slice(0, 8);
  const p: Project = {
    id, workspaceId: s.workspace.id, title: input.title || "Tanpa tajuk",
    sourceType: input.sourceType, sourceUrl: input.sourceUrl ?? null, fileName: input.fileName ?? null,
    durationMs: input.durationMs, language: input.language, settings: input.settings,
    status: "queued", progress: 0, error: null, creditsHeld: needed, creditsUsed: 0,
    createdAt: new Date().toISOString(), shareSlug: null,
  };
  s.projects.set(id, p);
  return p;
}

export async function cancelProject(id: string): Promise<void> {
  const s = store();
  const p = s.projects.get(id);
  if (!p || p.status === "done") return;
  s.grants += p.creditsHeld; // release
  s.projects.set(id, { ...p, status: "canceled", creditsHeld: 0 });
}

export async function listClips(projectId: string): Promise<Clip[]> {
  await getProject(projectId);
  return store().clips.get(projectId) ?? [];
}

export async function getClip(projectId: string, clipId: string): Promise<Clip | null> {
  return (await listClips(projectId)).find((c) => c.id === clipId) ?? null;
}

export async function updateClip(projectId: string, clipId: string, edit: ClipEdit, _corrections: Array<{ i: number; wrong: string; corrected: string }>): Promise<void> {
  const s = store();
  const list = s.clips.get(projectId) ?? [];
  s.clips.set(projectId, list.map((c) => (c.id === clipId ? { ...c, ...edit, captionPreset: edit.preset } : c)));
}

export async function getTranscript(projectId: string): Promise<Word[] | null> {
  const p = await getProject(projectId);
  return p && p.status === "done" ? demoWords() : null;
}

export async function updateWorkspaceSettings(v: WorkspaceSettings): Promise<void> {
  const s = store();
  s.workspace = { ...s.workspace, ...v };
}

export async function listVocabulary(): Promise<VocabTerm[]> {
  return [...store().vocab].sort((a, b) => a.term.localeCompare(b.term, "ms"));
}

export async function addVocabulary(rawTerm: string, rawSounds: string[]): Promise<VocabTerm> {
  const s = store();
  const term = cleanTerm(rawTerm);
  if (!term) throw new Error("Istilah kosong.");
  if (s.vocab.some((v) => v.term.toLowerCase() === term.toLowerCase())) throw new DuplicateTermError(term);
  if (s.vocab.length >= MAX_TERMS) throw new Error(`Kamus penuh (${MAX_TERMS} istilah).`);
  const v: VocabTerm = { id: `v-${crypto.randomUUID().slice(0, 8)}`, term, soundsLike: cleanSoundsLike(rawSounds, term), source: "user" };
  s.vocab.push(v);
  return v;
}

export async function deleteVocabulary(id: string): Promise<void> {
  const s = store();
  s.vocab = s.vocab.filter((v) => v.id !== id);
}

// Rendering needs the media worker, which demo mode does not have.
export async function requestExport(_projectId: string, _clipId: string, _format: "mp4", _aspect?: AspectRatio): Promise<ExportInfo> {
  throw new Error("Eksport MP4 tidak tersedia dalam mod demo.");
}

export async function getExport(_id: string): Promise<ExportInfo | null> {
  return null;
}

export async function setSharing(projectId: string, on: boolean): Promise<string | null> {
  const s = store();
  const p = s.projects.get(projectId);
  if (!p || advance(p).status !== "done") throw new Error("Hanya projek yang siap boleh dikongsi.");
  const slug = on ? (p.shareSlug ?? newShareSlug()) : null;
  s.projects.set(projectId, { ...advance(p), shareSlug: slug });
  return slug;
}

export async function getSharedProject(slug: string): Promise<SharedProject | null> {
  const p = [...store().projects.values()].find((x) => x.shareSlug === slug);
  if (!p || p.status !== "done") return null;
  const words = demoWords();
  const clips = store().clips.get(p.id) ?? [];
  return {
    title: p.title, durationMs: p.durationMs,
    clips: clips.map((c) => ({
      id: c.id, title: c.title, description: c.description, hashtags: c.hashtags, startMs: c.startMs, endMs: c.endMs,
      aspectRatio: c.aspectRatio, previewUrl: c.previewUrl, firstLine: sharedFirstLine(words, c, store().workspace.captionSpelling),
    })),
  };
}

export const isDemo = true;

export async function getBrand(): Promise<Brand> {
  return store().brand ?? { highlight: DEFAULT_HIGHLIGHT, font: DEFAULT_FONT, logoUrl: null, logoPosition: "tr", introUrl: null, outroUrl: null };
}

// Demo mode keeps the logo as a data URL in memory; the real layer puts it in R2.
export async function saveBrand(v: BrandInput): Promise<void> {
  const s = store();
  const cur = await getBrand();
  const logoUrl = v.logo === "remove" ? null
    : v.logo ? `data:${v.logo.type};base64,${Buffer.from(v.logo.bytes).toString("base64")}` : cur.logoUrl;
  s.brand = { ...cur, highlight: v.highlight, font: v.font, logoPosition: v.logoPosition, logoUrl };
}

// Demo mode has no file storage, so an intro or outro can only be removed.
export async function setBrandBumper(kind: BumperKind, key: string | null): Promise<void> {
  if (key) throw new Error("Intro dan outro memerlukan storan fail, yang tiada dalam mod demo.");
  const s = store();
  s.brand = { ...(await getBrand()), [kind === "intro" ? "introUrl" : "outroUrl"]: null };
}
