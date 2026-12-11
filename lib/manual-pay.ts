// Manual payment by Touch 'n Go / DuitNow QR into the owner's own wallet (no gateway).
// The payer is given a reference to type in the transfer note; the owner checks the wallet
// and approves on /admin/bayaran. Credits per item mirror approve_manual_payment() in
// supabase/migrations/20261210000006_manual_payments.sql.
import { EXPORT_KEEP_DAYS, ITEM_PLAN, type Item, PLAN_CREDITS, PLAN_NAME, PRICE_MYR } from "./billing.ts";

export interface Package { item: Item; name: string; price: number; credits: number; period: string; note: string }

const ITEMS: Item[] = ["starter_month", "plus_month", "pro_month", "business_month"];
export const PACKAGES: Package[] = ITEMS.map((item) => {
  const plan = ITEM_PLAN[item];
  return {
    item, name: PLAN_NAME[plan], price: PRICE_MYR[item], credits: PLAN_CREDITS[plan].month, period: "1 bulan",
    note: `Tanpa tera air, muat turun disimpan ${EXPORT_KEEP_DAYS[plan]} hari`,
  };
});
export const packageFor = (item: unknown): Package | null => PACKAGES.find((p) => p.item === item) ?? null;

export const MAX_PENDING = 3; // open payments per workspace, so the admin queue cannot be flooded

// KM-XXXXXX, from letters and digits that cannot be misread (no 0/O, 1/I/L).
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export function newReference(): string {
  const out: string[] = [];
  const buf = new Uint8Array(16);
  while (out.length < 6) {
    crypto.getRandomValues(buf);
    for (const b of buf) if (b < 248 && out.length < 6) out.push(ALPHABET[b % 31]); // 248 = 8 * 31: no bias
  }
  return `KM-${out.join("")}`;
}
export const isReference = (v: unknown): v is string => typeof v === "string" && /^KM-[A-HJ-NP-Z2-9]{6}$/.test(v);

// What the payer typed as the TNG transaction number: printable, trimmed, at most 64 chars.
export function cleanPayerRef(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const s = v.replace(/[^\p{L}\p{N} ._:#/-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 64);
  return s.length >= 4 ? s : null;
}

export function parseAdminEmails(v: string | undefined): string[] {
  return (v ?? "").split(",").map((s) => s.trim().toLowerCase()).filter((s) => /^[^@\s]+@[^@\s]+$/.test(s));
}
