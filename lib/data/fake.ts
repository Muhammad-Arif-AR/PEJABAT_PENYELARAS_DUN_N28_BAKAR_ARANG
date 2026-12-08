// In-memory data layer for the vertical slice. Same function signatures as the real
// Supabase layer will have (replica-backend), so swapping it changes no screen code.
// Processing is simulated from the time since the project was created.
import { creditsFor } from "../credits.ts";
import { checkLink } from "../sources.ts";
import { demoClips, demoWords, DEMO_DURATION_MS } from "./fixture.ts";
import {
  InsufficientCreditsError, SourceRejectedError,
  type Clip, type ExportInfo, type NewProjectInput, type Project, type ProjectStatus, type Word, type Workspace,
} from "./types.ts";

interface Store {
  workspace: Workspace;
  grants: number;
  projects: Map<string, Project>;
  clips: Map<string, Clip[]>;
}

const STAGES: Array<[ProjectStatus, number]> = [
  ["transcribing", 3000], ["correcting", 2500], ["clipping", 3000], ["rendering", 2500],
];

function seed(): Store {
  const workspace: Workspace = { id: "ws-demo", name: "Ruang kerja demo", plan: "free", captionSpelling: "baku" };
  const projects = new Map<string, Project>();
  const clips = new Map<string, Clip[]>();
  const base = Date.now() - 2 * 86400_000;
  const mk = (id: string, title: string, dayOffset: number): Project => ({
    id, workspaceId: workspace.id, title, sourceType: "upload", sourceUrl: null, fileName: `${id}.mp4`,
    durationMs: DEMO_DURATION_MS, language: "ms",
    settings: { minClipSec: 15, maxClipSec: 90, aspectRatio: "9:16", prompt: "" },
    status: "done", progress: 100, error: null, creditsHeld: 0, creditsUsed: creditsFor(DEMO_DURATION_MS),
    createdAt: new Date(base + dayOffset * 3600_000).toISOString(),
  });
  for (const p of [mk("p-ceramah", "Majlis dialog komuniti", 0), mk("p-taklimat", "Taklimat persiapan banjir", 20)]) {
    projects.set(p.id, p);
    clips.set(p.id, demoClips(p.id, p.settings.aspectRatio));
  }
  projects.set("p-gagal", {
    ...mk("p-gagal", "Rakaman dengan audio rosak", 30),
    status: "failed", progress: 40, error: "Audio tidak dapat dibaca. Kredit telah dipulangkan.", creditsUsed: 0,
  });
  return { workspace, grants: 60, projects, clips };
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
  const needed = creditsFor(input.durationMs);
  if (s.grants < needed) throw new InsufficientCreditsError(needed, s.grants);
  s.grants -= needed; // hold
  const id = "p-" + crypto.randomUUID().slice(0, 8);
  const p: Project = {
    id, workspaceId: s.workspace.id, title: input.title || "Tanpa tajuk",
    sourceType: input.sourceType, sourceUrl: input.sourceUrl ?? null, fileName: input.fileName ?? null,
    durationMs: input.durationMs, language: input.language, settings: input.settings,
    status: "queued", progress: 0, error: null, creditsHeld: needed, creditsUsed: 0,
    createdAt: new Date().toISOString(),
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

export async function getTranscript(projectId: string): Promise<Word[] | null> {
  const p = await getProject(projectId);
  return p && p.status === "done" ? demoWords() : null;
}

// Rendering needs the media worker, which demo mode does not have.
export async function requestExport(_projectId: string, _clipId: string, _format: "mp4"): Promise<ExportInfo> {
  throw new Error("Eksport MP4 tidak tersedia dalam mod demo.");
}

export async function getExport(_id: string): Promise<ExportInfo | null> {
  return null;
}

export const isDemo = true;
