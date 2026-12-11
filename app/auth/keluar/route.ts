import { NextResponse, type NextRequest } from "next/server";
import { userClient } from "@/lib/supabase/server";

// POST only, so a link or image cannot sign someone out. ?semua=1 signs out every device.
export async function POST(request: NextRequest) {
  const sb = await userClient();
  const everywhere = request.nextUrl.searchParams.get("semua") === "1";
  await sb.auth.signOut({ scope: everywhere ? "global" : "local" });
  return NextResponse.redirect(new URL("/", request.nextUrl.origin), { status: 303 });
}
