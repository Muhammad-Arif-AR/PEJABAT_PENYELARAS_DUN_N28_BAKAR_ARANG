// ============================================================
// GLC (tambahan 2): jawatan pengurusan & lembaga baharu, serta lebih banyak aktiviti
// (umum dan khusus ikut jawatan). Semua syarikat & penyandang lain ialah rekaan / anggaran.
// w = berat keputusan lembaga · fak = pengganda kesan program · pel = pelarasan peluang lobi
// eks = jawatan eksekutif (tidak boleh dipegang PM/MB/Menteri/Exco)
// ============================================================
Object.assign(JAWATAN_GLC, {
  timbPengerusi: { nama: "Timbalan Pengerusi", elaun: 85000, peruntukan: 600000, w: 0.85, fak: 1.05, pel: -15, kos: 7000 },
  cfo: { nama: "Ketua Pegawai Kewangan (CFO)", elaun: 90000, peruntukan: 600000, w: 0.8, fak: 1, pel: -18, kos: 8000, eks: true },
  coo: { nama: "Ketua Pegawai Operasi (COO)", elaun: 90000, peruntukan: 600000, w: 0.8, fak: 1, pel: -18, kos: 8000, eks: true },
  audit: { nama: "Pengerusi Jawatankuasa Audit", elaun: 60000, peruntukan: 300000, w: 0.7, fak: 0.9, pel: -8, kos: 5000 },
  bebas: { nama: "Pengarah Bebas Bukan Eksekutif", elaun: 60000, peruntukan: 250000, w: 0.6, fak: 0.8, pel: -3, kos: 4000 },
  setiausaha: { nama: "Setiausaha Syarikat", elaun: 45000, peruntukan: 150000, w: 0.5, fak: 0.75, pel: 0, kos: 3000, eks: true },
  penasihat: { nama: "Penasihat Khas Lembaga", elaun: 35000, peruntukan: 150000, w: 0.5, fak: 0.7, pel: 5, kos: 2500 },
});
const MAX_KANAN_GLC = 2; // had jawatan kanan (bukan ALP / bukan Pengerusi-PU-CEO) serentak
{
  const _st = sebabTakLayakGLC;
  sebabTakLayakGLC = function sebabTakLayakGLC__glc2(g, jaw) {
    const r = _st.apply(this, arguments); if (r) return r;
    const J = JAWATAN_GLC[jaw]; if (!J || J.atas || jaw === "alp") return null;
    if (J.eks && jawatanEksekutif()) return "PM, MB, Menteri, Timbalan Menteri dan Exco tidak boleh memegang jawatan eksekutif GLC";
    const kanan = Object.entries(S.glc.jawatan).filter(([id, j]) => id !== g.id && JAWATAN_GLC[j] && !JAWATAN_GLC[j].atas && j !== "alp").length;
    if (kanan >= MAX_KANAN_GLC) return `anda sudah memegang ${MAX_KANAN_GLC} jawatan kanan GLC`;
    return null;
  };
  const _pg = peluangGLC;
  peluangGLC = function peluangGLC__glc2(g, jaw) {
    const J = JAWATAN_GLC[jaw];
    if (J?.pel == null) return _pg.apply(this, arguments);
    const skill = jaw === "cfo" || jaw === "audit" ? lvl("kewangan") * 3 : jaw === "coo" ? lvl("pentadbiran") * 3 : jaw === "setiausaha" ? lvl("undang") * 3 : lvl("ekonomi") * 2;
    return clamp(_pg(g, "alp") + J.pel + skill - 6, 3, 88);
  };
  // Pegawai eksekutif dipaksa lepaskan jawatan jika kemudian memegang jawatan eksekutif kerajaan
  const _gm = typeof glcMingguan === "function" ? glcMingguan : null;
  if (_gm) glcMingguan = function () {
    const G = S.glc;
    if (G && jawatanEksekutif()) Object.entries(G.jawatan).forEach(([id, j]) => { if (JAWATAN_GLC[j]?.eks) { delete G.jawatan[id]; delete G.tamat[id]; log(`🏢 Anda melepaskan jawatan ${JAWATAN_GLC[j].nama} ${G.senarai[id]?.nama || id} kerana kini memegang jawatan eksekutif kerajaan.`); } });
    return _gm.apply(this, arguments);
  };
}
// ---------- Aktiviti tambahan ----------
AKTIVITI_GLC.push(
  { id: "csrSekolah", ikon: "🏫", nama: "Program CSR sekolah & komuniti", kos: 70000, cd: 4, teks: "Sokongan semua DM", k: (g, m) => kesanSemua(0.1 * m) },
  { id: "anugerah", ikon: "🏅", nama: "Majlis anugerah pekerja cemerlang", kos: 25000, cd: 6, teks: "Prestasi & pengaruh", k: (g, m) => { _prestasi(g, 0.015 * m); tambahPengaruh(0.3 * m); } },
  { id: "kontrakTempatan", ikon: "🏗️", nama: "Utamakan kontraktor tempatan kawasan", kos: 0, cd: 8, teks: "Sokongan banyak, tetapi prestasi & integriti turun sedikit", k: (g, m) => { kesanSemua(0.15 * m); _prestasi(g, -0.02); S.integ = clamp(S.integ - 0.5, 0, 100); } },
  { id: "eksport", ikon: "🚢", nama: "Misi perdagangan & eksport ke luar negara", kos: 180000, cd: 10, teks: "Prestasi naik banyak & XP Antarabangsa", k: (g, m) => { _prestasi(g, 0.05 * m); xp("antarabangsa", 10); } },
  { id: "ePerolehan", ikon: "🧾", nama: "Sistem e-perolehan telus", kos: 110000, cd: 10, teks: "Integriti naik & prestasi", k: (g, m) => { S.integ = clamp(S.integ + 1.5, 0, 100); _prestasi(g, 0.02 * m); } },
  { id: "jualanRakyat", ikon: "🛒", nama: "Jualan produk harga rakyat", kos: 80000, cd: 4, teks: "Sokongan semua DM (untung turun sedikit)", k: (g, m) => { kesanSemua(0.12 * m); _prestasi(g, -0.01); } },
  { id: "tvet", ikon: "🛠️", nama: "Akademi TVET & latihan kemahiran belia", kos: 150000, cd: 8, teks: "Ahli muda & sokongan", k: (g, m) => { kesanSemua(0.1 * m); if (adaParti()) ahliBaru(Math.round(5 * m)); } },
  { id: "biasiswaGLC", ikon: "🎓", nama: "Biasiswa anak pekerja & penduduk setempat", kos: 100000, cd: 8, teks: "Sokongan semua DM banyak", k: (g, m) => kesanSemua(0.14 * m) },
  { id: "hutang", untuk: ["cfo", "pengerusi", "pengarah", "ceo"], ikon: "📉", nama: "Penstrukturan semula hutang syarikat", kos: 50000, cd: 12, teks: "Prestasi naik banyak (khusus CFO & pengurusan atasan)", k: (g, m) => { _prestasi(g, 0.05 * m); xp("kewangan", 10); } },
  { id: "kawalan", untuk: ["cfo", "audit", "bebas"], ikon: "🛡️", nama: "Semakan kawalan dalaman & pengurusan risiko", kos: 30000, cd: 8, teks: "Integriti naik, risiko SPRM turun", k: (g, m) => { S.integ = clamp(S.integ + 1, 0, 100); S.sprm = Math.max(0, (S.sprm || 0) - 0.5); xp("kewangan", 6); } },
  { id: "lean", untuk: ["coo", "ceo", "pengarah"], ikon: "⚙️", nama: "Program kecekapan operasi (lean)", kos: 60000, cd: 6, teks: "Prestasi naik", k: (g, m) => { _prestasi(g, 0.035 * m); xp("pentadbiran", 6); } },
  { id: "automasi", untuk: ["coo", "ceo"], ikon: "🤖", nama: "Naik taraf kilang & automasi", kos: 250000, cd: 12, teks: "Prestasi naik sangat banyak", k: (g, m) => { _prestasi(g, 0.07 * m); xp("teknologi", 8); } },
  { id: "retretLembaga", untuk: ["pengerusi", "timbPengerusi"], ikon: "🧭", nama: "Retret strategik lembaga pengarah", kos: 40000, cd: 8, teks: "Prestasi & pengaruh", k: (g, m) => { _prestasi(g, 0.025 * m); tambahPengaruh(0.4 * m); } },
  { id: "tadbirUrus", untuk: ["setiausaha", "audit"], ikon: "📚", nama: "Kemas kini tadbir urus & pematuhan", kos: 15000, cd: 6, teks: "Integriti & XP Undang-undang", k: (g, m) => { S.integ = clamp(S.integ + 0.8, 0, 100); xp("undang", 8); } },
  { id: "kertasDasar", untuk: ["penasihat", "bebas", "timbPengerusi"], ikon: "📝", nama: "Kertas cadangan dasar kepada lembaga", kos: 10000, cd: 6, teks: "Pengaruh & XP Ekonomi", k: (g, m) => { tambahPengaruh(0.4 * m); xp("ekonomi", 8); } },
  { id: "lawatanALP", untuk: ["alp", "bebas", "penasihat"], ikon: "🦺", nama: "Lawatan tapak sebagai ahli lembaga", kos: 15000, cd: 4, teks: "Prestasi sedikit & sokongan", k: (g, m) => { _prestasi(g, 0.01 * m); kesanSemua(0.03 * m); } },
);
AKTIVITI_YAYASAN.push(
  { id: "yatimY", ikon: "🌙", nama: "Program anak yatim & asnaf Ramadan", kos: 90000, cd: 8, teks: "Sokongan Melayu & semua DM", k: (g, m) => { kesanSemua(0.08 * m); kesanKaum(null, { melayu: 0.2 * m, cina: 0, india: 0, lain: 0 }); } },
  { id: "iptY", ikon: "🎒", nama: "Bantuan kemasukan IPT pelajar B40", kos: 120000, cd: 6, teks: "Sokongan semua DM & ahli muda", k: (g, m) => { kesanSemua(0.12 * m); if (adaParti()) ahliBaru(Math.round(3 * m)); } },
  { id: "endowmen", ikon: "🏦", nama: "Wakaf & dana endowmen yayasan", kos: 250000, cd: 12, teks: "Prestasi yayasan naik banyak & integriti", k: (g, m) => { _prestasi(g, 0.1 * m); S.integ = clamp(S.integ + 0.5, 0, 100); } },
  { id: "transitY", ikon: "🛏️", nama: "Rumah transit gelandangan", kos: 100000, cd: 8, teks: "Sokongan semua DM & tular", k: (g, m) => { kesanSemua(0.1 * m); S.viral = clamp(S.viral + 0.8, -50, 50); } },
  { id: "mentalY", ikon: "💚", nama: "Program kesihatan mental belia", kos: 60000, cd: 6, teks: "Ahli muda & sokongan", k: (g, m) => { kesanSemua(0.06 * m); if (adaParti()) ahliBaru(Math.round(3 * m)); } },
  { id: "nelayanY", ikon: "🎣", nama: "Bantuan peralatan nelayan & petani", kos: 110000, cd: 6, teks: "DM paling lemah naik banyak", k: (g, m) => { const i = DM.map((_, i) => i).sort((a, b) => sok(a) - sok(b))[0]; if (i != null) S.bonus[i] += 1.2 * m; } },
);
// Aktiviti yang boleh dijalankan pada satu entiti, ikut jawatan pemain
function aktivitiEntiti(g) {
  const L = adaYayasan(g) ? AKTIVITI_YAYASAN : AKTIVITI_GLC, j = glcData().jawatan?.[g.id];
  if (!j || sayaPelantik(g)) return L;
  return L.filter((a) => !a.untuk || a.untuk.includes(j));
}
{
  const _ja = jalanAktGLC;
  jalanAktGLC = function jalanAktGLC__glc2(gid, aid) {
    const g = glcData().senarai[gid];
    if (g && !aktivitiEntiti(g).some((a) => a.id === aid)) return toast("Aktiviti ini khusus untuk jawatan lain.");
    return _ja.apply(this, arguments);
  };
}
