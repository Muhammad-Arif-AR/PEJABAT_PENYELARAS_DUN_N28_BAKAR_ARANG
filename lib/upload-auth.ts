import "server-only";
import { getWorkspace } from "@/lib/data";
import { currentUser } from "@/lib/supabase/server";

// Upload keys are namespaced by workspace: ws/<workspace id>/src/<random>.<ext>.
// A user may only sign or complete keys under their own workspace.
export async function uploadScope() {
  const user = await currentUser();
  if (!user) return null;
  const ws = await getWorkspace();
  return { userId: user.id, prefix: `ws/${ws.id}/src/` };
}
