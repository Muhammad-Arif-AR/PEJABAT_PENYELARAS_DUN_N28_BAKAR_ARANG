import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getMyPayment } from "@/lib/data";
import { tngOn, tngPayName, tngQrFile } from "@/lib/env";
import { packageFor } from "@/lib/manual-pay";
import { PageHeader, Panel, Button } from "@/components/ui";
import { CopyButton } from "@/components/copy-button";
import { ClaimForm, StatusPill } from "@/components/manual-pay";
import { cancelPaymentAction } from "@/app/payment-actions";

export const metadata: Metadata = { title: "Bayar dengan TNG" };
export const dynamic = "force-dynamic";

export default async function PayPage({ params }: { params: Promise<{ id: string }> }) {
  const p = await getMyPayment((await params).id);
  if (!p) notFound();
  const pkg = packageFor(p.item)!;
  const open = p.status === "pending";
  return (
    <>
      <PageHeader title={`Bayar ${pkg.name}`}>
        <Link href="/bil" className="text-text-muted underline">Kembali ke Pelan & kredit</Link>
      </PageHeader>
      <div className="grid gap-6">
        <Panel className="flex flex-wrap items-center gap-x-10 gap-y-3">
          <div><p className="text-text-muted">Jumlah</p><p className="flex items-center gap-2 text-xl font-semibold">RM{p.amountMyr} <CopyButton text={String(p.amountMyr)} label="Salin jumlah" /></p></div>
          <div><p className="text-text-muted">Rujukan</p><p className="flex items-center gap-2 font-mono text-xl">{p.reference} <CopyButton text={p.reference} label="Salin rujukan" /></p></div>
          <div><p className="text-text-muted">Status</p><StatusPill p={p} /></div>
        </Panel>
        {p.status === "approved" && <p role="status" className="text-success">Bayaran diluluskan. {pkg.credits.toLocaleString("ms-MY")} minit kredit sudah ditambah.</p>}
        {p.status === "rejected" && <p role="alert" className="text-danger">Bayaran ditolak{p.note ? `: ${p.note}` : "."} Jika anda sudah membayar, hubungi kami dengan rujukan di atas.</p>}
        {open && (tngOn && tngQrFile ? (
          <Panel className="grid gap-6 md:grid-cols-[auto_1fr]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/${tngQrFile}`} alt={`Kod QR untuk bayar kepada ${tngPayName}`} width={240} height={240}
              className="h-60 w-60 rounded-md bg-white object-contain p-2" />
            <div className="grid content-start gap-4">
              <ol className="grid list-decimal gap-2 pl-5">
                <li>Buka aplikasi Touch &apos;n Go eWallet (atau aplikasi bank yang menyokong DuitNow QR) dan imbas kod QR ini.</li>
                <li>Pastikan nama penerima ialah <strong>{tngPayName}</strong>.</li>
                <li>Masukkan jumlah tepat <strong>RM{p.amountMyr}</strong>.</li>
                <li>Tulis <strong className="font-mono">{p.reference}</strong> dalam ruangan nota atau rujukan.</li>
                <li>Selepas bayar, isi nombor transaksi daripada resit di bawah.</li>
              </ol>
              <ClaimForm id={p.id} payerRef={p.payerRef} />
            </div>
          </Panel>
        ) : (
          <p className="text-text-muted">Bayaran TNG tidak tersedia buat masa ini.</p>
        ))}
        {open && (
          <form action={cancelPaymentAction}>
            <input type="hidden" name="id" value={p.id} />
            <Button variant="ghost" size="sm">Batalkan bayaran ini</Button>
          </form>
        )}
      </div>
    </>
  );
}
