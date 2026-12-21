import { NextResponse } from "next/server";
import { getExport } from "@/lib/data";

// Polled by the export dialog until the render is ready.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "not found" }, { status: 404 });
  const e = await getExport(id);
  if (!e) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ id: e.id, status: e.status, error: e.error }, { headers: { "cache-control": "no-store" } });
}
