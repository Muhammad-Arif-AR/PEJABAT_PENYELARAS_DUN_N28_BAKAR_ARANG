import "server-only";
import { resendOn, siteUrl } from "@/lib/env";

// Transactional email through Resend's HTTP API. Silently skipped when not configured.
export async function sendEmail(to: string, subject: string, text: string) {
  if (!resendOn) return;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, text }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!r.ok) console.error("email failed", r.status);
}

export const emails = {
  clipsReady: (title: string, count: number, projectId: string) => ({
    subject: `${count} klip sedia: ${title}`,
    text: `Klip untuk "${title}" sudah siap.\n\nLihat dan muat turun di sini:\n${siteUrl}/projek/${projectId}\n\nKlip Melayu`,
  }),
  processingFailed: (title: string, projectId: string) => ({
    subject: `Pemprosesan gagal: ${title}`,
    text: `Kami tidak dapat memproses "${title}". Kredit yang ditahan telah dipulangkan.\n\nButiran: ${siteUrl}/projek/${projectId}\n\nKlip Melayu`,
  }),
};
