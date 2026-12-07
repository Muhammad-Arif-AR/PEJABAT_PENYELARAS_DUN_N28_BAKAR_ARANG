import type { Metadata } from "next";
import { ButtonLink, Panel } from "@/components/ui";

export const metadata: Metadata = { title: "Log masuk" };

export default function Login() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-sm content-center gap-4 px-4">
      <h1 className="text-xl">Log masuk</h1>
      <Panel className="grid gap-3">
        <p className="text-text-muted">Log masuk dengan Google dan e-mel akan disambung dalam langkah backend (S02). Buat masa ini, terus ke ruang kerja demo.</p>
        <ButtonLink href="/projek">Teruskan ke demo</ButtonLink>
      </Panel>
    </main>
  );
}
