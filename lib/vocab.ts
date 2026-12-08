// Vocabulary input rules, shared by the form, the CSV import and both data layers.
export const MAX_TERMS = 500;

export function cleanTerm(raw: string): string {
  return raw.replace(/\s+/g, " ").trim().slice(0, 80);
}

export function cleanSoundsLike(raw: string | string[], term: string): string[] {
  const parts = Array.isArray(raw) ? raw : raw.split(/[;|]/);
  const out: string[] = [];
  for (const p of parts) {
    const v = p.replace(/\s+/g, " ").trim().toLowerCase().slice(0, 80);
    if (v && v !== term.toLowerCase() && !out.includes(v)) out.push(v);
  }
  return out.slice(0, 10);
}

// CSV with one term per line: `term,sounds like 1;sounds like 2`. A header row starting
// with "term" or "istilah" is skipped. Quotes around a field are allowed.
export function parseVocabCsv(text: string): Array<{ term: string; soundsLike: string[] }> {
  const rows: Array<{ term: string; soundsLike: string[] }> = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const m = line.match(/^\s*(?:"([^"]*)"|([^,]*))\s*(?:,\s*(?:"([^"]*)"|(.*)))?$/);
    if (!m) continue;
    const term = cleanTerm(m[1] ?? m[2] ?? "");
    if (!term || /^(term|istilah)$/i.test(term)) continue;
    rows.push({ term, soundsLike: cleanSoundsLike(m[3] ?? m[4] ?? "", term) });
  }
  return rows;
}
