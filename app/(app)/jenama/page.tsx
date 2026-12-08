import type { Metadata } from "next";
import { listVocabulary } from "@/lib/data";
import { PageHeader } from "@/components/ui";
import { Vocabulary } from "@/components/vocabulary";

export const metadata: Metadata = { title: "Kamus" };
export const dynamic = "force-dynamic";

export default async function VocabularyPage() {
  const terms = await listVocabulary();
  return (
    <>
      <PageHeader title="Kamus nama khas" />
      <Vocabulary terms={terms} />
      <p className="mt-6 text-text-subtle">Templat jenama (fon, warna, logo, intro dan outro) akan datang di halaman ini.</p>
    </>
  );
}
