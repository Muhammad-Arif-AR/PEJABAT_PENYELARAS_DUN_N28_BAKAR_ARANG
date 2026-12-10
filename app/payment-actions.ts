"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  cancelManualPayment, claimManualPayment, createManualPayment, decidePayment,
} from "@/lib/data";
import { appAdminEmail } from "@/lib/app-admin";
import { siteUrl, tngOn } from "@/lib/env";
import { sendEmail } from "@/lib/email";
import { packageFor, parseAdminEmails } from "@/lib/manual-pay";

export type PayState = { ok?: string; error?: string };
const msg = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback);

export async function startManualPaymentAction(_prev: PayState, form: FormData): Promise<PayState> {
  if (!tngOn) return { error: "Bayaran TNG belum disediakan." };
  let id: string;
  try {
    id = (await createManualPayment(String(form.get("item")))).id;
  } catch (e) {
    return { error: msg(e, "Bayaran tidak dapat dimulakan.") };
  }
  revalidatePath("/bil");
  redirect(`/bil/bayar/${id}`);
}

export async function claimPaymentAction(_prev: PayState, form: FormData): Promise<PayState> {
  try {
    const p = await claimManualPayment(String(form.get("id")), String(form.get("payerRef") ?? ""));
    const pkg = packageFor(p.item);
    for (const to of parseAdminEmails(process.env.ADMIN_EMAILS)) {
      await sendEmail(to, `Bayaran TNG menunggu: ${p.reference} RM${p.amountMyr}`,
        `${pkg?.name ?? p.item}, RM${p.amountMyr}\nRujukan: ${p.reference}\nNo. transaksi pembayar: ${p.payerRef}\n\n` +
        `Semak e-dompet TNG anda, kemudian luluskan atau tolak di sini:\n${siteUrl}/admin/bayaran\n\nKlip Melayu`);
    }
  } catch (e) {
    return { error: msg(e, "Tidak dapat disimpan.") };
  }
  revalidatePath(`/bil/bayar/${String(form.get("id"))}`);
  revalidatePath("/bil");
  return { ok: "Terima kasih. Kami akan semak dan luluskan secepat mungkin; kredit masuk sebaik sahaja diluluskan." };
}

export async function cancelPaymentAction(form: FormData) {
  await cancelManualPayment(String(form.get("id")));
  revalidatePath("/bil");
  redirect("/bil");
}

export async function decidePaymentAction(_prev: PayState, form: FormData): Promise<PayState> {
  const admin = await appAdminEmail();
  if (!admin) return { error: "Hanya pentadbir aplikasi boleh mengesahkan bayaran." };
  const approve = form.get("decision") === "approve";
  const reason = String(form.get("reason") ?? "").trim();
  if (!approve && !reason) return { error: "Nyatakan sebab penolakan; pembayar akan melihatnya." };
  try {
    const r = await decidePayment(String(form.get("id")), approve, admin, reason);
    if (r === "not pending") return { error: "Bayaran ini sudah diputuskan." };
  } catch (e) {
    return { error: msg(e, "Tidak dapat disimpan.") };
  }
  revalidatePath("/admin/bayaran");
  revalidatePath("/bil");
  return { ok: approve ? "Diluluskan. Kredit dan pelan sudah ditambah." : "Ditolak." };
}
