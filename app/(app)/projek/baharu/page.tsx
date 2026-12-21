import type { Metadata } from "next";
import { getCreditBalance } from "@/lib/data";
import { PageHeader } from "@/components/ui";
import { NewProjectForm } from "@/components/new-project-form";
import { r2On, supabaseOn } from "@/lib/env";

export const metadata: Metadata = { title: "Projek baharu" };
export const dynamic = "force-dynamic";

export default async function NewProject({ searchParams }: { searchParams: Promise<{ pautan?: string; muatnaik?: string }> }) {
  const sp = await searchParams;
  const balance = await getCreditBalance();
  return (
    <>
      <PageHeader title="Projek baharu" />
      <NewProjectForm initialLink={sp.pautan ?? ""} startWithUpload={sp.muatnaik === "1"} balance={balance} uploads={r2On && supabaseOn} />
    </>
  );
}
