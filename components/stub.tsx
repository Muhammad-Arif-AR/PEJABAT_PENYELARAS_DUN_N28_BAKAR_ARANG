import { EmptyState, PageHeader, ButtonLink } from "@/components/ui";

export function Stub({ title, screen, body }: { title: string; screen: string; body: string }) {
  return (
    <>
      <PageHeader title={title} />
      <EmptyState title={`Belum dibina (${screen})`} body={body} action={<ButtonLink href="/projek" variant="secondary">Kembali ke projek</ButtonLink>} />
    </>
  );
}
