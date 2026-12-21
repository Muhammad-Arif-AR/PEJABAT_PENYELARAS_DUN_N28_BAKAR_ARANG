// A safe file name from a clip title: lowercase ASCII words joined by hyphens.
export function fileSlug(title: string): string {
  return title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "klip";
}
