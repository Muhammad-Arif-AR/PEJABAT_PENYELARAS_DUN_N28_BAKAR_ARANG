// ============================================================
// PENGESAN INVARIAN (P0.3)
// Menyemak keadaan yang mustahil selepas setiap minggu dan semasa permainan dimuat.
//  - "baiki": nilai rosak dibetulkan secara automatik (nombor bukan nombor, luar julat, saiz senarai).
//  - "amaran": keadaan bercanggah direkod untuk diperiksa tanpa diubah (struktur jawatan).
// Rekod: S._invarian = [{ w, k, t, baiki }] (40 terakhir). Ujian memastikan senarai ini kosong.
// ============================================================
const HAD_JULAT = { pengaruh: [0, 100], integ: [0, 100], viral: [-50, 50], jentera: [0, 10], sprm: [0, Infinity] };
function _inv(k, t, baiki) {
  const L = (S._invarian ??= []);
  // Elak rekod berulang setiap minggu untuk perkara yang sama
  if (L.some((x) => x.k === k && S.minggu - x.w < 4)) return;
  L.unshift({ w: S.minggu, k, t, baiki: !!baiki });
  S._invarian = L.slice(0, 40);
}
const _nombor = (v) => typeof v === "number" && Number.isFinite(v);
function semakInvarian() {
  if (!S || S.tamat === undefined) return [];
  const sebelum = (S._invarian || []).length, rekodBaru = [];
  const catat = (k, t, baiki) => { rekodBaru.push(k); _inv(k, t, baiki); };
  // 1. Masa
  if (!Number.isInteger(S.minggu) || S.minggu < 0) { catat("minggu", `Minggu tidak sah (${S.minggu}); dibundarkan.`, true); S.minggu = Math.max(0, Math.round(+S.minggu || 0)); }
  // 2. Wang: mesti nombor bulat
  if (!_nombor(S.wang)) { catat("wang", "Duit sendiri bukan nombor; ditetapkan kepada 0.", true); typeof tetapkanWang === "function" ? tetapkanWang(0) : (S.wang = 0); }
  else if (S.wang !== Math.round(S.wang)) { S.wang = Math.round(S.wang); if (S._wangJangka != null) S._wangJangka = Math.round(S._wangJangka); }
  // 3. Penunjuk dalam julat
  for (const [k, [lo, hi]] of Object.entries(HAD_JULAT)) {
    if (S[k] === undefined) continue;
    if (!_nombor(S[k])) { catat(k, `Nilai ${k} bukan nombor; ditetapkan kepada ${Math.max(lo, 0)}.`, true); S[k] = Math.max(lo, 0); }
    else if (S[k] < lo || S[k] > hi) { catat(k, `Nilai ${k} (${S[k]}) di luar julat ${lo}–${hi}; dihadkan.`, true); S[k] = clamp(S[k], lo, hi); }
  }
  // 4. Bonus sokongan DM: satu nilai bagi setiap DM, semuanya nombor
  if (Array.isArray(S.bonus) && typeof DM !== "undefined" && DM.length) {
    if (S.bonus.length !== DM.length) { catat("bonus", `Bilangan bonus DM (${S.bonus.length}) tidak sama dengan bilangan DM (${DM.length}); diselaraskan.`, true); S.bonus = DM.map((_, i) => (_nombor(S.bonus[i]) ? S.bonus[i] : 0)); }
    S.bonus.forEach((v, i) => { if (!_nombor(v)) { catat("bonusNaN", "Bonus sokongan DM bukan nombor; ditetapkan kepada 0.", true); S.bonus[i] = 0; } });
  }
  // 5. Dana: tidak negatif dan nombor
  Object.entries(S.tabung || {}).forEach(([u, v]) => { if (!_nombor(v) || v < 0) { catat("tabung", `Tabung ${u} tidak sah (${v}); ditetapkan kepada 0.`, true); S.tabung[u] = 0; } });
  ["peruntukan", "danaNegeri"].forEach((k) => { if (S[k] != null && (!_nombor(S[k]) || S[k] < 0)) { catat(k, `${k} tidak sah (${S[k]}); ditetapkan kepada 0.`, true); S[k] = 0; } });
  // 6. Senarai masalah tidak melebihi had
  if (typeof HAD_ADUAN !== "undefined" && (S.aduan?.length || 0) > HAD_ADUAN) { catat("aduan", `Aduan melebihi had (${S.aduan.length}/${HAD_ADUAN}); yang paling lama dibuang.`, true); S.aduan = S.aduan.slice(-HAD_ADUAN); }
  // 7. Parti wujud
  if (S.parti !== "BEBAS" && !(S.partiBaru?.lulus && S.partiBaru.id === S.parti) && !PARTI.some((p) => p.id === S.parti)) catat("parti", `Parti pemain (${S.parti}) tidak wujud dalam senarai parti.`);
  // 8. Jawatan parti tanpa parti
  if (S.parti === "BEBAS" && !S.partiBaru?.lulus && (S.pj || S.pjNegeri || S.pjPusat || S.presiden)) catat("jawatanBebas", "Pemain bebas tetapi masih memegang jawatan parti.");
  // 9. Jawatan kerajaan bercanggah
  const exco = Array.isArray(S.exco) ? S.exco.length > 0 : !!S.exco;
  if (S.mb && !exco) catat("mbExco", `${typeof gelaranKetua === "function" ? gelaranKetua() : "MB"} tanpa senarai portfolio Exco.`);
  if (exco && !S.adun && !(typeof adunKedua === "function" && adunKedua())) catat("excoAdun", "Exco tetapi bukan ADUN.");
  if (typeof kabinet === "function" && kabinet()) {
    const mp = (S.adun && !S.kerusi.dkod) || (typeof mpKedua === "function" && mpKedua());
    if (!mp && !(typeof senator === "function" && senator())) catat("kabinetMP", "Anggota Kabinet tetapi bukan Ahli Parlimen atau Senator.");
  }
  // 10. Lejar wang seimbang
  if (typeof selarasLejar === "function") { const b = selarasLejar(); if (b) catat("lejar", `Perubahan duit sendiri ${RM(b)} tidak direkod dalam lejar; dicatat sebagai pelarasan.`, true); }
  return rekodBaru;
}
// Senarai untuk paparan Tetapan
function vKesihatanData() {
  const L = S?._invarian || [];
  return `<section class="kad"><h3>🩺 Kesihatan data permainan</h3>${L.length ? `<p class="kecil">${L.length} semakan direkod. Yang bertanda 🔧 telah dibetulkan secara automatik.</p>${L.slice(0, 10).map((x) => `<div class="baris-s"><span class="kecil">${tarikh(x.w).teks}</span><span>${x.baiki ? "🔧" : "⚠️"} ${esc(x.t)}</span></div>`).join("")}` : `<p class="kecil">Tiada percanggahan dikesan. Setiap minggu permainan menyemak wang, julat penunjuk, dana, senarai masalah dan jawatan.</p>`}</section>`;
}
{
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__invarian() {
    const r = _ms.apply(this, arguments);
    try { semakInvarian(); } catch (e) { console.error(e); }
    return r;
  };
  const _mt = menuTetapan;
  menuTetapan = function menuTetapan__invarian() { return _mt.apply(this, arguments) + (S ? vKesihatanData() : ""); };
  const _r = render;
  let _dimuat = null;
  render = function render__invarian() {
    if (S && _dimuat !== S) { _dimuat = S; try { semakInvarian(); } catch (e) { console.error(e); } }
    return _r.apply(this, arguments);
  };
}
