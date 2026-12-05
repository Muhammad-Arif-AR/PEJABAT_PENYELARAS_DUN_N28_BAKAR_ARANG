// ============================================================
// GLC: Syarikat Berkaitan Kerajaan (Persekutuan & Negeri)
// - Pengerusi, Pengarah Urusan dan CEO setiap GLC dilantik PM (GLC Persekutuan) atau MB (GLC negeri).
//   Boleh dilantik daripada mana-mana ahli parti kerajaan, termasuk Ahli Parlimen dan ADUN.
// - PM, MB, Menteri, Timbalan Menteri dan Exco hanya boleh memegang jawatan ALP (Ahli Lembaga Pengarah).
// - ALP: maksimum 20 orang setiap GLC; seorang boleh menjadi ALP di seberapa banyak GLC.
// - Elaun (dibayar penuh setiap minggu): Pengerusi / Pengarah Urusan / CEO RM125,000; ALP RM45,000 setiap lembaga.
// - Peruntukan khas (setahun, tidak hangus): Pengerusi / Pengarah Urusan / CEO RM900,000; ALP RM200,000 setiap lembaga.
// - Pengerusi / Pengarah Urusan / CEO mengurus GLC untuk menaikkan keuntungan yang dibayar sebagai dividen kepada kerajaan.
// ============================================================
const JAWATAN_GLC = {
  pengerusi: { nama: "Pengerusi", elaun: 125000, peruntukan: 900000, atas: true },
  pengarah: { nama: "Pengarah Urusan", elaun: 125000, peruntukan: 900000, atas: true },
  ceo: { nama: "CEO", elaun: 125000, peruntukan: 900000, atas: true },
  alp: { nama: "Ahli Lembaga Pengarah", elaun: 45000, peruntukan: 200000, atas: false },
};
const MAX_ALP = 20, PENGGAL_GLC = 156;
// bhg = bahagian keuntungan GLC Persekutuan (%), anggaran untuk game
const GLC_PUSAT = [
  ["petronas", "Petronas", "Minyak & gas", 50], ["khazanah", "Khazanah Nasional", "Pelaburan", 8], ["pnb", "Permodalan Nasional Berhad (PNB)", "Pengurusan dana", 8],
  ["tnb", "Tenaga Nasional Berhad", "Tenaga", 7], ["tm", "Telekom Malaysia", "Telekomunikasi", 3], ["bsn", "Bank Simpanan Nasional", "Perbankan", 2],
  ["bankrakyat", "Bank Rakyat", "Perbankan", 3], ["th", "Lembaga Tabung Haji", "Pengurusan dana", 3], ["felda", "FELDA", "Perladangan", 3],
  ["mag", "Malaysia Aviation Group", "Penerbangan", 2], ["prasarana", "Prasarana Malaysia", "Pengangkutan awam", 1], ["mrt", "MRT Corp", "Pengangkutan awam", 1],
  ["pos", "Pos Malaysia", "Logistik", 1], ["uda", "UDA Holdings", "Hartanah", 1], ["mara", "MARA Corp", "Pendidikan & usahawan", 1],
];
const GLC_NEGERI = [
  ["pkn", "Perbadanan Kemajuan Negeri {N}", "Hartanah & pembangunan", 35], ["kpn", "Kumpulan Pelaburan {N} Berhad", "Pelaburan", 20],
  ["air", "Syarikat Air {N}", "Bekalan air", 20], ["ppp", "Perbadanan Pembangunan Pertanian {N}", "Pertanian", 15], ["yayasan", "Yayasan {N}", "Pendidikan & kebajikan", 10],
];
const BHG_ASAS = { pusat: GLC_PUSAT.reduce((a, g) => a + g[3], 0), negeri: GLC_NEGERI.reduce((a, g) => a + g[3], 0) };

function glcData() {
  S.glc ??= { senarai: {}, jawatan: {}, tamat: {}, dana: 0, cuba: {}, cd: {}, nid: null, bilBaru: 0 };
  const G = S.glc;
  GLC_PUSAT.forEach(([id, nama, sektor, bhg]) => { G.senarai[id] ??= { id, nama, sektor, bhg, peringkat: "pusat", prestasi: 1, alp: rint(12, 19) }; });
  // GLC negeri ikut negeri kerusi pemain (Wilayah Persekutuan tiada GLC negeri)
  const nid = S.kerusi.nid;
  if (G.nid !== nid) {
    Object.keys(G.senarai).filter((k) => G.senarai[k].peringkat === "negeri").forEach((k) => { delete G.senarai[k]; delete G.jawatan[k]; delete G.tamat[k]; });
    if (typeof adaBajetNegeri === "function" && SAIZ_BAJET_NEGERI[nid]) GLC_NEGERI.forEach(([id, nama, sektor, bhg]) => {
      const k = "n_" + id; G.senarai[k] = { id: k, nama: nama.replace("{N}", S.kerusi.nnama), sektor, bhg, peringkat: "negeri", prestasi: 1, alp: rint(8, 16) };
    });
    G.nid = nid;
  }
  return G;
}
// Faktor keuntungan: prestasi setiap GLC × bahagiannya, termasuk GLC baru
function faktorGLC(peringkat) {
  if (!S?.kerusi) return 1;
  const s = Object.values(glcData().senarai).filter((g) => g.peringkat === peringkat);
  return s.length ? s.reduce((a, g) => a + g.bhg * g.prestasi, 0) / BHG_ASAS[peringkat] : 1;
}
function untungSatuGLC(g) {
  const jum = g.peringkat === "pusat" ? untungGLC() * 1000 : untungGLCNegeri(); // RM juta
  return Math.round((jum * g.bhg * g.prestasi) / (faktorGLC(g.peringkat) * BHG_ASAS[g.peringkat]));
}
const fmtUntung = (j) => (j >= 1000 ? `RM${(j / 1000).toFixed(1)}b` : `RM${Math.round(j)}j`);

