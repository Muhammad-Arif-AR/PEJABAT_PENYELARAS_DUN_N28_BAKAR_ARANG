import type { Metadata } from "next";
import { ButtonLink, Panel } from "@/components/ui";
import { LoginForm } from "@/components/login-form";
import { supabaseOn } from "@/lib/env";

export const metadata: Metadata = { title: "Log masuk" };

function safeNext(raw?: string) {
  return raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : "/projek";
}

export default async function Login({ searchParams }: { searchParams: Promise<{ ke?: string; ralat?: string }> }) {
  const sp = await searchParams;
  return (
    <main className="mx-auto grid min-h-dvh max-w-sm content-center gap-4 px-4">
      <h1 className="text-xl">Log masuk atau daftar</h1>
      {sp.ralat && <p role="alert" className="text-danger">Pautan log masuk tidak sah atau sudah tamat. Cuba lagi.</p>}
      <Panel className="grid gap-3">
        {supabaseOn ? (
          <LoginForm next={safeNext(sp.ke)} />
        ) : (
          <>
            <p className="text-text-muted">Log masuk belum disambung (tiada kunci Supabase). Teruskan ke ruang kerja demo.</p>
            <ButtonLink href="/projek">Teruskan ke demo</ButtonLink>
          </>
        )}
      </Panel>
      <p className="text-xs text-text-subtle">Akaun baharu dapat 300 minit percuma setiap bulan.</p>
    </main>
  );
}
