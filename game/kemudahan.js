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
vLog = function vLog__kemudahan() {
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
  vBeritaSenarai = function vBeritaSenarai__kemudahan() {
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
  subTab = function subTab__kemudahan(kunci, senarai) {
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
  render = function render__kemudahan() { KUNCI_RENDER = []; return _r.apply(this, arguments); };
  const _vu = vUtama;
  vUtama = function vUtama__kemudahan() {
    const h = _vu.apply(this, arguments), tanda = `<section class="kad"><h3>🧭 Pintasan</h3>`;
    return h.includes(tanda) ? h.replace(tanda, kadKegemaran() + tanda) : h + kadKegemaran();
  };
}

// ---------- Muat turun fail (artifak: capability downloads; pelayar biasa: pautan muat turun) ----------
async function simpanFail(nama, data) {
  let dl = null;
  try { dl = window.claude && typeof window.claude.use === "function" ? await window.claude.use("downloads") : null; } catch (e) { dl = null; }
  if (dl) {
    try { await dl.save({ filename: nama, data }); toast("⬇️ Fail disimpan."); return true; }
    catch (e) {
      const c = e?.code;
      if (c === "declined") return false;
      if (c === "host_unavailable") { toast("Aplikasi ini tidak boleh menyimpan fail. Buka game dalam pelayar atau komputer."); return false; }
      if (c === "rate_limited") { toast("Tunggu sebentar, kemudian cuba lagi."); return false; }
      // lain-lain: cuba cara pelayar biasa
    }
  }
  try {
    const blob = data instanceof Blob ? data : new Blob([data]);
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nama;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    toast("⬇️ Fail dimuat turun."); return true;
  } catch (e) { toast("❌ Fail tidak dapat disimpan di sini."); return false; }
}
const kanvasKeBlob = (c) => new Promise((ok) => c.toBlob((b) => ok(b), "image/png"));
eksportSimpanan = function eksportSimpanan__kemudahan() {
  simpan(true);
  simpanFail(namaFail(), new Blob([JSON.stringify(S)], { type: "application/json" }));
};
if (typeof muatTurunStat === "function") {
  muatTurunStat = async function () {
    const L = statKarier(), c = document.createElement("canvas"); c.width = 720; c.height = 120 + L.length * 44;
    const g = c.getContext("2d"); g.fillStyle = "#0e2a47"; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "#f5c518"; g.font = "bold 30px sans-serif"; g.fillText("Kerusi: Jalan ke Putrajaya", 30, 50);
    g.fillStyle = "#fff"; g.font = "22px sans-serif"; g.fillText(`${metaS().avatar} ${namaPenuh()} · ${kerusiLabel()}`, 30, 88);
    L.forEach(([k, v], i) => { g.fillStyle = "#9fb3c8"; g.font = "20px sans-serif"; g.fillText(k, 30, 140 + i * 44); g.fillStyle = "#fff"; g.font = "bold 20px sans-serif"; g.fillText(String(v), 330, 140 + i * 44); });
    simpanFail(`statistik-karier_${(S.nama || "watak").replace(/[^a-z0-9]+/gi, "-")}.png`, await kanvasKeBlob(c));
  };
}

// ---------- Kad keputusan pilihan raya (gambar untuk dikongsi) ----------
async function kadKeputusanGambar(i) {
  const r = (S.rekodPRN || [])[i ?? (S.rekodPRN.length - 1)]; if (!r) return;
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1080;
  const g = c.getContext("2d"), warna = (typeof WARNA_GAB === "object" && WARNA_GAB[gab()]) || "#d4a017";
  g.fillStyle = "#0e2a47"; g.fillRect(0, 0, 1080, 1080);
  g.fillStyle = warna; g.fillRect(0, 0, 1080, 18); g.fillRect(0, 1062, 1080, 18);
  // kotak undi + pangkah
  g.strokeStyle = "#fff"; g.lineWidth = 8; g.strokeRect(80, 110, 110, 110);
  if (r.menang) { g.strokeStyle = "#f5c518"; g.lineWidth = 14; g.lineCap = "round"; g.beginPath(); g.moveTo(100, 130); g.lineTo(170, 200); g.moveTo(170, 130); g.lineTo(100, 200); g.stroke(); }
  g.fillStyle = "#f5c518"; g.font = "bold 40px sans-serif"; g.fillText("KERUSI: JALAN KE PUTRAJAYA", 230, 150);
  g.fillStyle = "#9fb3c8"; g.font = "32px sans-serif"; g.fillText(`${r.pr || "Pilihan raya"} ${r.tahun}`, 230, 200);
  g.fillStyle = "#fff"; g.font = "bold 86px sans-serif";
  g.fillText(r.calon ? (r.menang ? "MENANG" : "KALAH") : "KEPUTUSAN", 80, 380);
  g.font = "bold 46px sans-serif"; g.fillText(namaPenuh().slice(0, 34), 80, 470);
  g.fillStyle = "#c9d4e3"; g.font = "38px sans-serif"; g.fillText(`${adaParti() ? parti().id : "Bebas"} · ${kerusiLabel()}`.slice(0, 44), 80, 530);
  g.fillText(S.kerusi.nnama, 80, 580);
  if (r.calon && r.tk != null) {
    const jum = (r.tk + r.tl) || 1, lebar = 920;
    g.fillStyle = "#24476e"; g.fillRect(80, 680, lebar, 56);
    g.fillStyle = warna; g.fillRect(80, 680, lebar * r.tk / jum, 56);
    g.fillStyle = "#fff"; g.font = "bold 40px sans-serif";
    g.fillText(`${r.tk.toLocaleString()} undi`, 80, 800);
    g.fillStyle = "#9fb3c8"; g.font = "36px sans-serif";
    const t = `Lawan ${r.tl.toLocaleString()}`; g.fillText(t, 1000 - g.measureText(t).width, 800);
    g.fillStyle = "#f5c518"; g.font = "bold 44px sans-serif";
    g.fillText(`Majoriti ${Math.abs(r.tk - r.tl).toLocaleString()}`, 80, 880);
  }
  g.fillStyle = "#6f86a3"; g.font = "28px sans-serif"; g.fillText("Permainan simulasi politik. Watak & keputusan adalah rekaan.", 80, 1010);
  simpanFail(`keputusan-${(r.pr || "pr").replace(/[^a-z0-9]+/gi, "-")}-${r.tahun}.png`, await kanvasKeBlob(c));
}
if (typeof vPRN === "function") {
  const _vp = vPRN;
  vPRN = function vPRN__kemudahan() {
    const h = _vp.apply(this, arguments);
    return S.rekodPRN?.length ? h + `<section class="kad"><h3>🖼️ Kongsi keputusan</h3><p class="kecil">Simpan kad keputusan pilihan raya terakhir anda sebagai gambar untuk dikongsi.</p><button onclick="kadKeputusanGambar()">🖼️ Simpan kad keputusan</button></section>` : h;
  };
}