// ---------- Kelayakan ----------
function jawatanEksekutif() { return !!(kabinet() || S.exco || S.mb); } // PM, TPM, Menteri, TM, MB, Exco
function pelantik(g) { return g.peringkat === "pusat" ? "Perdana Menteri" : gelaranKetua(); }
function sayaPelantik(g) { return g.peringkat === "pusat" ? kabinet() === "pm" : !!S.mb; }
function layakGLC(g) { if (!adaParti()) return false; return g.peringkat === "pusat" ? kerajaanPusatKita() : jenisKerusi() === "dun" && kerajaanNegeri(); }
function sebabTakLayakGLC(g, jaw) {
  if (!adaParti()) return "perlu menjadi ahli parti";
  if (!layakGLC(g)) return g.peringkat === "pusat" ? "parti anda bukan Kerajaan Persekutuan" : "parti anda bukan kerajaan negeri";
  if (JAWATAN_GLC[jaw].atas && jawatanEksekutif()) return "PM, MB, Menteri, Timbalan Menteri dan Exco hanya boleh menjadi ALP";
  if (JAWATAN_GLC[jaw].atas && Object.values(S.glc.jawatan).some((j) => JAWATAN_GLC[j].atas)) return "anda sudah memegang satu jawatan Pengerusi / Pengarah Urusan / CEO";
  if (jaw === "alp" && g.alp >= MAX_ALP) return `lembaga pengarah sudah penuh (${MAX_ALP} ALP)`;
  return null;
}
function peluangGLC(g, jaw) {
  const ada = (x) => (x ? 1 : 0), r = lvl("rangkaian");
  const kanan = ada(S.presiden) * 15 + ada(S.pjPusat || S.lantik?.pusat) * 10 + ada(S.pjNegeri || S.lantik?.negeri || ketuaNegeri()) * 8 + ada(S.pj) * 5;
  const rd = (lvl("rundingan") - 1) * 2;
  if (jaw === "alp") return clamp(20 + S.pengaruh * 0.4 + r * 4 + rd + ada(S.adun) * 10 + kanan, 5, 92);
  return clamp(-5 + S.pengaruh * 0.35 + r * 3 + rd + lvl("ekonomi") * 4 + lvl("pentadbiran") * 2 + ada(S.adun) * 5 + kanan - (g.peringkat === "pusat" ? g.bhg * 0.3 : 0), 3, 80);
}
// ---------- Lantikan ----------
function lantikGLC(g, jaw, sebab) {
  const G = S.glc;
  if (G.jawatan[g.id] === "alp" && jaw !== "alp") g.alp = Math.max(0, g.alp - 1);
  if (jaw === "alp") g.alp = Math.min(MAX_ALP, g.alp + 1);
  G.jawatan[g.id] = jaw; G.tamat[g.id] = S.minggu + PENGGAL_GLC;
  const J = JAWATAN_GLC[jaw]; G.dana += J.peruntukan;
  S.pengaruh = clamp(S.pengaruh + (J.atas ? 4 : J.w ? 3 : 2), 0, 100);
  log(`🏢 ${sebab}: anda dilantik ${J.nama} ${g.nama} (elaun ${RM(J.elaun)}/mgg, peruntukan khas ${RM(J.peruntukan)} setahun).`, "baik penting");
  modal("🏢 Lantikan GLC", `<p>${esc(sebab)}: anda dilantik sebagai <b>${esc(J.nama)} ${esc(g.nama)}</b> untuk tempoh 3 tahun.</p><ul class="kecil"><li>Elaun ${RM(J.elaun)} seminggu</li><li>Peruntukan khas ${RM(J.peruntukan)} setahun (tidak hangus, dibawa ke tahun depan)</li>${J.atas ? "<li>Anda boleh mengurus GLC ini untuk menaikkan keuntungan dan dividen kepada kerajaan</li>" : "<li>Anda boleh menjadi ALP di GLC lain juga</li>"}</ul>`);
}
function lobiGLC(id) {
  const G = glcData(), g = G.senarai[id], jaw = $(`#glc-j-${id}`)?.value || "alp";
  if (!g) return;
  const sebab = sebabTakLayakGLC(g, jaw); if (sebab) return toast(sebab);
  if (sayaPelantik(g)) { if (jaw !== "alp" && jaw !== "bebas") return toast("PM / MB hanya boleh menjadi ALP atau Pengarah Bebas Bukan Eksekutif."); lantikGLC(g, jaw, `Sebagai ${pelantik(g)}, anda melantik diri`); return simpan(), render(); }
  if ((G.cuba[id] ?? -99) + 13 > S.minggu) return toast(`Boleh melobi GLC ini semula dalam ${G.cuba[id] + 13 - S.minggu} minggu.`);
  const kos = JAWATAN_GLC[jaw].kos ?? (JAWATAN_GLC[jaw].atas ? 10000 : 3000);
  if (!bayar(kos, "sendiri")) return render();
  G.cuba[id] = S.minggu; xp("rangkaian", 8); xp("rundingan", 6);
  const pel = peluangGLC(g, jaw);
  if (Math.random() * 100 < pel) lantikGLC(g, jaw, `${pelantik(g)} bersetuju`);
  else { S.pengaruh = clamp(S.pengaruh - 0.5, 0, 100); log(`❌ ${pelantik(g)} tidak melantik anda sebagai ${JAWATAN_GLC[jaw].nama} ${g.nama} (peluang ${Math.round(pel)}%).`, "buruk"); toast("Lobi tidak berjaya. Cuba lagi selepas 13 minggu."); }
  simpan(); render();
}
function letakGLC(id) {
  const G = S.glc, g = G.senarai[id], j = G.jawatan[id]; if (!j) return;
  if (j === "alp") g.alp = Math.max(0, g.alp - 1);
  delete G.jawatan[id]; delete G.tamat[id];
  log(`🏢 Anda melepaskan jawatan ${JAWATAN_GLC[j].nama} ${g.nama}.`); simpan(); render();
}
// PM / MB melantik ahli parti lain: menambah pengaruh dalam parti (naungan politik)
function lantikAhliParti(peringkat) {
  const G = glcData();
  const s = Object.values(G.senarai).filter((g) => g.peringkat === peringkat && g.alp < MAX_ALP);
  if (!s.length) return toast("Semua lembaga pengarah sudah penuh.");
  if (sejukLagi("lantikAhli_" + peringkat, 4)) return render();
  const g = pick(s); g.alp++;
  S.pengaruh = clamp(S.pengaruh + 1.5 * gandaPengaruh(), 0, 100); S.integ = clamp(S.integ - 0.5, 0, 100);
  log(`🏢 Anda melantik seorang pemimpin parti sebagai ALP ${g.nama}. Sokongan dalam parti bertambah.`, "baik");
  simpan(); render();
}
// ---------- Pengurusan oleh Pengerusi / Pengarah Urusan / CEO ----------
const STRATEGI_GLC = [
  { id: "kos", nama: "Program kecekapan kos", kos: 0, prestasi: 0.04, teks: "Kos operasi dikurangkan.", pekerja: -0.5 },
  { id: "kembang", nama: "Pelaburan & pengembangan perniagaan", kos: 200000, prestasi: 0.07, teks: "Perniagaan baharu dibuka." },
  { id: "tadbir", nama: "Tadbir urus & ketelusan", kos: 50000, prestasi: 0.02, integ: 3, teks: "Audit dalaman dan ketelusan diperkukuh." },
  { id: "tarif", nama: "Naikkan harga / tarif", kos: 0, prestasi: 0.08, rakyat: -1.2, teks: "Harga dinaikkan: keuntungan naik tetapi rakyat merungut." },
  { id: "csr", nama: "Program CSR di kawasan anda", kos: 100000, prestasi: -0.01, rakyat: 1.2, teks: "Program tanggungjawab sosial dilaksanakan." },
  { id: "kroni", nama: "Beri kontrak kepada kroni parti", kos: 0, prestasi: -0.04, integ: -6, sprm: 1.5, pengaruh: 2, teks: "Kontrak diberi kepada syarikat rakan parti." },
  { id: "digital", nama: "Transformasi digital & automasi", kos: 250000, prestasi: 0.06, teks: "Sistem lama diganti platform digital.", bidang: "ekonomi" },
  { id: "eksport", nama: "Teroka pasaran eksport baharu", kos: 300000, prestasi: 0.08, risiko: 0.35, teks: "Pejabat jualan dibuka di luar negara." },
  { id: "usahasama", nama: "Usahasama dengan syarikat asing", kos: 150000, prestasi: 0.07, risiko: 0.25, rakyat: -0.3, teks: "Rakan strategik asing dibawa masuk; sebahagian pihak bimbang kedaulatan ekonomi." },
  { id: "rnd", nama: "Pelaburan R&D & inovasi", kos: 200000, prestasi: 0.03, lambat: 0.06, teks: "Pusat penyelidikan ditubuhkan; hasil dijangka tahun depan." },
  { id: "hijau", nama: "Agenda ESG & tenaga hijau", kos: 180000, prestasi: 0.03, integ: 2, rakyat: 0.4, teks: "Sasaran pelepasan karbon diumumkan; pelabur ESG tertarik." },
  { id: "latih", nama: "Program latihan & naik taraf pekerja", kos: 80000, prestasi: 0.03, rakyat: 0.3, teks: "Ribuan pekerja dihantar berkursus." },
  { id: "bonus", nama: "Bayar bonus khas pekerja", kos: 120000, prestasi: -0.02, rakyat: 0.8, pengaruh: 1, teks: "Pekerja gembira; kesatuan sekerja memuji pengurusan." },
  { id: "vss", nama: "Rasionalisasi pekerja (VSS)", kos: 100000, prestasi: 0.07, rakyat: -1.5, teks: "Skim pemisahan sukarela dilaksanakan; kesatuan sekerja membantah." },
  { id: "jualaset", nama: "Jual aset tidak strategik", kos: 0, prestasi: 0.02, dana: 300000, rakyat: -0.3, teks: "Aset dijual; hasil jualan masuk ke peruntukan GLC." },
  { id: "pinjam", nama: "Pinjaman bank untuk projek besar", kos: 0, prestasi: 0.05, risiko: 0.4, teks: "Pinjaman sindiket diperoleh untuk mengembangkan kapasiti." },
  { id: "tender", nama: "Tender terbuka semua kontrak", kos: 30000, prestasi: 0.03, integ: 4, pengaruh: -1, teks: "Semua perolehan melalui tender terbuka; kroni parti kecewa." },
  { id: "jenama", nama: "Penjenamaan semula & pemasaran", kos: 120000, prestasi: 0.04, teks: "Logo dan kempen pemasaran baharu dilancarkan.", bidang: "media" },
  { id: "subsidi", nama: "Turunkan harga / tarif untuk rakyat", kos: 0, prestasi: -0.06, rakyat: 1.8, pengaruh: 1, teks: "Harga diturunkan: rakyat gembira, keuntungan berkurang." },
  { id: "kawasan", nama: "Bawa projek GLC ke kawasan anda", kos: 250000, prestasi: 0.01, kawasan: 2.5, teks: "Cawangan / projek GLC dibuka di kawasan anda; peluang kerja untuk penduduk tempatan." },
  { id: "ambil", nama: "Ambil alih syarikat lain", kos: 400000, prestasi: 0.1, risiko: 0.45, integ: -1, teks: "Syarikat sasaran diambil alih untuk kembangkan pegangan pasaran." },
  { id: "kenaikanGaji", nama: "Naikkan gaji minimum pekerja GLC", kos: 0, prestasi: -0.03, rakyat: 1, teks: "Gaji minimum pekerja GLC dinaikkan." },
  { id: "dividenKhas", nama: "Bayar dividen khas kepada kerajaan", kos: 0, prestasi: -0.05, pengaruh: 3, teks: "Dividen khas dibayar; pemimpin kerajaan berpuas hati tetapi rizab syarikat berkurang." },
  { id: "auditForensik", nama: "Audit forensik pengurusan lama", kos: 60000, prestasi: 0.02, integ: 4, pengaruh: -1.5, teks: "Ketirisan lama didedahkan; ada pemimpin parti tersinggung." },
];
function urusGLC(id, sid) {
  const G = S.glc, g = G.senarai[id], s = STRATEGI_GLC.find((x) => x.id === sid);
  if (!g || !s || !JAWATAN_GLC[G.jawatan[id]]?.atas) return;
  if ((G.cd[id] ?? -99) + 1 > S.minggu) return toast("Keputusan pengurusan seterusnya minggu depan.");
  if (s.kos && !bayar(s.kos, "glc")) return render();
  G.cd[id] = S.minggu;
  const mahir = 1 + (lvl("ekonomi") - 1) * 0.06 + (lvl("pentadbiran") - 1) * 0.03;
  if (s.bidang) xp(s.bidang, 5);
  if (s.integ > 0) xp("integriti", 8);
  let ubah = s.prestasi > 0 ? s.prestasi * mahir * (0.6 + Math.random() * 0.8) : s.prestasi, gagal = false;
  if (s.risiko) xp("antarabangsa", 8);
  if (s.risiko && Math.random() < s.risiko * (1 - (lvl("ekonomi") - 1) * 0.05) * (1 - (lvl("antarabangsa") - 1) * 0.05)) { ubah = -Math.abs(s.prestasi) * 0.6; gagal = true; }
  if (s.lambat) g.rnd = (g.rnd || 0) + s.lambat * mahir;
  if (s.dana) { S.glc.dana += s.dana; catatAkaun?.("masuk", s.dana, `Jualan aset ${g.nama}`, "glc"); }
  if (s.kawasan) S.bonus = S.bonus.map((b) => clamp(b + s.kawasan * (0.6 + Math.random() * 0.8), -65, 65));
  g.prestasi = clamp(+(g.prestasi + ubah).toFixed(3), 0.4, 2);
  if (s.integ) S.integ = clamp(S.integ + s.integ, 0, 100);
  if (s.sprm) S.sprm += s.sprm;
  if (s.rakyat) kesanSemua(s.rakyat);
  if (s.pengaruh) S.pengaruh = clamp(S.pengaruh + s.pengaruh, 0, 100);
  xp("ekonomi", 8); xp("pentadbiran", 6);
  log(`🏢 ${g.nama}: ${s.nama}. ${gagal ? "⚠️ Namun langkah ini tidak menjadi seperti dirancang dan merugikan syarikat." : s.teks} Prestasi kini ×${g.prestasi.toFixed(2)} (keuntungan ~${fmtUntung(untungSatuGLC(g))} setahun).`, ubah >= 0 ? "baik" : "");
  simpan(); render();
}
// ---------- Semakan mingguan & tahunan ----------
function semakGLC(tahunBaru) {
  const G = glcData();
  Object.entries({ ...G.jawatan }).forEach(([id, j]) => {
    const g = G.senarai[id];
    if (!g) { delete G.jawatan[id]; return; }
    if (!layakGLC(g)) { if (j === "alp") g.alp--; delete G.jawatan[id]; log(`🏢 Lantikan anda sebagai ${JAWATAN_GLC[j].nama} ${g.nama} ditamatkan (kerajaan bertukar).`, "buruk"); return; }
    if (JAWATAN_GLC[j].atas && jawatanEksekutif()) {
      if (g.alp < MAX_ALP) { G.jawatan[id] = "alp"; g.alp++; log(`🏢 Kerana anda kini memegang jawatan eksekutif kerajaan, anda melepaskan jawatan ${JAWATAN_GLC[j].nama} ${g.nama} dan kekal sebagai ALP.`, "penting"); }
      else { delete G.jawatan[id]; log(`🏢 Anda melepaskan jawatan ${JAWATAN_GLC[j].nama} ${g.nama} kerana kini memegang jawatan eksekutif kerajaan.`, "penting"); }
      return;
    }
    if (S.minggu >= (G.tamat[id] ?? Infinity)) {
      const pel = clamp(45 + (g.prestasi - 1) * 120 + S.pengaruh * 0.3 + (S.integ - 50) * 0.3, 5, 95);
      if (Math.random() * 100 < pel) { G.tamat[id] = S.minggu + PENGGAL_GLC; log(`🏢 Kontrak anda sebagai ${JAWATAN_GLC[j].nama} ${g.nama} disambung 3 tahun lagi.`, "baik"); }
      else { if (j === "alp") g.alp--; delete G.jawatan[id]; delete G.tamat[id]; log(`🏢 Kontrak anda sebagai ${JAWATAN_GLC[j].nama} ${g.nama} tamat dan tidak disambung.`, "buruk"); }
    }
  });
  glcMingguan();
  if (tahunBaru) {
    // GLC yang tidak diurus pemain kembali perlahan ke prestasi biasa
    Object.values(G.senarai).forEach((g) => { if (g.rnd) { g.prestasi = clamp(+(g.prestasi + g.rnd).toFixed(3), 0.4, 2); log(`🔬 Hasil R&D ${g.nama} mula membuahkan keuntungan (prestasi +${Math.round(g.rnd * 100)}%).`, "baik"); g.rnd = 0; } });
    Object.values(G.senarai).forEach((g) => { if (!JAWATAN_GLC[G.jawatan[g.id]]?.atas) g.prestasi = clamp(+(g.prestasi + (1 - g.prestasi) * 0.2 + (Math.random() - 0.5) * 0.06).toFixed(3), 0.4, 2); });
    const p = Object.values(G.jawatan).reduce((a, j) => a + JAWATAN_GLC[j].peruntukan, 0);
    if (p) { G.dana += p; log(`🏢 Peruntukan khas GLC ${RM(p)} diterima (baki tahun lepas dibawa ke hadapan).`, "baik"); }
    Object.entries(G.jawatan).forEach(([id, j]) => {
      const g = G.senarai[id]; if (!JAWATAN_GLC[j].atas) return;
      if (g.prestasi >= 1.1) { S.pengaruh = clamp(S.pengaruh + 2, 0, 100); log(`📈 Laporan tahunan ${g.nama}: keuntungan meningkat (×${g.prestasi.toFixed(2)}). Kepimpinan anda dipuji.`, "baik"); }
      else if (g.prestasi < 0.9) { S.pengaruh = clamp(S.pengaruh - 2, 0, 100); log(`📉 Laporan tahunan ${g.nama}: keuntungan merosot (×${g.prestasi.toFixed(2)}).`, "buruk"); }
    });
  }
}
function elaunGLC() { return Object.values(S.glc?.jawatan || {}).reduce((a, j) => a + JAWATAN_GLC[j].elaun, 0); }
function elaunGLCPecahan() { const G = S.glc; return Object.entries(G?.jawatan || {}).map(([id, j]) => [`${JAWATAN_GLC[j].nama} ${G.senarai[id]?.nama || id}`, JAWATAN_GLC[j].elaun]); }
function jawatanGLCSenarai() { const G = S.glc; return Object.entries(G?.jawatan || {}).map(([id, j]) => `${j === "alp" ? "ALP" : JAWATAN_GLC[j].nama} ${G.senarai[id]?.nama || id}`); }

