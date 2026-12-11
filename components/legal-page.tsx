import Link from "next/link";
import type { ReactNode } from "react";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 lg:px-8">
      <Link href="/" className="text-text-muted hover:text-text">← Klip Melayu</Link>
      <h1 className="mt-6 text-xl">{title}</h1>
      <p className="mt-1 text-sm text-text-muted">Dikemas kini {updated}</p>
      <div className="mt-8 space-y-6 [&_h2]:text-lg [&_h2]:font-semibold [&_p]:text-text-muted [&_li]:text-text-muted [&_ul]:list-disc [&_ul]:pl-5">{children}</div>
    </main>
  );
}
