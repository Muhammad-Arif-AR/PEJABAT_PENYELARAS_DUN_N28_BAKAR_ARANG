import { ButtonLink } from "@/components/ui";
export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-md content-center gap-4 px-4 text-center">
      <h1 className="text-xl">Halaman tidak dijumpai</h1>
      <p className="text-text-muted">Projek atau klip ini mungkin telah dipadam, atau pautannya salah.</p>
      <ButtonLink href="/projek">Ke senarai projek</ButtonLink>
    </main>
  );
}
