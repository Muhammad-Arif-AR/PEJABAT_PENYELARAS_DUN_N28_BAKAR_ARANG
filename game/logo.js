// Logo game "Kerusi: Jalan ke Putrajaya" (konsep B: kerusi di atas peti undi)
const LOGO_SVG = `<svg viewBox="0 0 320 320"><rect x="10" y="10" width="300" height="300" rx="64" fill="#12355b"/><rect x="80" y="170" width="160" height="100" rx="10" fill="#f3f1ec"/><rect x="80" y="170" width="160" height="22" rx="10" fill="#d4a017"/><rect x="120" y="176" width="80" height="8" rx="4" fill="#12355b"/><path d="M135 228 l18 18 l34 -38" fill="none" stroke="#1a9c5b" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><g fill="#d4a017"><rect x="128" y="52" width="64" height="62" rx="10"/><rect x="118" y="108" width="84" height="16" rx="5"/><rect x="124" y="124" width="9" height="40" rx="3"/><rect x="187" y="124" width="9" height="40" rx="3"/></g></svg>`;
const logo = (px) => LOGO_SVG.replace("<svg ", `<svg width="${px}" height="${px}" class="logo" aria-hidden="true" `);
function logoPenuh(gelap) {
  return `<div class="logo-penuh${gelap ? " gelap" : ""}">${logo(64)}<div><div class="logo-tajuk">KERUSI</div><div class="logo-slogan">JALAN KE PUTRAJAYA</div></div></div>`;
}
