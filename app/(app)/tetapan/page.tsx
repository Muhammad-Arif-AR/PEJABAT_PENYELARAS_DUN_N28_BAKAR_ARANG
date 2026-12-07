import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { AccountActions } from "@/components/account-actions";
import { Stub } from "@/components/stub";
import { supabaseOn } from "@/lib/env";

export const metadata: Metadata = { title: "Tetapan" };

export default function SettingsPage() {
  if (!supabaseOn) {
    return <Stub title="Tetapan" screen="S12" body="Log keluar dan padam akaun muncul di sini setelah log masuk disambung." />;
  }
  return (
    <>
      <PageHeader title="Tetapan" />
      <AccountActions />
    </>
  );
}