// ---------- Paparan ----------
function kadGLC(prPilih) {
  const okPr = (pr) => !prPilih || pr === prPilih;
  const G = glcData();
  const pegang = Object.entries(G.jawatan).filter(([id]) => okPr(G.senarai[id]?.peringkat));
  let h = `<section class="kad"><h3>🏢 GLC (Syarikat Berkaitan Kerajaan)</h3><p class="kecil">Pengerusi, Pengarah Urusan dan CEO dilantik <b>PM</b> (GLC Persekutuan) atau <b>${esc(gelaranKetua())}</b> (GLC negeri) daripada ahli parti kerajaan, tidak kira jawatan parti, termasuk Ahli Parlimen dan ADUN. PM, MB, Menteri, Timbalan Menteri dan Exco hanya boleh menjadi <b>ALP</b>. Maksimum ${MAX_ALP} ALP setiap GLC; anda boleh menjadi ALP di banyak GLC. Tempoh lantikan <b>3 tahun</b> (boleh disambung jika prestasi baik). Seorang hanya boleh memegang <b>satu</b> jawatan Pengerusi / Pengarah Urusan / CEO pada satu masa (tidak boleh menjadi Pengerusi lebih daripada satu GLC).</p>
    <div class="baris-s"><span>Elaun Pengerusi / Pengarah Urusan / CEO</span><b>${RM(JAWATAN_GLC.pengerusi.elaun)}/mgg + ${RM(JAWATAN_GLC.pengerusi.peruntukan)}/thn</b></div><div class="baris-s"><span>Elaun ALP (setiap lembaga)</span><b>${RM(JAWATAN_GLC.alp.elaun)}/mgg + ${RM(JAWATAN_GLC.alp.peruntukan)}/thn</b></div>
    <div class="baris-s"><span>Peruntukan khas GLC anda (tidak hangus)</span><b>${RM(G.dana)}</b></div>`;
  if (pegang.length) {
    h += `<h3>Jawatan anda (${pegang.length}) · elaun ${RM(elaunGLC())}/mgg</h3>`;
    pegang.forEach(([id, j]) => {
      const g = G.senarai[id], J = JAWATAN_GLC[j];
      h += `<div class="info-kerusi"><b>${esc(J.nama)} ${esc(g.nama)}</b><p class="kecil">${esc(g.sektor)} · keuntungan ~${fmtUntung(untungSatuGLC(g))}/thn · prestasi ×${g.prestasi.toFixed(2)} · tamat ${tarikh(G.tamat[id]).teks}</p>`;
      if (J.atas) {
        const lagi = (G.cd[id] ?? -99) + 1 - S.minggu;
        h += lagi > 0 ? `<p class="kecil">Keputusan pengurusan seterusnya dalam ${lagi} minggu.</p>` : `<div class="dana-grid">${STRATEGI_GLC.map((s) => `<button class="${["kroni", "vss", "tarif"].includes(s.id) ? "kedua" : ""}" onclick="urusGLC('${id}','${s.id}')"><b>${esc(s.nama)}</b><br><span class="kecil">${s.kos ? RM(s.kos) + " peruntukan GLC · " : ""}prestasi ${s.prestasi > 0 ? "+" : ""}${Math.round(s.prestasi * 100)}%${s.rakyat ? ` · rakyat ${s.rakyat > 0 ? "+" : ""}${s.rakyat}` : ""}${s.integ ? ` · integriti ${s.integ > 0 ? "+" : ""}${s.integ}` : ""}${s.pengaruh ? ` · pengaruh ${s.pengaruh > 0 ? "+" : ""}${s.pengaruh}` : ""}${s.risiko ? ` · risiko gagal ${Math.round(s.risiko * 100)}%` : ""}${s.lambat ? ` · +${Math.round(s.lambat * 100)}% tahun depan` : ""}${s.dana ? ` · +${RM(s.dana)} peruntukan GLC` : ""}${s.kawasan ? " · sokongan kawasan +" : ""}</span></button>`).join("")}</div>`;
      }
      h += `<button class="kedua" onclick="letakGLC('${id}')">Lepaskan jawatan</button></div>`;
    });
  }
  // Tindakan PM / MB
  ["pusat", "negeri"].filter(okPr).forEach((pr) => {
    const contoh = Object.values(G.senarai).find((g) => g.peringkat === pr);
    if (!contoh || !sayaPelantik(contoh)) return;
    h += `<div class="info-kerusi"><b>👑 Sebagai ${esc(pelantik(contoh))}: urus lantikan GLC ${pr === "pusat" ? "Persekutuan" : "negeri"}</b><div class="baris">
      <button onclick="lantikAhliParti('${pr}')">🤝 Lantik pemimpin parti sebagai ALP (pengaruh +, setiap 4 mgg)</button>
      </div><p class="kecil">🏗️ Tubuh GLC (${RM(KOS_TUBUH.glc[pr])}) atau Yayasan (${RM(KOS_TUBUH.yayasan[pr])}) daripada ${pr === "pusat" ? "peruntukan khas PM" : "kewangan Kerajaan Negeri (rizab negeri, bukan dana portfolio)"}. Maksimum 3 penubuhan seminggu. Pilih bidang sendiri.${pr === "negeri" ? " Anda auto dilantik Pengarah Bebas Bukan Eksekutif bagi GLC negeri yang anda tubuhkan." : ""}</p>${borangTubuh(pr)}<button onclick="tubuhGLC('${pr}')">🏗️ Tubuh sekarang</button></div>`;
  });
  // Senarai GLC
  ["pusat", "negeri"].filter(okPr).forEach((pr) => {
    const s = Object.values(G.senarai).filter((g) => g.peringkat === pr);
    if (!s.length) return;
    const tot = s.reduce((a, g) => a + untungSatuGLC(g), 0);
    h += `<details ${prPilih ? "open" : ""}><summary><b>${pr === "pusat" ? "GLC Persekutuan" : "GLC Negeri " + esc(S.kerusi.nnama)}</b> (${s.length}) · jumlah keuntungan ~${fmtUntung(tot)}/thn</summary>`;
    s.forEach((g) => {
      const mine = G.jawatan[g.id];
      const opsyen = Object.entries(JAWATAN_GLC).filter(([j]) => !sebabTakLayakGLC(g, j) && j !== mine && !(mine && JAWATAN_GLC[mine].atas));
      h += `<div class="baris-s" style="flex-wrap:wrap"><span>${esc(g.nama)}${g.baru ? " 🆕" : ""}<br><span class="kecil">${esc(g.sektor)} · ~${fmtUntung(untungSatuGLC(g))}/thn · ×${g.prestasi.toFixed(2)} · ALP ${g.alp}/${MAX_ALP}${mine ? ` · <b>anda: ${JAWATAN_GLC[mine].nama}</b>` : ""}</span></span>`;
      if (opsyen.length) h += `<span><select id="glc-j-${g.id}">${opsyen.map(([j, J]) => `<option value="${j}">${J.nama} (~${Math.round(peluangGLC(g, j))}%)</option>`).join("")}</select><button class="kecil" onclick="lobiGLC('${g.id}')">${sayaPelantik(g) ? "Lantik diri" : "Lobi"}</button></span>`;
      else if (!mine) h += `<span class="kecil">${esc(sebabTakLayakGLC(g, "alp") || "")}</span>`;
      h += `</div>`;
    });
    h += `<p class="kecil">Lobi: ALP ${RM(3000)}, jawatan kanan (Timbalan Pengerusi, CFO, COO, Audit, Pengarah Bebas, Setiausaha, Penasihat) ${RM(2500)}–${RM(8000)}, Pengerusi / Pengarah Urusan / CEO ${RM(10000)}; maksimum ${MAX_KANAN_GLC} jawatan kanan; setiap GLC sekali dalam 13 minggu. Peluang naik dengan pengaruh, Rangkaian, Ekonomi, Pentadbiran dan jawatan parti.</p></details>`;
  });
  return kadGLCTambahan(prPilih) + h + `</section>`;
}

