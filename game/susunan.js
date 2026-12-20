// ============================================================
// SUSUNAN JAWATAN PEMAIN: semua jawatan (kerajaan, parti, gabungan, GLC, lain-lain)
// disusun ikut kekananan; pengepala hanya memaparkan 3 tertinggi.
// ============================================================
const RANK_PJ = { ketua: 10, timbalan: 7, naib: 5, su: 4, bendahari: 3, penerangan: 2 };
const rankPj = (pj) => RANK_PJ[pj?.jaw] ?? 1;
function jawatanBersusun() {
  const L = [], tambah = (t, skor, kat) => t && L.push({ t, skor, kat });
  // Kerajaan
  const kb = kabinet();
  if (kb) tambah(gelaranKabinet(), kb === "pm" ? 120 : kb === "tpm" ? 110 : kb === "menteri" ? 95 : 82, "Kerajaan");
  if (S.mb) tambah(gelaranKetua(), 90, "Kerajaan"); else if (S.exco) tambah("Exco Kerajaan Negeri", 76, "Kerajaan");
  if (S.adun) tambah(`${wakil()} ${S.kerusi.dkod || S.kerusi.pkod}`, mp() ? 60 : 56, "Kerajaan");
  if (senator()) tambah("Senator", 57, "Kerajaan");
  if (ahliMajlis()) tambah("Ahli Majlis PBT", 28, "Kerajaan");
  // Parti
  if (S.presiden) tambah(`Presiden ${parti().id}`, 100, "Parti");
  if (S.pjPusat) tambah(namaJawatanPusat(S.pjPusat), 66 + rankPj(S.pjPusat) * 1.2, "Parti");
  if (S.lantik?.pusat) tambah(namaLantik("pusat", S.lantik.pusat), 64, "Parti");
  if (S.pjNegeri) tambah(namaJawatanNegeri(S.pjNegeri), 52 + rankPj(S.pjNegeri) * 1.2, "Parti");
  if (S.lantik?.negeri) tambah(namaLantik("negeri", S.lantik.negeri), ketuaNegeri() ? 74 : 50, "Parti");
  if (S.lantik?.kawasan) tambah(namaLantik("kawasan", S.lantik.kawasan), 36, "Parti");
  if (S.pj) tambah(namaJawatan(S.pj), 34 + rankPj(S.pj) * 1.2, "Parti");
  // Gabungan
  const lvSkor = { pusat: 1, negeri: 0.7, kawasan: 0.45 };
  (typeof pengerusiGab === "function" ? pengerusiGab() : []).forEach((lv) => tambah(namaGab(lv), 92 * lvSkor[lv], "Gabungan"));
  const namaJG2 = new Set();
  (typeof jgSaya === "function" ? jgSaya() : []).forEach((r) => { namaJG2.add(r.nama); tambah(r.nama, 70 * lvSkor[r.lv] * (r.jaw === "timbalan" ? 1 : r.jaw === "naib" ? 0.92 : r.jaw === "su" ? 0.9 : 0.8), "Gabungan"); });
  // GLC
  if (typeof jawatanGLCSenarai === "function") jawatanGLCSenarai().forEach((t) => tambah(t, t.startsWith("ALP") ? 22 : 48, "GLC"));
  // Jawatan lain parti (Lajnah, Dewan, Cawangan, Syura, Khas)
  if (typeof elaunJawatanLain === "function") elaunJawatanLain().forEach(([t]) => { if (!namaJG2.has(t)) tambah(t, /Pusat/.test(t) ? 30 : /Negeri/.test(t) ? 24 : /Cawangan/.test(t) ? 10 : 16, "Parti (lain)"); });
  return L.sort((a, b) => b.skor - a.skor);
}
function lihatJawatan() {
  const L = jawatanBersusun();
  if (!L.length) return modal("📋 Jawatan Anda", `<p>Anda ahli biasa${S.calon ? " dan calon pilihan raya" : ""}.</p>`);
  const kat = ["Kerajaan", "Parti", "Gabungan", "GLC", "Parti (lain)"];
  const html = `<p class="kecil">${L.length} jawatan, disusun daripada yang paling kanan.</p><ol>${L.map((x) => `<li>${esc(x.t)} <span class="kecil">· ${esc(x.kat)}</span></li>`).join("")}</ol>`
    + `<details><summary>Ikut kategori</summary>${kat.map((k) => { const s = L.filter((x) => x.kat === k); return s.length ? `<p><b>${esc(k)}</b>: ${s.map((x) => esc(x.t)).join(", ")}</p>` : ""; }).join("")}</details>`;
  modal("📋 Jawatan Anda", html);
}
// Subtab lama Kemahiran → Kewangan (Perniagaan & Pelaburan kini dalam Kewangan)
{
  const _r = render;
  render = function render__susunan() {
    if (S && TAB === "kemahiran" && (SUBTAB.kemahiran === "bisnes" || SUBTAB.kemahiran === "labur")) { TAB = "kewangan"; SUBTAB.kewangan = SUBTAB.kemahiran; SUBTAB.kemahiran = "ringkasan"; }
    return _r.apply(this, arguments);
  };
}
// ============================================================
// SUSUN ATUR PADAT: butang pilihan keputusan (mesyuarat, isu, lembaga GLC dll.) disusun berpetak
// seperti senarai dana; senarai aktiviti yang panjang dilipat (6 pertama + "Lihat semua").
// ============================================================
const GRID_BUKA = new Set();
function padatkanPaparan() {
  const m = document.querySelector("#app main"); if (!m) return;
  const siap = new Set();
  m.querySelectorAll("button.pilihan").forEach((b) => {
    if (siap.has(b) || b.parentElement.classList.contains("pilih-grid")) return;
    const grp = [b]; let n = b.nextElementSibling;
    while (n && n.matches("button.pilihan")) { grp.push(n); n = n.nextElementSibling; }
    grp.forEach((x) => siap.add(x));
    if (grp.length < 2) return;
    const w = document.createElement("div"); w.className = "dana-grid pilih-grid";
    b.before(w); grp.forEach((x) => w.appendChild(x));
  });
  [...m.querySelectorAll(".dana-grid:not(.pilih-grid):not(.papan)")].forEach((g, i) => {
    const bs = [...g.children].filter((x) => x.tagName === "BUTTON"); if (bs.length <= 8) return;
    const kunci = `${TAB}|${SUBTAB[TAB] || ""}|${i}`;
    if (GRID_BUKA.has(kunci)) return;
    bs.slice(6).forEach((x) => (x.style.display = "none"));
    const t = document.createElement("button"); t.className = "lagi-grid";
    t.textContent = `▾ Lihat semua (${bs.length})`;
    t.onclick = () => { GRID_BUKA.add(kunci); bs.forEach((x) => (x.style.display = "")); t.remove(); };
    g.appendChild(t);
  });
}
{
  const _r2 = render;
  render = function render__susunan() { const h = _r2.apply(this, arguments); try { padatkanPaparan(); } catch (e) { console.error(e); } return h; };
}
