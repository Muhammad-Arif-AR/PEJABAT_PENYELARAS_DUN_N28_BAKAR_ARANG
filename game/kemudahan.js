// ============================================================
// KEMUDAHAN ANTARA MUKA
// - Log: carian teks + penapis jenis (penting / baik / buruk).
// - Berita: carian tajuk & isi.
// - Kegemaran: tekan ☆ di hujung baris subtab untuk menyemat halaman itu ke kad "⭐ Kegemaran" di Utama
//   (maksimum 8; disimpan dalam Tetapan, kekal antara permainan).
// ============================================================
let CARI_LOG = "", JENIS_LOG = "semua", CARI_BERITA = "", KUNCI_RENDER = [];
const MAKS_PIN = 8;
const JENIS_LOG_L = [["semua", "Semua"], ["penting", "Penting"], ["baik", "Baik"], ["buruk", "Buruk"]];

// Fokus kekal pada kotak carian selepas render semula (carian berlengah sedikit)
function cariTertunda(id, fn) {
  clearTimeout(window._cariT);
  window._cariT = setTimeout(() => {
    fn(); render();
    const i = document.getElementById(id);
    if (i) { i.focus(); const n = i.value.length; try { i.setSelectionRange(n, n); } catch (e) { /* search */ } }
  }, 250);
}

// ---------- Log ----------
vLog = function () {
  const q = CARI_LOG.trim().toLowerCase();
  const L = S.log.filter((l) => (JENIS_LOG === "semua" || l.jenis === JENIS_LOG) && (!q || l.t.toLowerCase().includes(q)));
  const bil = (j) => (j === "semua" ? S.log.length : S.log.filter((l) => l.jenis === j).length);
  return `<section class="kad"><h3>📜 Log</h3>
    <input id="cari-log" type="search" class="cari-kecil" placeholder="Cari dalam log" value="${esc(CARI_LOG)}" oninput="const v=this.value;cariTertunda('cari-log',()=>{CARI_LOG=v;})" autocomplete="off">
    <div class="chips">${JENIS_LOG_L.map(([j, n]) => `<button class="chip ${JENIS_LOG === j ? "pilih" : ""}" onclick="JENIS_LOG='${j}';render()">${n} (${bil(j)})</button>`).join("")}</div>
    ${q || JENIS_LOG !== "semua" ? `<p class="kecil">${L.length} rekod sepadan.</p>` : ""}</section>
  <section class="kad log">${L.length ? L.slice(0, 500).map((l) => `<div class="${l.jenis}"><span class="kecil">M${l.w + 1}</span> ${esc(l.t)}</div>`).join("") : `<p class="kecil">Tiada rekod sepadan. Cuba perkataan lain atau pilih "Semua".</p>`}</section>
  <section class="kad"><button class="kedua" onclick="mulaSemula()">🔄 Mula semula</button></section>`;
};

// ---------- Berita ----------
if (typeof vBeritaSenarai === "function") {
  const _vbs = vBeritaSenarai;
  vBeritaSenarai = function () {
    const q = CARI_BERITA.trim().toLowerCase(), asal = S.berita;
    if (q) S.berita = (asal || []).filter((b) => `${b.tajuk || ""} ${b.isi || ""} ${b.media || ""}`.toLowerCase().includes(q));
    try {
      const kotak = `<input id="cari-berita" type="search" class="cari-kecil" placeholder="Cari berita" value="${esc(CARI_BERITA)}" oninput="const v=this.value;cariTertunda('cari-berita',()=>{CARI_BERITA=v;})" autocomplete="off">`;
      const h = _vbs.apply(this, arguments);
      return h.includes('<div class="chips">') ? h.replace('<div class="chips">', kotak + '<div class="chips">') : kotak + h;
    } finally { S.berita = asal; }
  };
}

// ---------- Kegemaran ----------
const pinL = () => (Array.isArray(TETAPAN.pin) ? TETAPAN.pin : []);
const kunciPin = (p) => p.tab + "|" + Object.entries(p.sub).map(([k, v]) => k + ":" + v).join(",");
function pinSemasa(kunci) {
  const sub = {};
  for (const k of KUNCI_RENDER) { sub[k] = SUBTAB[k]; if (k === kunci) break; }
  return { tab: TAB, sub };
}
function togolPin(kunci, nama) {
  const p = { ...pinSemasa(kunci), n: nama }, k = kunciPin(p), L = pinL();
  const ada = L.findIndex((x) => kunciPin(x) === k);
  if (ada >= 0) { L.splice(ada, 1); toast("Dibuang daripada Kegemaran."); }
  else { if (L.length >= MAKS_PIN) return toast(`Kegemaran penuh (${MAKS_PIN}). Buang satu dahulu di Utama.`); L.push(p); toast("⭐ Ditambah ke Kegemaran di Utama."); }
  TETAPAN.pin = L; simpanTetapan(); render();
}
function bukaPin(i) {
  const p = pinL()[i]; if (!p) return;
  TAB = p.tab; Object.assign(SUBTAB, p.sub); render(); window.scrollTo(0, 0);
}
function buangPin(i) { const L = pinL(); L.splice(i, 1); TETAPAN.pin = L; simpanTetapan(); render(); }
function kadKegemaran() {
  const L = pinL();
  return `<section class="kad kegemaran"><h3>⭐ Kegemaran</h3>${L.length
    ? `<div class="pintas">${L.map((p, i) => `<span class="pin-i"><button onclick="bukaPin(${i})">${esc(p.n)}</button><button class="pin-x" onclick="buangPin(${i})" aria-label="Buang ${esc(p.n)} daripada Kegemaran">✕</button></span>`).join("")}</div>`
    : `<p class="kecil">Tekan ☆ di hujung baris subtab mana-mana halaman untuk menyematnya di sini.</p>`}</section>`;
}
{
  const _st = subTab;
  subTab = function (kunci, senarai) {
    if (!KUNCI_RENDER.includes(kunci)) KUNCI_RENDER.push(kunci);
    const h = _st.apply(this, arguments);
    const m = h.match(/^<nav class="subnav" data-k="[^"]*">/);
    if (!m) return h;
    const aktif = (h.match(/<button class="aktif"[^>]*>([\s\S]*?)<\/button>/) || [])[1] || kunci;
    const nama = aktif.replace(/<[^>]+>/g, "").trim();
    const p = { ...pinSemasa(kunci) }, dipin = pinL().some((x) => kunciPin(x) === kunciPin(p));
    const btn = `<button class="pin${dipin ? " dipin" : ""}" onclick="togolPin('${kunci}', ${JSON.stringify(nama).replace(/"/g, "&quot;")})" aria-label="${dipin ? "Buang daripada" : "Tambah ke"} Kegemaran" title="${dipin ? "Buang daripada" : "Tambah ke"} Kegemaran">${dipin ? "★" : "☆"}</button>`;
    const tutup = h.indexOf("</nav>");
    return h.slice(0, tutup) + btn + h.slice(tutup);
  };
  const _r = render;
  render = function () { KUNCI_RENDER = []; return _r.apply(this, arguments); };
  const _vu = vUtama;
  vUtama = function () {
    const h = _vu.apply(this, arguments), tanda = `<section class="kad"><h3>🧭 Pintasan</h3>`;
    return h.includes(tanda) ? h.replace(tanda, kadKegemaran() + tanda) : h + kadKegemaran();
  };
}
