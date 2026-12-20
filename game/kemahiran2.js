// ============================================================
// TAB KEMAHIRAN (Fasa 5, perkara 34): subtab 14 → 4
// 📊 Ringkasan · 📚 Kemahiran · 🎓 Pengajian · 🎯 Latihan & Kelebihan
// ============================================================
const TERAS_KEMAHIRAN = ["pidato", "pengundi", "kebajikan", "media", "strategi", "rangkaian", "kepimpinan", "dana", "krisis", "integriti"];
const infoKat = (kat) => KATEGORI_KEMAHIRAN.find(([k]) => k === kat);
function purataKat(kat) { const s = KEMAHIRAN.filter((k) => k.kat === kat); return s.length ? s.reduce((a, k) => a + lvl(k.id), 0) / s.length : 0; }
function xpSkill(id) { lvl(id); return S.skill[id]?.xp || 0; }
function cadanganKemahiran() {
  const calon = KEMAHIRAN.filter((k) => lvl(k.id) < 10).map((k) => {
    let skor = xpSkill(k.id) / 100 * 3;                         // hampir naik tahap
    if (TERAS_KEMAHIRAN.includes(k.id)) skor += 2;               // penting untuk semua ahli politik
    if (lvl(k.id) === 4 || lvl(k.id) === 9) skor += 2.5;         // hampir buka kelebihan tahap 5 / 10
    if (S.adun || S.mp) { if (["dasar", "undang", "debat"].includes(k.id) || k.kat === "dasar") skor += 1; }
    if (S.exco || S.mb || S.kabinet?.jaw) { if (k.kat === "dasar" || k.kat === "ekonomi") skor += 1; }
    skor -= lvl(k.id) * 0.15;
    return { k, skor };
  }).sort((a, b) => b.skor - a.skor).slice(0, 5);
  return calon.map(({ k }) => k);
}
function sebabCadangan(k) {
  const n = lvl(k.id), xp = xpSkill(k.id);
  if (n === 4 || n === 9) return `hampir buka kelebihan tahap ${n + 1}`;
  if (xp >= 60) return `XP ${xp}/100, hampir naik tahap`;
  if (TERAS_KEMAHIRAN.includes(k.id)) return "kemahiran teras ahli politik";
  return "sesuai dengan jawatan anda";
}
function vKemRingkasan() {
  const purata = KEMAHIRAN.reduce((a, k) => a + lvl(k.id), 0) / KEMAHIRAN.length;
  const maks = KEMAHIRAN.filter((k) => lvl(k.id) >= 10).length, k5 = KEMAHIRAN.filter((k) => lvl(k.id) >= 5).length;
  const top = [...KEMAHIRAN].sort((a, b) => lvl(b.id) - lvl(a.id) || xpSkill(b.id) - xpSkill(a.id)).slice(0, 5);
  return `<section class="kad"><h3>📊 Ringkasan Kemahiran</h3><p class="kecil">Kemahiran naik melalui kursus berbayar atau XP daripada aktiviti harian (100 XP = 1 tahap, maks 10). Tahap 5 & 10 membuka kelebihan pasif.</p>
    <div class="harta-ring"><div><span class="kecil">Purata tahap</span><b>${purata.toFixed(1)}</b></div><div><span class="kecil">Jumlah kemahiran</span><b>${KEMAHIRAN.length}</b></div><div><span class="kecil">Tahap ≥ 5</span><b>${k5}</b></div><div><span class="kecil">Maksimum</span><b>${maks}</b></div></div></section>
  <section class="kad"><h3>🗂️ Kategori</h3><p class="kecil">Tekan petak untuk lihat kemahiran kategori itu.</p><div class="petak-kat">${KATEGORI_KEMAHIRAN.map(([kat, nama]) => { const p = purataKat(kat);
      return `<button onclick="SUBTAB.kemahiran='senarai';SUBTAB._kk='${kat}';render()"><span>${esc(nama)}</span><b>${p.toFixed(1)}</b>${bar(p * 10, "#3f6ad8")}</button>`; }).join("")}</div></section>
  <section class="kad"><h3>⭐ Terbaik</h3>${top.map((k) => `<div class="baris-s"><span>${esc(k.nama)}</span><b>${lvl(k.id)}/10</b></div>`).join("")}</section>
  <section class="kad"><h3>💡 Cadangan</h3>${cadanganKemahiran().map((k) => `<div class="baris-s"><span>${esc(k.nama)} <span class="kecil">· tahap ${lvl(k.id)} · ${sebabCadangan(k)}</span></span>${lvl(k.id) < 10 ? `<button class="kecil" onclick="latih('${k.id}')">${RM(kosKursus(k.id))}</button>` : ""}</div>`).join("")}</section>`;
}
function barisKemahiran(k, sorok) {
  const n = lvl(k.id), xp = xpSkill(k.id), K = typeof KELEBIHAN !== "undefined" ? KELEBIHAN[k.id] : null;
  return `<details class="harta-i sk-row" data-n="${esc(k.nama.toLowerCase())}"${sorok ? ` style="display:none"` : ""}><summary><span><b>${esc(k.nama)}</b>${n >= 10 ? " ✅" : ""}</span><span class="kecil"><b>${n}/10</b> ▾</span></summary>
    ${bar(n * 10 + (n < 10 ? xp / 10 : 0), "#3f6ad8")}<div class="kecil">XP ${xp}/100 · ${esc(k.kesan)}${K ? `<br>${n >= 5 ? "✅" : "🔒"} T5: ${esc(K.t5)} · ${n >= 10 ? "✅" : "🔒"} T10: ${esc(K.t10)}` : ""}</div>
    ${n < 10 ? `<div class="baris"><button class="kecil" onclick="latih('${k.id}')">${esc(k.kursus)} — ${RM(kosKursus(k.id))}</button></div>` : ""}</details>`;
}
function cariKemahiran(q) {
  q = (q || "").toLowerCase().trim(); SUBTAB._kq = q;
  document.querySelectorAll(".sk-row").forEach((el) => { el.style.display = !q || el.dataset.n.includes(q) ? "" : "none"; });
}
function vKemSenarai() {
  const kats = ["semua", ...KATEGORI_KEMAHIRAN.map(([k]) => k)];
  if (!kats.includes(SUBTAB._kk)) SUBTAB._kk = "semua";
  const tapis = SUBTAB._kt || "semua", susun = SUBTAB._ks || "kat";
  let L = KEMAHIRAN.filter((k) => SUBTAB._kk === "semua" || k.kat === SUBTAB._kk);
  if (tapis === "naik") L = L.filter((k) => lvl(k.id) < 10); else if (tapis === "maks") L = L.filter((k) => lvl(k.id) >= 10);
  if (susun === "nama") L = [...L].sort((a, b) => a.nama.localeCompare(b.nama));
  else if (susun === "tinggi") L = [...L].sort((a, b) => lvl(b.id) - lvl(a.id));
  else if (susun === "rendah") L = [...L].sort((a, b) => lvl(a.id) - lvl(b.id));
  const label = (k) => (k === "semua" ? "Semua" : infoKat(k)[1].split(" ").slice(0, 2).join(" ").replace(".", ""));
  const sel = (id, v, opts) => `<select id="${id}" onchange="SUBTAB.${id}=this.value;render()">${opts.map(([a, b]) => `<option value="${a}" ${a === v ? "selected" : ""}>${b}</option>`).join("")}</select>`;
  return `<section class="kad"><div class="baris">${kats.map((k) => `<button class="chip ${k === SUBTAB._kk ? "aktif" : ""}" onclick="SUBTAB._kk='${k}';render()">${esc(label(k))}</button>`).join("")}</div>
    <div class="baris"><input id="kh-cari" placeholder="🔍 Cari kemahiran…" value="${esc(SUBTAB._kq || "")}" oninput="cariKemahiran(this.value)" style="flex:1;min-width:0">
    ${sel("_kt", tapis, [["semua", "Semua"], ["naik", "Boleh naik"], ["maks", "Maksimum"]])}${sel("_ks", susun, [["kat", "Asal"], ["nama", "Nama"], ["tinggi", "Tahap ↓"], ["rendah", "Tahap ↑"]])}</div>
    <p class="kecil">${SUBTAB._kk === "semua" ? "Semua kategori" : esc(infoKat(SUBTAB._kk)[1])}: ${L.length} kemahiran · purata ${(L.reduce((a, k) => a + lvl(k.id), 0) / Math.max(1, L.length)).toFixed(1)}</p></section>
    <section class="kad">${L.map((k) => barisKemahiran(k, SUBTAB._kq && !k.nama.toLowerCase().includes(SUBTAB._kq))).join("") || `<p class="kecil">Tiada kemahiran sepadan.</p>`}</section>`;
}
function vKemPengajian() {
  const ijazah = typeof ijazahSaya === "function" ? ijazahSaya() : [];
  return kadPengajian() + (ijazah.length ? `<section class="kad"><h3>🎓 Kelayakan Akademik (${ijazah.length})</h3>${ijazah.map((id) => { const P = PENGAJIAN.find((p) => p.id === id); return P ? `<div class="baris-s"><span>${esc(P.nama)}</span></div>` : ""; }).join("")}</section>` : "");
}
function vKemLatihan() {
  const pilih = `<select id="latih-skill">${KEMAHIRAN.filter((k) => lvl(k.id) < 10).map((k) => `<option value="${k.id}">${esc(k.nama)} (${lvl(k.id)})</option>`).join("")}</select>`;
  const L = KEMAHIRAN.filter((k) => KELEBIHAN[k.id]);
  const dibuka = L.filter((k) => lvl(k.id) >= 5);
  const hampir = L.filter((k) => lvl(k.id) < 10).sort((a, b) => { const j = (k) => (lvl(k.id) < 5 ? 5 : 10) - lvl(k.id) - xpSkill(k.id) / 100; return j(a) - j(b); }).slice(0, 5);
  const baris = (k) => { const n = lvl(k.id), K = KELEBIHAN[k.id]; return `<div class="baris-s"><span><b>${esc(k.nama)}</b> <span class="kecil">tahap ${n}</span><br><span class="kecil">${n >= 5 ? "✅" : "🔒"} T5: ${esc(K.t5)} · ${n >= 10 ? "✅" : "🔒"} T10: ${esc(K.t10)}</span></span></div>`; };
  return `<section class="kad"><h3>🎯 Latihan Tambahan</h3><div class="baris">Kemahiran: ${pilih}</div><div class="dana-grid">${LATIHAN.map((T) => `<button onclick="latihTambahan('${T.id}')">${T.ikon} ${T.nama}${labelCd("latih_" + T.id, T.cd)}<br><span class="kecil">${RM(T.kos)} · ${esc(T.teks)}</span></button>`).join("")}</div></section>
  <section class="kad"><h3>🏅 Kelebihan Dibuka (${dibuka.length})</h3>${dibuka.length ? dibuka.map(baris).join("") : `<p class="kecil">Belum ada. Capai tahap 5 dalam mana-mana kemahiran.</p>`}</section>
  <section class="kad"><h3>⏳ Paling Hampir Dibuka</h3>${hampir.map(baris).join("")}
    <details class="lipat"><summary>Lihat semua (${L.length}) ▾</summary>${L.map(baris).join("")}</details></section>`;
}
vKemahiran = function vKemahiran__kemahiran2() {
  if (["latihan", "ringkasan", "senarai", "pengajian"].indexOf(SUBTAB.kemahiran) < 0 && KATEGORI_KEMAHIRAN.some(([k]) => k === SUBTAB.kemahiran)) { SUBTAB._kk = SUBTAB.kemahiran; SUBTAB.kemahiran = "senarai"; }
  return subTab("kemahiran", [
    ["ringkasan", "📊 Ringkasan", vKemRingkasan],
    ["senarai", `📚 Kemahiran (${KEMAHIRAN.length})`, vKemSenarai, true],
    ["pengajian", `🎓 Pengajian${pengajianSaya().length ? ` (${pengajianSaya().length})` : ""}`, vKemPengajian, true],
    ["latihan", "🎯 Latihan & Kelebihan", vKemLatihan, true],
  ]);
};
