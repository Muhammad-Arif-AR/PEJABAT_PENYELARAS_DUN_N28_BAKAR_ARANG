// ============================================================
// LEGASI RENTAS GENERASI (P3, pakej 6.3)
// Apabila watak bersara atau meninggal dunia, rekod legasinya disimpan berasingan daripada simpanan permainan
// (localStorage "kerusi_legasi", hingga 10 generasi). Pemain boleh memulakan permainan baharu sebagai pewaris
// di kawasan dan parti yang sama. Pewaris mewarisi sebahagian rangkaian dan reputasi:
//   Bonus  — pengaruh awal, sebahagian harta selepas cukai pusaka, kepercayaan pengundi dan pimpinan,
//            kemahiran rangkaian, nostalgia pengundi jika pendahulu pernah menjadi ketua kerajaan.
//   Risiko — skandal lama diingati pengundi, pemerhatian SPRM jika integriti pendahulu rendah,
//            dendam lawan yang pernah diserang, dan tuduhan politik dinasti.
// Legasi juga meninggalkan kesan kepada parti: nama pendahulu kekal dalam rekod dan berita.
// State: localStorage kerusi_legasi [rekod], S.legasi { generasi, dari, bonus[], risiko[] }
// ============================================================
const KUNCI_LEGASI = "kerusi_legasi";
function bacaLegasi() { try { return JSON.parse(localStorage.getItem(KUNCI_LEGASI) || "[]"); } catch (e) { return []; } }
function rekodLegasiSemasa() {
  const W = typeof pecahanLegasi === "function" ? pecahanLegasi() : { jumlah: S.bersara?.skor || 0, gred: "" };
  const krisis = (S.garisMasa || []).filter((e) => e.jenis === "krisis").length;
  const H = typeof hidupSaya === "function" ? hidupSaya() : S.hidup || {};
  const a = (H.anak || []).find((x) => x.nama === (S.bersara?.pewaris || H.pewaris));
  return {
    id: `${S.benih || 0}-${S.minggu}`, generasi: (S.legasi?.generasi || 1),
    nama: typeof namaPenuh === "function" ? namaPenuh() : S.nama, parti: S.parti, gab: gab(),
    kerusi: { nid: S.kerusi.nid, pkod: S.kerusi.pkod, dkod: S.kerusi.dkod }, label: typeof kerusiLabel === "function" ? kerusiLabel() : "",
    tahun: tarikh().tahun, minggu: S.minggu, skor: W.jumlah, gred: W.gred || "", meninggal: !!S.bersara?.meninggal,
    pengaruh: Math.round(S.pengaruh), integ: Math.round(S.integ), wang: Math.round(S.wang), krisis,
    jawatan: typeof nilaiJawatanKini === "function" ? Math.max(S.jawTertinggi || 0, nilaiJawatanKini()) : 0,
    percayaPengundi: typeof percaya === "function" ? Math.round(percaya("pengundi")) : 0,
    percayaPimpinan: typeof percaya === "function" ? Math.round(percaya("pimpinan")) : 0,
    dendam: Object.entries(S.memori || {}).filter(([k, D]) => k.startsWith("lawan:") && D.percaya < -20).map(([k, D]) => [k, Math.round(D.percaya)]),
    mataLaluan: typeof mataLaluan === "function" ? mataLaluan() : 0,
    pewaris: a ? { nama: a.nama, j: a.j, umur: a.umur } : (S.bersara?.pewaris ? { nama: S.bersara.pewaris, j: "L", umur: 30 } : null),
    agama: S.agama,
  };
}
function simpanRekodLegasi() {
  if (!S?.bersara) return null;
  const L = bacaLegasi(), r = rekodLegasiSemasa();
  if (L.some((x) => x.id === r.id)) return L.find((x) => x.id === r.id);
  L.unshift(r);
  localStorage.setItem(KUNCI_LEGASI, JSON.stringify(L.slice(0, 10)));
  return r;
}
// Kira apa yang diwarisi pewaris (tanpa mengubah state) — dipapar sebelum pemain bersetuju
function kiraWarisan(r) {
  const bonus = [], risiko = [];
  const pg = Math.min(15, Math.round(r.skor / 12)); if (pg > 0) bonus.push(["pengaruh", pg, `Pengaruh awal +${pg} daripada nama keluarga dalam parti`]);
  const harta = Math.round(Math.max(0, r.wang) * 0.3); if (harta > 0) bonus.push(["wang", harta, `Harta pusaka ${RM(harta)} (30% selepas cukai, hutang dan pembahagian keluarga)`]);
  if (r.percayaPengundi > 5) bonus.push(["pengundi", Math.round(r.percayaPengundi * 0.4), `Pengundi menyimpan sebahagian kepercayaan terhadap keluarga anda`]);
  if (r.percayaPimpinan > 5) bonus.push(["pimpinan", Math.round(r.percayaPimpinan * 0.3), `Pimpinan parti mengenali jasa pendahulu anda`]);
  bonus.push(["rangkaian", Math.min(3, 1 + Math.floor(r.skor / 120)), `Rangkaian politik keluarga: kemahiran Rangkaian naik ${Math.min(3, 1 + Math.floor(r.skor / 120))} tahap`]);
  if (r.jawatan >= 70) bonus.push(["nostalgia", 3, "Nostalgia pengundi terhadap zaman pendahulu memimpin kerajaan: sokongan +3 di semua DM"]);
  if (r.krisis >= 3 || r.percayaPengundi < -10) risiko.push(["skandal", -Math.min(20, 4 + r.krisis * 2), `Pengundi masih ingat ${r.krisis} krisis dan kontroversi pendahulu anda`]);
  if (r.integ < 50) risiko.push(["sprm", 15, "SPRM memerhati harta pusaka keluarga kerana integriti pendahulu rendah"]);
  r.dendam.forEach(([k, v]) => risiko.push(["dendam", Math.round(v * 0.5), `${k.replace("lawan:", "Gabungan lawan ")} masih berdendam dengan keluarga anda`]));
  risiko.push(["dinasti", -3, "Lawan menuduh anda politik dinasti: integriti awal turun 3"]);
  return { bonus, risiko };
}
function terapWarisan(r) {
  const { bonus, risiko } = kiraWarisan(r);
  [...bonus, ...risiko].forEach(([k, v]) => {
    if (k === "pengaruh") S.pengaruh = clamp(S.pengaruh + v, 0, 100);
    else if (k === "wang") ubahWang(v, `Harta pusaka daripada ${r.nama}`, "lain");
    else if (k === "pengundi") ingatPolitik("pengundi", v, `Keluarga ${r.nama} pernah berkhidmat di kawasan ini`, true);
    else if (k === "pimpinan") ingatPolitik("pimpinan", v, `Jasa ${r.nama} kepada parti`, true);
    else if (k === "rangkaian") { lvl("rangkaian"); S.skill.rangkaian.lvl = Math.min(10, S.skill.rangkaian.lvl + v); }
    else if (k === "nostalgia") denganPunca("Nostalgia legasi keluarga", () => kesanSemua(v));
    else if (k === "skandal") ingatPolitik("pengundi", v, `Skandal dan kontroversi zaman ${r.nama}`, true);
    else if (k === "sprm") S.sprm = (S.sprm || 0) + v;
    else if (k === "dinasti") S.integ = clamp(S.integ + v, 0, 100);
  });
  r.dendam.forEach(([k, v]) => ingatPolitik(k, Math.round(v * 0.5), `Dendam lama terhadap ${r.nama}`, true));
  S.legasi = { generasi: (r.generasi || 1) + 1, dari: r.nama, dariId: r.id, bonus: bonus.map((x) => x[2]), risiko: risiko.map((x) => x[2]) };
  log(`👑 Generasi ke-${S.legasi.generasi}: anda meneruskan legasi ${r.nama} di ${r.label}.`, "penting");
  if (typeof beritaBaru === "function") beritaBaru({ sek: "politik", jenis: "puji", pemain: true, tajuk: `Pewaris ${r.nama} mula aktif dalam politik ${r.parti === "BEBAS" ? "bebas" : r.parti}` });
}
async function mulaPewaris(id) {
  const r = bacaLegasi().find((x) => x.id === id); if (!r) return toast("Rekod legasi tidak dijumpai.");
  const p = r.pewaris || { nama: `Pewaris ${String(r.nama).split(" ").pop()}`, j: "L", umur: 30 };
  await gameBaru({ nid: r.kerusi.nid, pkod: r.kerusi.pkod, dkod: r.kerusi.dkod, nama: p.nama, jantina: p.j === "P" ? "P" : "L", umur: Math.max(21, p.umur || 30), agama: r.agama, parti: r.parti });
  if (!S) return;
  document.querySelectorAll(".modal").forEach((m) => m.remove());
  terapWarisan(r);
  simpan(); render();
  modal(`👑 Generasi ke-${S.legasi.generasi}`, `<p>Anda kini <b>${esc(S.nama)}</b>, meneruskan legasi <b>${esc(r.nama)}</b> di ${esc(r.label)}.</p>
    <h4>Bonus yang diwarisi</h4>${S.legasi.bonus.map((t) => `<p class="kecil hijau">✅ ${esc(t)}</p>`).join("")}
    <h4>Risiko yang diwarisi</h4>${S.legasi.risiko.map((t) => `<p class="kecil merah">⚠️ ${esc(t)}</p>`).join("")}`);
}
function sahkanPewaris(id) {
  const r = bacaLegasi().find((x) => x.id === id); if (!r) return;
  const { bonus, risiko } = kiraWarisan(r), nama = r.pewaris?.nama || "seorang pewaris keluarga";
  sahkan(`Mulakan generasi baharu sebagai ${nama}?`, `Permainan semasa akan digantikan. Pewaris bermula di ${r.label} bersama ${r.parti === "BEBAS" ? "barisan bebas" : r.parti}. Bonus: ${bonus.map((b) => b[2]).join("; ")}. Risiko: ${risiko.map((b) => b[2]).join("; ")}.`, () => mulaPewaris(id), "Ya, mula sebagai pewaris");
}
function kadLegasiGenerasi() {
  if (!S) return "";
  const L = bacaLegasi();
  let h = "";
  if (S.bersara) {
    const r = simpanRekodLegasi();
    h += `<section class="kad"><h3>👑 Legasi rentas generasi</h3><p class="kecil">Kerjaya ${esc(r.nama)} telah tamat. Rekod legasi disimpan. Anda boleh meneruskan permainan sebagai pewaris di kawasan yang sama.</p>
      <button onclick="sahkanPewaris('${r.id}')">👑 Mula sebagai ${esc(r.pewaris?.nama || "pewaris keluarga")}</button>${r.pewaris ? "" : `<p class="kecil">Anda belum memilih pewaris. Seorang ahli keluarga akan meneruskan legasi.</p>`}</section>`;
  }
  if (S.legasi) h += `<section class="kad"><h3>👑 Warisan keluarga (generasi ke-${S.legasi.generasi})</h3><p class="kecil">Anda meneruskan legasi <b>${esc(S.legasi.dari)}</b>.</p>${S.legasi.bonus.map((t) => `<p class="kecil hijau">✅ ${esc(t)}</p>`).join("")}${S.legasi.risiko.map((t) => `<p class="kecil merah">⚠️ ${esc(t)}</p>`).join("")}</section>`;
  if (L.length) h += `<section class="kad"><h3>📜 Salasilah politik</h3>${L.map((x) => `<div class="baris-s"><span class="kecil">Generasi ${x.generasi}: <b>${esc(x.nama)}</b> (${esc(x.parti)}, ${esc(x.label)}) · ${x.meninggal ? "meninggal dunia" : "bersara"} ${x.tahun}</span><b style="white-space:nowrap">${x.skor}${x.gred ? ` ${esc(x.gred)}` : ""}</b></div>`).join("")}</section>`;
  return h;
}
{
  const _ks = kadStatKarier;
  kadStatKarier = function kadStatKarier__legasi() { return _ks.apply(this, arguments) + kadLegasiGenerasi(); };
}