// ============================================================
// GLC (tambahan): strategi baharu, keputusan lembaga setiap minggu, tubuh GLC / Yayasan ikut bidang,
// dan cadangan ahli parti kepada PM / MB.
// ============================================================
STRATEGI_GLC.push(
  { id: "ai", nama: "Guna AI & analitik data", kos: 220000, prestasi: 0.06, teks: "Analitik AI digunakan untuk ramalan permintaan dan kos.", bidang: "data" },
  { id: "francais", nama: "Buka francais & rangkaian cawangan", kos: 180000, prestasi: 0.06, rakyat: 0.3, teks: "Rangkaian cawangan baharu dibuka di seluruh negara." },
  { id: "bumiputera", nama: "Program vendor Bumiputera & PKS", kos: 90000, prestasi: 0.01, rakyat: 0.6, pengaruh: 1, teks: "Lebih banyak kontrak kepada PKS tempatan." },
  { id: "ipo", nama: "Senaraikan anak syarikat di Bursa (IPO)", kos: 150000, prestasi: 0.05, dana: 500000, risiko: 0.3, teks: "Anak syarikat disenaraikan; dana segar diperoleh." },
  { id: "keselamatan", nama: "Tingkatkan keselamatan siber", kos: 100000, prestasi: 0.02, integ: 1, teks: "Sistem keselamatan siber diperkukuh." },
  { id: "pindahPejabat", nama: "Pindah ibu pejabat ke negeri anda", kos: 300000, prestasi: -0.01, kawasan: 1.5, pengaruh: 1, teks: "Ibu pejabat dipindahkan; ekonomi tempatan rancak." },
  { id: "lindungNilai", nama: "Lindung nilai mata wang & komoditi", kos: 60000, prestasi: 0.02, teks: "Risiko turun naik harga dikurangkan." },
  { id: "rumahPekerja", nama: "Bina rumah mampu milik pekerja", kos: 250000, prestasi: -0.01, rakyat: 1, teks: "Projek rumah pekerja dilancarkan." },
  { id: "potongKontrak", nama: "Semak semula kontrak mahal", kos: 20000, prestasi: 0.05, pengaruh: -1, integ: 2, teks: "Kontrak berat sebelah dirunding semula; ada kroni parti marah." },
  { id: "tajaan", nama: "Tajaan sukan & acara besar", kos: 140000, prestasi: 0.01, rakyat: 0.6, teks: "Nama syarikat terpampang di acara sukan nasional.", bidang: "media" },
);

