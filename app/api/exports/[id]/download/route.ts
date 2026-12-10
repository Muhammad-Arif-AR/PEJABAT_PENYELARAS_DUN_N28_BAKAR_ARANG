import { NextResponse } from "next/server";
import { getExport } from "@/lib/data";
import { signedDownload } from "@/lib/r2";
import { fileSlug } from "@/lib/slug";

// A 5-minute signed R2 link, only for a member of the workspace (RLS in getExport).
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response("Tidak dijumpai", { status: 404 });
  const e = await getExport(id);
  if (!e || e.status !== "ready" || !e.fileKey) return new Response("Tidak dijumpai", { status: 404 });
  if (e.expiresAt && new Date(e.expiresAt) < new Date()) return new Response("Pautan muat turun telah tamat. Eksport semula.", { status: 410 });
  const name = `${fileSlug(e.clipTitle)}${e.language ? `-${e.language}` : ""}.${e.format}`;
  return NextResponse.redirect(await signedDownload(e.fileKey, name), 302);
}
