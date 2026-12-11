import type { CaptionLanguage } from "../languages.ts";
import type { Genre } from "../genre.ts";
// Shapes mirror replica/schema.sql (camelCase). The fake and the real data layer both return these.

export type Plan = "free" | "starter" | "plus" | "pro" | "business";
export type Language = "auto" | "ms" | "en" | "ms-en";
export type AspectRatio = "9:16" | "1:1" | "16:9";
export type ProjectStatus =
  | "uploading" | "queued" | "transcribing" | "correcting" | "clipping" | "rendering" | "done" | "failed" | "canceled";

export interface Workspace {
  id: string;
  name: string;
  plan: Plan;
  captionSpelling: "baku" | "sebutan";
  learnFromCorrections: boolean;
  planUntil: string | null; // end of a manually paid (TNG) plan
}

export type PaymentStatus = "pending" | "approved" | "rejected" | "canceled";
export interface ManualPayment {
  id: string;
  item: "starter_month" | "plus_month" | "pro_month" | "business_month";
  amountMyr: number;
  reference: string;
  payerRef: string | null;
  paidClaimedAt: string | null;
  status: PaymentStatus;
  createdAt: string;
  decidedAt: string | null;
  note: string | null;
  workspaceName?: string; // admin list only
}

export interface VocabTerm {
  id: string;
  term: string;              // correct spelling, e.g. "Bakar Arang"
  soundsLike: string[];      // what the engine tends to hear instead
  source: "user" | "learned";
}

export interface WorkspaceSettings {
  captionSpelling: "baku" | "sebutan";
  learnFromCorrections: boolean;
}

export class DuplicateTermError extends Error {
  constructor(public term: string) {
    super(`"${term}" sudah ada dalam kamus.`);
  }
}

export interface ProjectSettings {
  minClipSec: number;
  maxClipSec: number;
  aspectRatio: AspectRatio;
  prompt: string;
  genre?: Genre;                                    // hint for clip picking (lib/genre.ts)
  range?: { startMs: number; endMs: number } | null;  // process only this part (lib/range.ts)
}

export interface Project {
  id: string;
  workspaceId: string;
  title: string;
  sourceType: "upload" | "url";
  sourceUrl: string | null;
  fileName: string | null;
  durationMs: number;
  language: Language;
  settings: ProjectSettings;
  status: ProjectStatus;
  progress: number;
  error: string | null;
  creditsHeld: number;
  creditsUsed: number;
  createdAt: string;
  shareSlug: string | null;  // set while the project is shared by public link (S13)
}

export interface Word {
  i: number;       // stable index: edits and captions refer to it
  w: string;
  s: number;       // start, ms
  e: number;       // end, ms
  conf: number;    // 0..1
  lang: "ms" | "en";
}

export interface ScoreBreakdown { hook: number; flow: number; value: number; trend: number }

export interface Clip {
  id: string;
  projectId: string;
  rank: number;
  startMs: number;
  endMs: number;
  title: string;
  description: string;
  hashtags: string[];
  score: number;
  scoreBreakdown: ScoreBreakdown;
  aspectRatio: AspectRatio;
  previewUrl?: string | null;   // short-lived signed URL of the low-res render, when the worker made one
  captionOverrides?: Record<string, string>;  // word index -> caption text, from the editor
  cropX?: number | null;                      // fixed crop position 0..1 from the editor; null = follow the speaker
  captionPreset?: string;                     // lib/caption-presets.ts
  deleted?: Array<[number, number]>;          // word ranges cut out in the editor (lib/cuts.ts)
  highlight?: number[];                       // word indices shown in the keyword colour (lib/highlight.ts)
  timing?: Record<string, [number, number]>;  // caption times set by hand, source ms (lib/timing.ts)
  scenes?: Array<{ from: number; x: number | null }>;  // per-scene framing (lib/scenes.ts)
}

export interface ClipEdit {
  startMs: number;
  endMs: number;
  captionOverrides: Record<string, string>;
  cropX: number | null;
  preset: string;
  deleted: Array<[number, number]>;
  highlight: number[];
  timing: Record<string, [number, number]>;
  scenes: Array<{ from: number; x: number | null }>;
}

export type ExportStatus = "queued" | "rendering" | "ready" | "failed";

export interface ExportInfo {
  id: string;
  status: ExportStatus;
  error: string | null;
  fileKey: string | null;
  expiresAt: string | null;
  clipTitle: string;
  format: ExportFormat;
  language: CaptionLanguage | null;
}

export type ExportFormat = "mp4" | "srt";

export interface NewProjectInput {
  title: string;
  sourceType: "upload" | "url";
  sourceUrl?: string;
  fileName?: string;
  sourceKey?: string;      // R2 object key after a real upload
  durationMs: number;
  language: Language;
  settings: ProjectSettings;
}

export class InsufficientCreditsError extends Error {
  constructor(public needed: number, public balance: number) {
    super(`Perlu ${needed} kredit, baki ${balance}`);
  }
}

export class SourceRejectedError extends Error {}

// What a public share page (S13) may show: no source link, file name, credits or workspace.
export interface SharedProject {
  title: string;
  durationMs: number;
  clips: Array<Pick<Clip, "id" | "title" | "description" | "hashtags" | "startMs" | "endMs" | "aspectRatio" | "previewUrl"> & { firstLine: string }>;
}