// ---------- Keputusan lembaga pengarah setiap minggu ----------
const KEPUTUSAN_LEMBAGA = [
  { t: "Cadangan dividen tahun ini", p: [{ t: "Dividen tinggi kepada kerajaan", prestasi: -0.02, pengaruh: 1 }, { t: "Simpan untuk pelaburan semula", prestasi: 0.02 }] },
  { t: "Pelantikan CFO baharu", p: [{ t: "Pilih profesional berpengalaman", prestasi: 0.02, integ: 1 }, { t: "Pilih calon cadangan parti", prestasi: -0.01, pengaruh: 1, integ: -1 }] },
  { t: "Tuntutan kenaikan gaji kesatuan sekerja", p: [{ t: "Setuju sebahagian", prestasi: -0.01, rakyat: 0.4 }, { t: "Tolak tuntutan", prestasi: 0.01, rakyat: -0.4 }, { t: "Runding semula bulan depan", prestasi: 0 }] },
  { t: "Tawaran usahasama syarikat asing", p: [{ t: "Terima", prestasi: 0.03, risiko: 0.3 }, { t: "Tolak, kekal tempatan", prestasi: 0, rakyat: 0.2 }] },
  { t: "Laporan audit menemui ketirisan", p: [{ t: "Serah kepada SPRM", integ: 2, pengaruh: -1, prestasi: 0.01 }, { t: "Siasat dalaman sahaja", integ: -1 }, { t: "Senyapkan", integ: -3, sprm: 1 }] },
  { t: "Projek mega memerlukan pinjaman besar", p: [{ t: "Luluskan", prestasi: 0.04, risiko: 0.35 }, { t: "Tangguh", prestasi: 0 }] },
  { t: "Permintaan menaja program kerajaan", p: [{ t: "Taja", prestasi: -0.01, pengaruh: 1, rakyat: 0.3 }, { t: "Tolak secara sopan", prestasi: 0.01 }] },
  { t: "Cadangan menutup cawangan rugi", p: [{ t: "Tutup", prestasi: 0.02, rakyat: -0.4 }, { t: "Kekalkan untuk pekerja", prestasi: -0.01, rakyat: 0.3 }] },
  { t: "Kontrak bekalan bernilai tinggi", p: [{ t: "Tender terbuka", prestasi: 0.01, integ: 1 }, { t: "Rundingan terus dengan syarikat rakan", prestasi: -0.01, pengaruh: 1, integ: -2, sprm: 0.5 }] },
  { t: "Strategi ESG & pelepasan karbon", p: [{ t: "Sasaran agresif", prestasi: -0.01, integ: 1, rakyat: 0.2 }, { t: "Sasaran sederhana", prestasi: 0.005 }] },
  { t: "Pembelian semula saham", p: [{ t: "Luluskan", prestasi: 0.02 }, { t: "Tolak", prestasi: 0 }] },
  { t: "Program biasiswa anak pekerja & rakyat", p: [{ t: "Luluskan", prestasi: -0.01, rakyat: 0.5 }, { t: "Kecilkan skala", prestasi: 0, rakyat: 0.1 }] },
];
function agendaLembagaBaru() {
  const G = glcData(), ids = Object.keys(G.jawatan).filter((id) => G.senarai[id] && !G.senarai[id].yayasan);
  if (G.agenda && !G.agenda.siap) log(`🏢 Lembaga ${G.senarai[G.agenda.id]?.nama || "GLC"} membuat keputusan tanpa input anda.`);
  G.agenda = ids.length ? { id: pick(ids), a: rint(0, KEPUTUSAN_LEMBAGA.length - 1), siap: false } : null;
}
function putusLembaga(n) {
  const G = glcData(), A = G.agenda; if (!A || A.siap) return;
  const g = G.senarai[A.id], j = G.jawatan[A.id]; if (!g || !j) return;
  const p = KEPUTUSAN_LEMBAGA[A.a].p[n], w = JAWATAN_GLC[j].w ?? (JAWATAN_GLC[j].atas ? 1 : 0.5);
  let ubah = (p.prestasi || 0) * w * (1 + (lvl("ekonomi") - 1) * 0.05);
  if (p.risiko && Math.random() < p.risiko) ubah = -Math.abs(p.prestasi || 0.02) * w;
  g.prestasi = clamp(+(g.prestasi + ubah).toFixed(3), 0.4, 2);
  if (p.integ) S.integ = clamp(S.integ + p.integ, 0, 100);
  if (p.sprm) S.sprm += p.sprm;
  if (p.pengaruh) tambahPengaruh(p.pengaruh * w);
  if (p.rakyat) kesanSemua(p.rakyat * w);
  xp("ekonomi", 4); xp("pentadbiran", 3);
  A.siap = true; A.keputusan = p.t; if (typeof rekodMesy === "function") rekodMesy(`Lembaga ${g.nama}`, KEPUTUSAN_LEMBAGA[A.a].t, p.t);
  log(`🏢 Lembaga ${g.nama}: "${KEPUTUSAN_LEMBAGA[A.a].t}" → ${p.t} (prestasi ×${g.prestasi.toFixed(2)}).`, ubah >= 0 ? "baik" : "");
  simpan(); render();
}

