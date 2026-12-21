// Builds supabase/pasang-sekali.sql: every migration in order, in one transaction,
// for pasting into the Supabase SQL editor on a NEW, empty project.
// Run: node scripts/setup-sql.mjs   (lib/setup-sql.test.ts checks the file is current)
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export function buildSetupSql(root) {
  const dir = join(root, "supabase/migrations");
  const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
  const parts = files.map((f) => `-- ===== ${f} =====\n${readFileSync(join(dir, f), "utf8").trimEnd()}\n`);
  return [
    "-- Klip Melayu: pemasangan pangkalan data sekali gus.",
    "-- Tampal SEMUA teks ini dalam Supabase > SQL Editor pada projek BAHARU yang kosong, kemudian tekan Run.",
    "-- Jangan jalankan dua kali. Fail ini dijana oleh scripts/setup-sql.mjs; jangan ubah dengan tangan.",
    "begin;",
    "",
    ...parts,
    "commit;",
    "",
  ].join("\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  writeFileSync("supabase/pasang-sekali.sql", buildSetupSql(process.cwd()));
  console.log("wrote supabase/pasang-sekali.sql");
}
