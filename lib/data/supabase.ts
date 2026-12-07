import "server-only";
import { creditsFor } from "../credits.ts";
import { checkLink } from "../sources.ts";
import { adminClient, userClient } from "../supabase/server.ts";
import {
  InsufficientCreditsError, SourceRejectedError,
  type Clip, type NewProjectInput, type Project, type Word, type Workspace,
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
    settings: { minClipSec: s.min_clip_sec ?? 15, maxClipSec: s.max_clip_sec ?? 90, aspectRatio: s.aspect_ratio ?? "9:16", prompt: s.prompt ?? "" },
    status: r.status, progress: r.progress, error: r.error,
    creditsHeld: r.credits_held, creditsUsed: r.credits_used, createdAt: r.created_at,
  };
}

function toClip(r: Row): Clip {
  return {
    id: r.id, projectId: r.project_id, rank: r.rank, startMs: r.start_ms, endMs: r.end_ms,
    title: r.title, description: r.description, hashtags: r.hashtags ?? [], score: r.score,
    scoreBreakdown: { hook: 0, flow: 0, value: 0, trend: 0, ...(r.score_breakdown ?? {}) },
    aspectRatio: r.aspect_ratio,
  };
}

function fail(what: string, error: { message: string } | null): never {
  throw new Error(`${what}: ${error?.message ?? "unknown error"}`);
}

export async function getWorkspace(): Promise<Workspace> {
  const sb = await userClient();
  const { data, error } = await sb.from("workspaces").select("id, name, plan, caption_spelling").order("created_at").limit(1).single();
  if (error || !data) fail("workspace", error);
  return { id: data.id, name: data.name, plan: data.plan, captionSpelling: data.caption_spelling };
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
  const needed = creditsFor(input.durationMs);

  // RLS proves membership on insert; status and credits are then set by the service role.
  const { data: row, error } = await sb.from("projects").insert({
    workspace_id: ws.id, created_by: user.user?.id, title: input.title || "Tanpa tajuk",
    source_type: input.sourceType, source_url: input.sourceUrl ?? null,
    language: input.language,
    settings: {
      min_clip_sec: input.settings.minClipSec, max_clip_sec: input.settings.maxClipSec,
      aspect_ratio: input.settings.aspectRatio, prompt: input.settings.prompt, file_name: input.fileName ?? null,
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
  return (data ?? []).map(toClip);
}

export async function getClip(projectId: string, clipId: string): Promise<Clip | null> {
  const sb = await userClient();
  const { data, error } = await sb.from("clips").select("*").eq("project_id", projectId).eq("id", clipId).maybeSingle();
  if (error) fail("clip", error);
  return data ? toClip(data) : null;
}

export async function getTranscript(projectId: string): Promise<Word[] | null> {
  const sb = await userClient();
  const { data, error } = await sb.from("transcripts").select("words").eq("project_id", projectId).maybeSingle();
  if (error) fail("transcript", error);
  return (data?.words as Word[] | undefined) ?? null;
}

export const isDemo = false;