// ---------- Tubuh GLC / Yayasan ikut bidang ----------
const BIDANG_GLC = ["Teknologi & AI", "Ekonomi digital", "Semikonduktor", "Tenaga boleh baharu", "Teknologi hijau", "Halal & makanan", "Pertanian moden", "Pelancongan", "Logistik & pelabuhan",
  "Perumahan mampu milik", "Kesihatan & farmaseutikal", "Pendidikan & latihan", "Perbankan Islam", "Aeroangkasa", "Kreatif & media", "Air & alam sekitar", "Sukan & rekreasi", "Pengangkutan awam"];
const KOS_TUBUH = { glc: { pusat: 2000000, negeri: 1000000 }, yayasan: { pusat: 800000, negeri: 400000 } };
const TUJUAN_YAYASAN = ["Biasiswa & pendidikan", "Kebajikan warga emas & OKU", "Bantuan bencana", "Usahawan muda", "Kesihatan rakyat", "Pembangunan belia & sukan", "Kebudayaan & warisan", "Perumahan asnaf"];
function borangTubuh(pr) {
  const jenis = `<select id="tb-jenis-${pr}" onchange="render()">${["glc", "yayasan"].map((x) => `<option value="${x}" ${($("#tb-jenis-" + pr)?.value || "glc") === x ? "selected" : ""}>${x === "glc" ? "GLC (syarikat)" : "Yayasan"}</option>`).join("")}</select>`;
  const yay = ($("#tb-jenis-" + pr)?.value || "glc") === "yayasan";
  return `<div class="baris">Jenis: ${jenis} Bidang: <select id="tb-bidang-${pr}">${(yay ? TUJUAN_YAYASAN : BIDANG_GLC).map((b) => `<option>${b}</option>`).join("")}</select></div>
    <div class="baris">Nama (pilihan): <input id="tb-nama-${pr}" placeholder="auto" style="width:180px"></div>`;
}
function namaAutoGLC(jenis, bidang, pr) {
  const tempat = pr === "pusat" ? "Nasional" : S.kerusi.nnama;
  return jenis === "yayasan" ? `Yayasan ${bidang.split(" ")[0]} ${tempat}` : `${bidang.split(" & ")[0]} ${tempat} Berhad`;
}
function tubuhEntiti(pr, jenis, bidang, nama, olehKerajaan) {
  const G = glcData();
  G.bilBaru++;
  const id = "baru" + G.bilBaru, yay = jenis === "yayasan";
  G.senarai[id] = { id, nama, sektor: yay ? "Yayasan · " + bidang : bidang, bhg: yay ? 0 : pr === "pusat" ? 1 : 4, peringkat: pr, prestasi: 0.8, alp: rint(3, 7), baru: true, yayasan: yay };
  log(`${yay ? "🤲" : "🏢"} ${yay ? "Yayasan" : "GLC"} baharu ditubuhkan${olehKerajaan ? " oleh kerajaan" : ""}: ${nama} (${bidang}).`, "baik penting");
  return G.senarai[id];
}
function tubuhGLC(pr) {
  const G = glcData(), jenis = $("#tb-jenis-" + pr)?.value || "glc", bidang = $("#tb-bidang-" + pr)?.value || BIDANG_GLC[0];
  const nama = ($("#tb-nama-" + pr)?.value || "").trim().slice(0, 60) || namaAutoGLC(jenis, bidang, pr);
  if (G.bilBaru >= 20) return toast("Terlalu banyak GLC / Yayasan baharu.");
  if (G.tubuhW === S.minggu && (G.tubuhN || 0) >= 3) return toast("Had penubuhan: maksimum 3 GLC / Yayasan seminggu.");
  const kos = KOS_TUBUH[jenis][pr];
  if (!bayar(kos, pr === "pusat" ? "khas" : "kerajaanNegeri")) return render();
  if (G.tubuhW !== S.minggu) { G.tubuhW = S.minggu; G.tubuhN = 0; } G.tubuhN++;
  const gb = tubuhEntiti(pr, jenis, bidang, nama);
  if (pr === "negeri" && S.mb && !G.jawatan[gb.id]) { G.jawatan[gb.id] = "bebas"; G.tamat[gb.id] = S.minggu + PENGGAL_GLC; G.dana += JAWATAN_GLC.bebas.peruntukan; log(`🏢 Sebagai pengasas, anda dilantik Pengarah Bebas Bukan Eksekutif ${gb.nama} (elaun ${RM(JAWATAN_GLC.bebas.elaun)}/mgg).`, "baik"); }
  tambahPengaruh(2); xp("ekonomi", 15); if (jenis === "yayasan") xp("kebajikan", 15);
  simpan(); render();
}
// Ahli parti (bukan PM/MB) mencadangkan GLC / Yayasan kepada PM atau MB
function cadangGLC(pr) {
  const G = glcData();
  if ((G.cdCadang ?? -99) + 13 > S.minggu) return toast(`Cadangan seterusnya dalam ${G.cdCadang + 13 - S.minggu} minggu.`);
  if (!bayar(5000, "sendiri")) return render();
  G.cdCadang = S.minggu;
  const jenis = $("#tb-jenis-" + pr)?.value || "glc", bidang = $("#tb-bidang-" + pr)?.value || BIDANG_GLC[0];
  const nama = ($("#tb-nama-" + pr)?.value || "").trim().slice(0, 60) || namaAutoGLC(jenis, bidang, pr);
  const pel = clamp(10 + S.pengaruh * 0.4 + lvl("ekonomi") * 3 + lvl("rangkaian") * 3 + (S.adun ? 10 : 0) + (S.presiden ? 25 : 0) - (jenis === "glc" ? 5 : 0), 5, 85);
  xp("ekonomi", 6); xp("rundingan", 6);
  const kepada = pr === "pusat" ? "Perdana Menteri" : gelaranKetua();
  if (Math.random() * 100 < pel) {
    const g = tubuhEntiti(pr, jenis, bidang, nama, true); tambahPengaruh(2.5);
    let nota = "";
    if (g.alp < MAX_ALP && !sebabTakLayakGLC(g, "alp") && Math.random() < 0.6) { g.alp++; glcData().jawatan[g.id] = "alp"; glcData().tamat[g.id] = S.minggu + PENGGAL_GLC; nota = ` Anda dilantik sebagai ALP ${g.nama}.`; }
    modal("✅ Cadangan diterima", `<p>${esc(kepada)} bersetuju dengan cadangan anda dan menubuhkan <b>${esc(nama)}</b> (${esc(bidang)}).${nota}</p>`);
  } else { log(`❌ ${kepada} menolak cadangan penubuhan ${nama} (peluang ${Math.round(pel)}%).`, "buruk"); toast("Cadangan ditolak."); }
  simpan(); render();
}
// Ahli parti NPC mencadangkan kepada pemain (jika pemain PM / MB)
function cadanganNPC() {
  const G = glcData(); if (G.cadangNPC) return;
  const pr = kabinet() === "pm" ? "pusat" : S.mb ? "negeri" : null; if (!pr || Math.random() > 0.12) return;
  const jenis = Math.random() < 0.4 ? "yayasan" : "glc", bidang = pick(jenis === "yayasan" ? TUJUAN_YAYASAN : BIDANG_GLC);
  G.cadangNPC = { pr, jenis, bidang, nama: namaAutoGLC(jenis, bidang, pr), oleh: `${pick(NAMA_DEPAN_PEG)} ${pick(NAMA_BLKG_PEG)}` };
  log(`📨 ${G.cadangNPC.oleh} (ahli parti) mencadangkan penubuhan ${G.cadangNPC.nama}. Lihat tab Kerajaan → GLC.`, "penting");
}
function jawabCadanganNPC(terima) {
  const G = glcData(), C = G.cadangNPC; if (!C) return;
  if (terima) {
    if (!bayar(KOS_TUBUH[C.jenis][C.pr], C.pr === "pusat" ? "khas" : "kerajaanNegeri")) return render();
    tubuhEntiti(C.pr, C.jenis, C.bidang, C.nama); tambahPengaruh(2.5);
  } else { tambahPengaruh(-0.5); log(`Anda menolak cadangan ${C.oleh} untuk menubuhkan ${C.nama}.`); }
  G.cadangNPC = null; simpan(); render();
}
// Kesan mingguan Yayasan + keputusan lembaga + cadangan
function glcMingguan() {
  const G = glcData();
  Object.values(G.senarai).forEach((g) => { if (g.yayasan) { kesanSemua(0.015 * g.prestasi * (g.peringkat === "negeri" ? 1.5 : 1)); if (sayaPelantik(g)) tambahPengaruh(0.03); } });
  agendaLembagaBaru();
  cadanganNPC();
}
function kadGLCTambahan(prPilih) {
  const G = glcData(); let h = "";
  const A = G.agenda;
  if (A && G.senarai[A.id] && (!prPilih || G.senarai[A.id].peringkat === prPilih)) {
    const g = G.senarai[A.id], K = KEPUTUSAN_LEMBAGA[A.a];
    h += `<section class="kad"><h3>🗳️ Keputusan Lembaga Minggu Ini: ${esc(g.nama)}</h3><p><b>${esc(K.t)}</b> <span class="kecil">(${JAWATAN_GLC[G.jawatan[A.id]]?.atas ? "anda pengurusan atasan: kesan penuh" : "anda ALP: kesan separuh"})</span></p>
      ${A.siap ? `<p class="hijau">✅ ${esc(A.keputusan)}</p>` : K.p.map((p, n) => `<button class="pilihan" onclick="putusLembaga(${n})">${esc(p.t)}<br><span class="kecil">${[p.prestasi ? `prestasi ${p.prestasi > 0 ? "+" : ""}${Math.round(p.prestasi * 100)}%` : "", p.rakyat ? `rakyat ${p.rakyat > 0 ? "+" : ""}${p.rakyat}` : "", p.pengaruh ? `pengaruh +${p.pengaruh}` : "", p.integ ? `integriti ${p.integ > 0 ? "+" : ""}${p.integ}` : "", p.risiko ? `risiko ${Math.round(p.risiko * 100)}%` : ""].filter(Boolean).join(" · ") || "tiada kesan besar"}</span></button>`).join("")}</section>`;
  }
  if (G.cadangNPC && (!prPilih || G.cadangNPC.pr === prPilih)) { const C = G.cadangNPC;
    h += `<section class="kad"><h3>📨 Cadangan Ahli Parti</h3><p>${esc(C.oleh)} mencadangkan penubuhan <b>${esc(C.nama)}</b> (${esc(C.bidang)}). Kos ${RM(KOS_TUBUH[C.jenis][C.pr])} daripada ${C.pr === "pusat" ? "peruntukan khas PM" : "kewangan Kerajaan Negeri"}.</p>
      <div class="baris"><button onclick="jawabCadanganNPC(true)">Luluskan</button><button class="kedua" onclick="jawabCadanganNPC(false)">Tolak</button></div></section>`; }
  // Cadangan pemain kepada PM / MB
  ["pusat", "negeri"].filter((pr) => !prPilih || pr === prPilih).forEach((pr) => {
    const contoh = Object.values(G.senarai).find((g) => g.peringkat === pr);
    if (!contoh || sayaPelantik(contoh) || !layakGLC(contoh)) return;
    const lagi = (G.cdCadang ?? -99) + 13 - S.minggu;
    h += `<section class="kad"><h3>💡 Cadangkan GLC / Yayasan baharu kepada ${esc(pelantik(contoh))}</h3><p class="kecil">Sebagai ahli parti kerajaan, anda boleh mencadangkan penubuhan GLC atau Yayasan dalam bidang pilihan anda (RM5,000 kos kertas cadangan, sekali dalam 13 minggu). Jika diterima, pengaruh naik dan anda mungkin dilantik ALP.</p>
      ${borangTubuh(pr)}<button ${lagi > 0 ? "disabled" : ""} onclick="cadangGLC('${pr}')">📄 Hantar cadangan${lagi > 0 ? ` (${lagi} mgg lagi)` : ""}</button></section>`;
  });
  return h;
}
