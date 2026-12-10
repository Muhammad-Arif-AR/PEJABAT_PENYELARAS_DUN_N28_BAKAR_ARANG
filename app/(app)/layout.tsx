import { Sidebar } from "@/components/sidebar";
import { CreditsBadge } from "@/components/ui";
import { getCreditBalance, getWorkspace, isDemo } from "@/lib/data";
import { appAdminEmail } from "@/lib/app-admin";
import { tngOn } from "@/lib/env";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [ws, balance, admin] = await Promise.all([getWorkspace(), getCreditBalance(), tngOn ? appAdminEmail() : null]);
  return (
    <div className="min-h-dvh lg:flex">
      <Sidebar admin={!!admin} />
      <div className="min-w-0 flex-1">
        <header className="flex h-14 items-center justify-between gap-3 border-b border-border px-4 lg:px-8">
          <span className="truncate text-text-muted">{ws.name}</span>
          <CreditsBadge balance={balance} />
        </header>
        {isDemo && (
          <p role="note" className="border-b border-border bg-surface px-4 py-2 text-xs text-warning lg:px-8">
            Mod demo: data disimpan dalam memori pelayan dan klip dijana daripada transkrip contoh, belum daripada video anda.
          </p>
        )}
        <main className="mx-auto max-w-[1280px] px-4 py-8 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
