import "server-only";
import { supabaseOn } from "@/lib/env";
import { currentUser } from "@/lib/supabase/server";
import { parseAdminEmails } from "@/lib/manual-pay";

// The app owner(s), from ADMIN_EMAILS: who may approve manual (TNG) payments. Returns the
// admin's email, or null. In demo mode there are no accounts and the data is in memory, so
// the visitor plays the admin.
export async function appAdminEmail(): Promise<string | null> {
  if (!supabaseOn) return "demo@klip-melayu.test";
  const user = await currentUser();
  const email = user?.email?.toLowerCase();
  if (!email || !user?.email_confirmed_at) return null;
  return parseAdminEmails(process.env.ADMIN_EMAILS).includes(email) ? email : null;
}
