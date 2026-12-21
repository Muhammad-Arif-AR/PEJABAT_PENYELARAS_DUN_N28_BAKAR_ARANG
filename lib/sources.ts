// Which links we accept. YouTube is refused on purpose: its terms forbid downloading (recon.md, out of scope).
const BLOCKED_HOSTS = ["youtube.com", "youtu.be", "m.youtube.com", "music.youtube.com"];

export type LinkCheck = { ok: true; url: URL } | { ok: false; reason: string };

export function checkLink(raw: string): LinkCheck {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return { ok: false, reason: "Ini bukan pautan yang sah." };
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return { ok: false, reason: "Pautan mesti bermula dengan https://" };
  }
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  if (BLOCKED_HOSTS.some((h) => host === h || host.endsWith("." + h))) {
    return {
      ok: false,
      reason: "Pautan YouTube tidak disokong kerana terma YouTube melarang muat turun. Muat naik fail video anda sendiri.",
    };
  }
  return { ok: true, url };
}
