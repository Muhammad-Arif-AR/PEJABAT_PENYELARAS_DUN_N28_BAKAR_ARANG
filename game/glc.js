// ============================================================
// GLC: Syarikat Berkaitan Kerajaan (Persekutuan & Negeri)
// - Pengerusi, Pengarah Urusan dan CEO setiap GLC dilantik PM (GLC Persekutuan) atau MB (GLC negeri).
//   Boleh dilantik daripada mana-mana ahli parti kerajaan, termasuk Ahli Parlimen dan ADUN.
// - PM, MB, Menteri, Timbalan Menteri dan Exco hanya boleh memegang jawatan ALP (Ahli Lembaga Pengarah).
// - ALP: maksimum 20 orang setiap GLC; seorang boleh menjadi ALP di seberapa banyak GLC.
// - Elaun (dibayar penuh setiap minggu): Pengerusi / Pengarah Urusan / CEO RM250,000; ALP RM87,500 setiap lembaga.
// - Peruntukan khas (setahun, tidak hangus): Pengerusi / Pengarah Urusan / CEO RM1,750,000; ALP RM350,000 setiap lembaga.
// - Pengerusi / Pengarah Urusan / CEO mengurus GLC untuk menaikkan keuntungan yang dibayar sebagai dividen kepada kerajaan.
// ============================================================
const JAWATAN_GLC = {
  pengerusi: { nama: "Pengerusi", elaun: 250000, peruntukan: 1750000, atas: true },
  pengarah: { nama: "Pengarah Urusan", elaun: 250000, peruntukan: 1750000, atas: true },
  ceo: { nama: "CEO", elaun: 250000, peruntukan: 1750000, atas: true },
  alp: { nama: "Ahli Lembaga Pengarah", elaun: 87500, peruntukan: 350000, atas: false },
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
  S.pengaruh = clamp(S.pengaruh + (J.atas ? 4 : 2), 0, 100);
  log(`🏢 ${sebab}: anda dilantik ${J.nama} ${g.nama} (elaun ${RM(J.elaun)}/mgg, peruntukan khas ${RM(J.peruntukan)} setahun).`, "baik penting");
  modal("🏢 Lantikan GLC", `<p>${esc(sebab)}: anda dilantik sebagai <b>${esc(J.nama)} ${esc(g.nama)}</b> untuk tempoh 3 tahun.</p><ul class="kecil"><li>Elaun ${RM(J.elaun)} seminggu</li><li>Peruntukan khas ${RM(J.peruntukan)} setahun (tidak hangus, dibawa ke tahun depan)</li>${J.atas ? "<li>Anda boleh mengurus GLC ini untuk menaikkan keuntungan dan dividen kepada kerajaan</li>" : "<li>Anda boleh menjadi ALP di GLC lain juga</li>"}</ul>`);
}
function lobiGLC(id) {
  const G = glcData(), g = G.senarai[id], jaw = $(`#glc-j-${id}`)?.value || "alp";
  if (!g) return;
  const sebab = sebabTakLayakGLC(g, jaw); if (sebab) return toast(sebab);
  if (sayaPelantik(g)) { if (jaw !== "alp") return toast("PM / MB hanya boleh menjadi ALP."); lantikGLC(g, "alp", `Sebagai ${pelantik(g)}, anda melantik diri`); return simpan(), render(); }
  if ((G.cuba[id] ?? -99) + 13 > S.minggu) return toast(`Boleh melobi GLC ini semula dalam ${G.cuba[id] + 13 - S.minggu} minggu.`);
  const kos = JAWATAN_GLC[jaw].atas ? 10000 : 3000;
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
// PM / MB menubuhkan GLC baharu
function tubuhGLC(peringkat) {
  const G = glcData(), kos = peringkat === "pusat" ? 2000000 : 1000000;
  const src = peringkat === "pusat" ? "khas" : "negeri";
  if (G.bilBaru >= 6) return toast("Terlalu banyak GLC baharu.");
  if (!bayar(kos, src)) return render();
  G.bilBaru++;
  const sektor = pick(["Teknologi hijau", "Ekonomi digital", "Halal & makanan", "Pelancongan", "Logistik", "Tenaga boleh baharu", "Perumahan mampu milik"]);
  const nama = peringkat === "pusat" ? `${sektor} Nasional Berhad` : `${sektor} ${S.kerusi.nnama} Berhad`;
  const id = "baru" + G.bilBaru;
  G.senarai[id] = { id, nama, sektor, bhg: peringkat === "pusat" ? 1 : 4, peringkat, prestasi: 0.8, alp: rint(3, 7), baru: true };
  S.pengaruh = clamp(S.pengaruh + 2, 0, 100); xp("ekonomi", 15);
  log(`🏢 GLC baharu ditubuhkan: ${nama} (modal ${RM(kos)}). Keuntungannya akan menambah dividen kepada kerajaan.`, "baik penting");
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
  if ((G.cd[id] ?? -99) + 4 > S.minggu) return toast(`Keputusan pengurusan seterusnya dalam ${G.cd[id] + 4 - S.minggu} minggu.`);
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
  if (s.kawasan) S.bonus = S.bonus.map((b) => clamp(b + s.kawasan * (0.6 + Math.random() * 0.8), -35, 35));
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
function kadGLC() {
  const G = glcData();
  const pegang = Object.entries(G.jawatan);
  let h = `<section class="kad"><h3>🏢 GLC (Syarikat Berkaitan Kerajaan)</h3><p class="kecil">Pengerusi, Pengarah Urusan dan CEO dilantik <b>PM</b> (GLC Persekutuan) atau <b>${esc(gelaranKetua())}</b> (GLC negeri) daripada ahli parti kerajaan, tidak kira jawatan parti, termasuk Ahli Parlimen dan ADUN. PM, MB, Menteri, Timbalan Menteri dan Exco hanya boleh menjadi <b>ALP</b>. Maksimum ${MAX_ALP} ALP setiap GLC; anda boleh menjadi ALP di banyak GLC. Tempoh lantikan <b>3 tahun</b> (boleh disambung jika prestasi baik). Seorang hanya boleh memegang <b>satu</b> jawatan Pengerusi / Pengarah Urusan / CEO pada satu masa (tidak boleh menjadi Pengerusi lebih daripada satu GLC).</p>
    <div class="baris-s"><span>Elaun Pengerusi / Pengarah Urusan / CEO</span><b>${RM(JAWATAN_GLC.pengerusi.elaun)}/mgg + ${RM(JAWATAN_GLC.pengerusi.peruntukan)}/thn</b></div><div class="baris-s"><span>Elaun ALP (setiap lembaga)</span><b>${RM(JAWATAN_GLC.alp.elaun)}/mgg + ${RM(JAWATAN_GLC.alp.peruntukan)}/thn</b></div>
    <div class="baris-s"><span>Peruntukan khas GLC anda (tidak hangus)</span><b>${RM(G.dana)}</b></div>`;
  if (pegang.length) {
    h += `<h3>Jawatan anda (${pegang.length}) · elaun ${RM(elaunGLC())}/mgg</h3>`;
    pegang.forEach(([id, j]) => {
      const g = G.senarai[id], J = JAWATAN_GLC[j];
      h += `<div class="info-kerusi"><b>${esc(J.nama)} ${esc(g.nama)}</b><p class="kecil">${esc(g.sektor)} · keuntungan ~${fmtUntung(untungSatuGLC(g))}/thn · prestasi ×${g.prestasi.toFixed(2)} · tamat ${tarikh(G.tamat[id]).teks}</p>`;
      if (J.atas) {
        const lagi = (G.cd[id] ?? -99) + 4 - S.minggu;
        h += lagi > 0 ? `<p class="kecil">Keputusan pengurusan seterusnya dalam ${lagi} minggu.</p>` : `<div class="dana-grid">${STRATEGI_GLC.map((s) => `<button class="${["kroni", "vss", "tarif"].includes(s.id) ? "kedua" : ""}" onclick="urusGLC('${id}','${s.id}')"><b>${esc(s.nama)}</b><br><span class="kecil">${s.kos ? RM(s.kos) + " peruntukan GLC · " : ""}prestasi ${s.prestasi > 0 ? "+" : ""}${Math.round(s.prestasi * 100)}%${s.rakyat ? ` · rakyat ${s.rakyat > 0 ? "+" : ""}${s.rakyat}` : ""}${s.integ ? ` · integriti ${s.integ > 0 ? "+" : ""}${s.integ}` : ""}${s.pengaruh ? ` · pengaruh ${s.pengaruh > 0 ? "+" : ""}${s.pengaruh}` : ""}${s.risiko ? ` · risiko gagal ${Math.round(s.risiko * 100)}%` : ""}${s.lambat ? ` · +${Math.round(s.lambat * 100)}% tahun depan` : ""}${s.dana ? ` · +${RM(s.dana)} peruntukan GLC` : ""}${s.kawasan ? " · sokongan kawasan +" : ""}</span></button>`).join("")}</div>`;
      }
      h += `<button class="kedua" onclick="letakGLC('${id}')">Lepaskan jawatan</button></div>`;
    });
  }
  // Tindakan PM / MB
  ["pusat", "negeri"].forEach((pr) => {
    const contoh = Object.values(G.senarai).find((g) => g.peringkat === pr);
    if (!contoh || !sayaPelantik(contoh)) return;
    h += `<div class="info-kerusi"><b>👑 Sebagai ${esc(pelantik(contoh))}: urus lantikan GLC ${pr === "pusat" ? "Persekutuan" : "negeri"}</b><div class="baris">
      <button onclick="lantikAhliParti('${pr}')">🤝 Lantik pemimpin parti sebagai ALP (pengaruh +, setiap 4 mgg)</button>
      <button class="kedua" onclick="tubuhGLC('${pr}')">🏗️ Tubuh GLC baharu (${RM(pr === "pusat" ? 2000000 : 1000000)} daripada ${pr === "pusat" ? "peruntukan khas PM" : "dana portfolio"})</button></div></div>`;
  });
  // Senarai GLC
  ["pusat", "negeri"].forEach((pr) => {
    const s = Object.values(G.senarai).filter((g) => g.peringkat === pr);
    if (!s.length) return;
    const tot = s.reduce((a, g) => a + untungSatuGLC(g), 0);
    h += `<details ${pr === "negeri" ? "" : ""}><summary><b>${pr === "pusat" ? "GLC Persekutuan" : "GLC Negeri " + esc(S.kerusi.nnama)}</b> (${s.length}) · jumlah keuntungan ~${fmtUntung(tot)}/thn</summary>`;
    s.forEach((g) => {
      const mine = G.jawatan[g.id];
      const opsyen = Object.entries(JAWATAN_GLC).filter(([j]) => !sebabTakLayakGLC(g, j) && j !== mine && !(mine && JAWATAN_GLC[mine].atas));
      h += `<div class="baris-s" style="flex-wrap:wrap"><span>${esc(g.nama)}${g.baru ? " 🆕" : ""}<br><span class="kecil">${esc(g.sektor)} · ~${fmtUntung(untungSatuGLC(g))}/thn · ×${g.prestasi.toFixed(2)} · ALP ${g.alp}/${MAX_ALP}${mine ? ` · <b>anda: ${JAWATAN_GLC[mine].nama}</b>` : ""}</span></span>`;
      if (opsyen.length) h += `<span><select id="glc-j-${g.id}">${opsyen.map(([j, J]) => `<option value="${j}">${J.nama} (~${Math.round(peluangGLC(g, j))}%)</option>`).join("")}</select><button class="kecil" onclick="lobiGLC('${g.id}')">${sayaPelantik(g) ? "Lantik diri" : "Lobi"}</button></span>`;
      else if (!mine) h += `<span class="kecil">${esc(sebabTakLayakGLC(g, "alp") || "")}</span>`;
      h += `</div>`;
    });
    h += `<p class="kecil">Lobi: ALP ${RM(3000)}, Pengerusi / Pengarah Urusan / CEO ${RM(10000)}; setiap GLC sekali dalam 13 minggu. Peluang naik dengan pengaruh, Rangkaian, Ekonomi, Pentadbiran dan jawatan parti.</p></details>`;
  });
  return h + `</section>`;
}
