import "server-only";
import { getWorkspace } from "@/lib/data";
import { currentUser, userClient } from "@/lib/supabase/server";

// "Can this user manage billing for their workspace?" One place to answer it.
export async function billingScope() {
  const user = await currentUser();
  if (!user) return null;
  const ws = await getWorkspace();
  const sb = await userClient();
  const { data } = await sb.from("workspace_members").select("role").eq("workspace_id", ws.id).eq("user_id", user.id).single();
  if (!data || !["owner", "admin"].includes(data.role)) return null;
  return { user, workspace: ws };
}
