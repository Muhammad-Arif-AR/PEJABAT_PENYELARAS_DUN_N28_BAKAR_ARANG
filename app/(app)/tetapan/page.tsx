import type { Metadata } from "next";
import { getWorkspace } from "@/lib/data";
import { PageHeader } from "@/components/ui";
import { AccountActions } from "@/components/account-actions";
import { WorkspaceSettings } from "@/components/workspace-settings";
import { supabaseOn } from "@/lib/env";

export const metadata: Metadata = { title: "Tetapan" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const ws = await getWorkspace();
  return (
    <>
      <PageHeader title="Tetapan" />
      <div className="grid gap-8">
        <WorkspaceSettings spelling={ws.captionSpelling} learn={ws.learnFromCorrections} />
        {supabaseOn ? <AccountActions /> : <p className="text-text-subtle">Log keluar dan padam akaun muncul di sini setelah log masuk disambung.</p>}
      </div>
    </>
  );
}
