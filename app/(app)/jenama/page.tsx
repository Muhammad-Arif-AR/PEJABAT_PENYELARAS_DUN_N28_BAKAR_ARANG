import type { Metadata } from "next";
import { getBrand, listVocabulary } from "@/lib/data";
import { PageHeader } from "@/components/ui";
import { Vocabulary } from "@/components/vocabulary";
import { BrandForm } from "@/components/brand-form";
import { r2On } from "@/lib/env";

export const metadata: Metadata = { title: "Jenama & kamus" };
export const dynamic = "force-dynamic";

export default async function VocabularyPage() {
  const [terms, brand] = await Promise.all([listVocabulary(), getBrand()]);
  return (
    <>
      <PageHeader title="Jenama & kamus" />
      <div className="grid gap-6">
        <BrandForm brand={brand} storageOn={r2On} />
        <Vocabulary terms={terms} />
      </div>
    </>
  );
}
