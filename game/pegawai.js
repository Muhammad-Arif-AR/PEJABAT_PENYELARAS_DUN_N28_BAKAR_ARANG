// ============================================================
// Pegawai peribadi pemain: Setiausaha Politik, Setiausaha Akhbar, Setiausaha Sulit, dsb.
// - Gaji dikira BULANAN (dibayar awal setiap bulan). Pegawai "rasmi" dibayar kerajaan jika pemain memegang jawatan
//   PM / TPM / Menteri / Timbalan Menteri / MB / Exco; selain itu semua dibayar daripada wang sendiri.
// - Setiap calon ada tahap kecekapan 1–5: lebih cekap = kesan lebih besar, gaji lebih tinggi.
// - Semua nama calon adalah rekaan.
// ============================================================
const PEGAWAI = [
  { id: "setpol", nama: "Setiausaha Politik", gaji: 6000, rasmi: true, kesan: "Pengaruh parti naik setiap minggu; peluang lobi jawatan lebih baik" },
  { id: "akhbar", nama: "Setiausaha Akhbar", gaji: 5000, rasmi: true, kesan: "Viral naik; kesan buruk isu & skandal dikurangkan" },
  { id: "sulit", nama: "Setiausaha Sulit", gaji: 4500, rasmi: true, kesan: "Urus jadual & dokumen: XP Pentadbiran setiap minggu, kos aduan lebih rendah" },
  { id: "khas", nama: "Pegawai Khas", gaji: 4000, rasmi: true, kesan: "Turun padang bagi pihak anda: sokongan semua DM naik sedikit setiap minggu" },
  { id: "aduan", nama: "Pegawai Pusat Khidmat (Aduan)", gaji: 3000, kesan: "Aduan yang dirujuk ke agensi lebih mudah selesai" },
  { id: "medsos", nama: "Pegawai Media Sosial", gaji: 3500, kesan: "Viral naik setiap minggu; XP Media" },
  { id: "penyelidik", nama: "Pegawai Penyelidik", gaji: 3500, kesan: "XP Ekonomi & Strategi setiap minggu (ucapan, kertas dasar)" },
  { id: "jentera", nama: "Penyelaras Jentera", gaji: 3200, kesan: "Jentera pilihan raya diperkukuh secara berkala" },
  { id: "kewangan", nama: "Pegawai Kewangan & Akaun", gaji: 3700, kesan: "Integriti naik; risiko SPRM berkurang" },
  { id: "protokol", nama: "Pegawai Protokol & Perhubungan", gaji: 2800, kesan: "Hubungan dengan pemimpin & agensi: pengaruh dan XP Rangkaian" },
  { id: "pa", nama: "Pembantu Peribadi", gaji: 2400, kesan: "Pendapatan perniagaan sampingan naik 10–20%" },
  { id: "pemandu", nama: "Pemandu & Pengawal Peribadi", gaji: 2200, kesan: "Lebih banyak program: sokongan kecil di DM rawak" },
  { id: "undang", nama: "Penasihat Undang-undang", gaji: 4800, kesan: "Risiko SPRM berkurang; XP Undang-undang" },
  { id: "agama", nama: "Pegawai Hal Ehwal Agama", gaji: 2600, kesan: "Sokongan pengundi Melayu naik sedikit; XP Agama" },
  { id: "masyarakat", nama: "Pegawai Perhubungan Masyarakat (Cina, India & Bumiputera)", gaji: 2700, kesan: "Sokongan pengundi bukan Melayu naik sedikit; XP Bahasa & Budaya" },
  { id: "beliaPeg", nama: "Pegawai Belia & Sukan", gaji: 2500, kesan: "Ahli parti baru setiap minggu; XP Belia" },
  { id: "ekonomiPeg", nama: "Pegawai Ekonomi & Pelaburan", gaji: 4200, kesan: "Untung perniagaan & pelaburan peribadi naik; XP Ekonomi" },
];
// Unit berkumpulan: setiap unit perlu sekurang-kurangnya `min` orang untuk berfungsi.
const UNIT_PEG = [
  { id: "utk", ikon: "🛡️", nama: "Unit Tindakan Khas (UTK) / pengawal keselamatan", min: 2, max: 4, rasmi: true, kesan: "Keselamatan program besar: pengaruh +0.05 seorang, kurang insiden memalukan" },
  { id: "urusetia", ikon: "🗂️", nama: "Unit Urus Setia Pusat Khidmat", min: 2, max: 5, kesan: "Aduan lebih cepat selesai; sokongan semua DM naik sedikit" },
  { id: "mediaU", ikon: "🎥", nama: "Unit Media & Digital", min: 2, max: 4, kesan: "Tular naik setiap minggu; XP Media" },
  { id: "data", ikon: "📊", nama: "Unit Penyelidikan & Data", min: 2, max: 3, kesan: "XP Data & Strategi; sokongan DM paling lemah naik" },
  { id: "gerakan", ikon: "🚩", nama: "Bilik Gerakan / Unit Jentera", min: 3, max: 6, kesan: "Jentera bertambah lebih kerap" },
  { id: "kebajikanU", ikon: "🤲", nama: "Unit Kebajikan & Bantuan", min: 2, max: 4, kesan: "Sokongan semua DM naik setiap minggu" },
];
const gajiAhliUnit = (kec) => clamp(1000 + (kec - 1) * 250, 1000, 2000);
function unitData() { return (S.unitPeg ??= {}); }
function unitAktif(id) { const U = UNIT_PEG.find((x) => x.id === id), a = unitData()[id] || []; return a.length >= U.min ? a.reduce((s, x) => s + x.kec / 3, 0) : 0; }
function unitDibayarKerajaan(id) { return !!(UNIT_PEG.find((x) => x.id === id)?.rasmi && (kabinet() || S.mb || S.exco)); }
function rekrutUnit(id) {
  const U = UNIT_PEG.find((x) => x.id === id), a = (unitData()[id] ??= []);
  if (a.length >= U.max) return toast(`Unit ini maksimum ${U.max} orang.`);
  const kec = clamp(rint(1, 3) + (Math.random() < 0.1 + lvl("rangkaian") * 0.04 ? 2 : Math.random() < 0.4 ? 1 : 0), 1, 5);
  const c = { nama: namaRawak(), kec, gaji: gajiAhliUnit(kec), mula: S.minggu };
  a.push(c); xp("rangkaian", 2);
  log(`${U.ikon} ${c.nama} menyertai ${U.nama} (kecekapan ${kec}/5, ${RM(c.gaji)}/bln). Ahli unit: ${a.length}/${U.max}${a.length < U.min ? ` — perlu ${U.min} orang untuk berfungsi` : ""}.`, "baik");
  simpan(); render();
}
function lepasAhliUnit(id, n) {
  const a = unitData()[id]; if (!a?.[n]) return;
  const c = a.splice(n, 1)[0]; if (!a.length) delete unitData()[id];
  log(`${c.nama} dilepaskan daripada ${UNIT_PEG.find((x) => x.id === id).nama}.`); simpan(); render();
}
function gajiUnitBulanan(semua) { return Object.entries(unitData()).reduce((t, [id, a]) => t + (semua || !unitDibayarKerajaan(id) ? a.reduce((s, x) => s + x.gaji, 0) : 0), 0); }
function kesanUnitMingguan() {
  const u = unitAktif;
  if (u("utk")) tambahPengaruh(0.05 * u("utk"));
  if (u("urusetia")) { kesanSemua(0.02 * u("urusetia")); xp("pentadbiran", Math.round(u("urusetia"))); }
  if (u("mediaU")) { S.viral = clamp(S.viral + 0.4 * u("mediaU"), -50, 50); xp("media", Math.round(u("mediaU"))); }
  if (u("data")) { xp("data", Math.round(2 * u("data"))); xp("strategi", Math.round(u("data"))); const i = DM.map((_, i) => i).sort((a, b) => sok(a) - sok(b))[0]; if (i != null) S.bonus[i] += 0.05 * u("data"); }
  if (u("gerakan") && S.jentera < 10 && Math.random() < 0.025 * u("gerakan")) { S.jentera++; log(`🚩 Bilik Gerakan menambah petugas: jentera ${S.jentera}/10.`, "baik"); }
  if (u("kebajikanU")) kesanSemua(0.03 * u("kebajikanU"));
}
function kadUnitPeg() {
  const D = unitData();
  return `<section class="kad"><h3>👥 Unit Pegawai (berkumpulan)</h3><p class="kecil">Setiap unit perlu bilangan minimum ahli untuk berfungsi. Gaji ${RM(1000)}–${RM(2000)} sebulan seorang ikut kecekapan. Gaji UTK dibayar kerajaan jika anda Menteri/MB/Exco. Jumlah gaji unit daripada wang sendiri: <b class="merah">${RM(gajiUnitBulanan())}/bln</b>.</p>
    ${UNIT_PEG.map((U) => { const a = D[U.id] || [], ok = a.length >= U.min;
      return `<div class="info-kerusi"><b>${U.ikon} ${esc(U.nama)}</b> <span class="lencana${ok ? "" : " mohon"}">${a.length}/${U.max} · ${ok ? "berfungsi" : `perlu ${U.min}`}</span><p class="kecil">${esc(U.kesan)}${U.rasmi ? " · dibayar kerajaan jika anda Menteri/MB/Exco" : ""}</p>
        ${a.map((c, n) => `<div class="baris-s"><span>${esc(c.nama)} · ${"★".repeat(c.kec)}${"☆".repeat(5 - c.kec)} · ${RM(c.gaji)}/bln</span><button class="kedua kecil" onclick="lepasAhliUnit('${U.id}',${n})">Lepas</button></div>`).join("")}
        ${a.length < U.max ? `<button class="kedua" onclick="rekrutUnit('${U.id}')">➕ Rekrut ahli unit</button>` : ""}</div>`; }).join("")}</section>`;
}
const NAMA_DEPAN_PEG = ["Amirul", "Syafiq", "Nurul", "Farah", "Hafiz", "Izzat", "Aisyah", "Khairul", "Liyana", "Faizal", "Tan", "Wong", "Kavitha", "Suresh", "Daniel", "Hidayah", "Zulkifli", "Nadia", "Ikhwan", "Shalini"];
const NAMA_BLKG_PEG = ["Rahman", "Ismail", "Hassan", "Yusof", "Abdullah", "Mahmud", "Kee Leong", "Mei Ling", "Muthu", "Kumar", "Osman", "Salleh", "Bakar", "Hamid", "Arumugam"];
// Gaji pegawai: minimum RM1,000, maksimum RM2,000 sebulan (ikut jawatan & kecekapan)
const GAJI_PEG_MIN = 1000, GAJI_PEG_MAX = 2000;
function pegData() {
  S.pegawai ??= {}; S.calonPeg ??= {};
  if (!S._gajiPeg2) { // migrasi simpanan lama
    Object.entries(S.pegawai).forEach(([id, p]) => (p.gaji = gajiPeg(id, p.kec)));
    Object.entries(S.calonPeg).forEach(([id, c]) => (c.senarai || c || []).forEach?.((x) => (x.gaji = gajiPeg(id, x.kec))));
    S._gajiPeg2 = true;
  }
  return S.pegawai;
}
// Nota: medan "gaji" dalam jadual PEGAWAI dan STAF hanyalah nilai rujukan kekananan jawatan
// (2,200 hingga 6,000). Gaji sebenar dikira oleh gajiPeg() dalam julat RM1,000 hingga RM2,000 sebulan.
function infoPeg(id) { return PEGAWAI.find((x) => x.id === id); }
function gajiPeg(id, kec) { // RM sebulan, RM1,000–RM2,000
  const kanan = (infoPeg(id).gaji - 2200) / (6000 - 2200); // 0 (pemandu) .. 1 (Setiausaha Politik)
  return clamp(Math.round((GAJI_PEG_MIN + kanan * 500 + (kec - 1) * 125) / 50) * 50, GAJI_PEG_MIN, GAJI_PEG_MAX);
}
function dibayarKerajaan(id) { return !!(infoPeg(id)?.rasmi && (kabinet() || S.mb || S.exco)); }
function kosPegawaiBulanan(semua) { return Object.entries(pegData()).reduce((a, [id, p]) => a + (semua || !dibayarKerajaan(id) ? p.gaji : 0), 0); }
function ganda(id) { const p = S.pegawai?.[id]; return p ? p.kec / 3 : 0; } // 0 jika tiada; 1.0 bagi kecekapan 3

function cariCalonPeg(id) {
  pegData();
  if (sejukLagi("cariPeg_" + id, 2)) return render();
  const lv = lvl("rangkaian");
  S.calonPeg[id] = [0, 1, 2].map(() => {
    const kec = clamp(rint(1, 3) + (Math.random() < 0.1 + lv * 0.04 ? 2 : Math.random() < 0.4 ? 1 : 0), 1, 5);
    return { nama: namaRawak(), kec, gaji: gajiPeg(id, kec) };
  });
  render();
}
function lantikPeg(id, n) {
  const c = S.calonPeg?.[id]?.[n]; if (!c) return;
  if (pegData()[id]) return toast("Jawatan ini sudah diisi. Pecat pegawai sedia ada dahulu.");
  S.pegawai[id] = { ...c, mula: S.minggu };
  delete S.calonPeg[id];
  xp("rangkaian", 4);
  log(`👔 ${c.nama} dilantik sebagai ${infoPeg(id).nama} anda (kecekapan ${c.kec}/5, gaji ${RM(c.gaji)} sebulan${dibayarKerajaan(id) ? ", dibayar kerajaan" : ""}).`, "baik");
  simpan(); render();
}
function pecatPeg(id) {
  const p = S.pegawai?.[id]; if (!p) return;
  const pampasan = dibayarKerajaan(id) ? 0 : Math.round(p.gaji / 2);
  if (pampasan && S.wang < pampasan) return toast(`Perlu ${RM(pampasan)} untuk pampasan setengah bulan gaji.`);
  if (pampasan) { ubahWang(-pampasan, `Pampasan penamatan ${infoPeg(id).nama}`, "sendiri"); }
  delete S.pegawai[id];
  if (id === "akhbar" || id === "setpol") S.viral = clamp(S.viral - 1, -50, 50);
  log(`👔 Perkhidmatan ${p.nama} sebagai ${infoPeg(id).nama} ditamatkan${pampasan ? ` (pampasan ${RM(pampasan)})` : ""}.`);
  simpan(); render();
}

// Dipanggil setiap minggu dari mingguSeterusnya
function semakPegawai(bulanBaru) {
  const P = pegData();
  kesanUnitMingguan();
  const gu = gajiUnitBulanan();
  if (gu && bulanBaru) { ubahWang(-gu, `Gaji bulanan ahli unit pegawai`, "sendiri"); }
  if (!Object.keys(P).length) return;
  // Gaji bulanan (awal setiap bulan)
  let kerajaan = 0, sendiri = 0;
  Object.entries(P).forEach(([id, p]) => { if (dibayarKerajaan(id)) kerajaan += p.gaji; else sendiri += p.gaji; });
  if (sendiri && bulanBaru) {
    if (S.wang < sendiri) {
      // Tak mampu bayar: pegawai paling mahal (bukan dibayar kerajaan) meletak jawatan
      const [id, p] = Object.entries(P).filter(([k]) => !dibayarKerajaan(k)).sort((a, b) => b[1].gaji - a[1].gaji)[0];
      delete P[id]; S.pengaruh = clamp(S.pengaruh - 1, 0, 100);
      log(`😞 ${p.nama} (${infoPeg(id).nama}) meletak jawatan kerana gaji tidak dibayar.`, "buruk");
      return semakPegawai(bulanBaru);
    }
    ubahWang(-sendiri, `Gaji bulanan pegawai peribadi (${Object.keys(P).filter((k) => !dibayarKerajaan(k)).length} orang)`, "sendiri");
  }
  // Kesan mingguan
  const g = ganda;
  if (P.setpol) S.pengaruh = clamp(S.pengaruh + 0.25 * g("setpol"), 0, 100);
  if (P.akhbar) S.viral = clamp(S.viral + 0.6 * g("akhbar"), -50, 50);
  if (P.medsos) { S.viral = clamp(S.viral + 0.9 * g("medsos"), -50, 50); xp("media", Math.round(2 * g("medsos"))); }
  if (P.sulit) xp("pentadbiran", Math.round(3 * g("sulit")));
  if (P.khas) S.bonus = S.bonus.map((b, i) => hadBonus(b + 0.06 * g("khas"), i));
  if (P.penyelidik) { xp("ekonomi", Math.round(2 * g("penyelidik"))); xp("strategi", Math.round(2 * g("penyelidik"))); }
  if (P.jentera && S.jentera < 10 && Math.random() < 0.05 * g("jentera")) { S.jentera++; log(`🚩 Penyelaras Jentera ${P.jentera.nama} berjaya menambah petugas: jentera ${S.jentera}/10.`, "baik"); }
  if (P.kewangan) { S.integ = clamp(S.integ + 0.08 * g("kewangan"), 0, 100); S.sprm = Math.max(0, S.sprm - 0.05 * g("kewangan")); }
  if (P.protokol) { S.pengaruh = clamp(S.pengaruh + 0.1 * g("protokol"), 0, 100); xp("rangkaian", Math.round(2 * g("protokol"))); }
  if (P.pemandu) { const i = rint(0, S.bonus.length - 1); S.bonus[i] = hadBonus(S.bonus[i] + 0.25 * g("pemandu"), i); }
  if (P.undang) { S.sprm = Math.max(0, S.sprm - 0.08 * g("undang")); xp("undang", Math.round(2 * g("undang"))); }
  if (P.agama) { kesanKaum(null, { melayu: 0.03 * g("agama"), cina: 0, india: 0, lain: 0 }); xp("agama", Math.round(2 * g("agama"))); }
  if (P.masyarakat) { kesanKaum(null, { melayu: 0, cina: 0.03 * g("masyarakat"), india: 0.03 * g("masyarakat"), lain: 0.03 * g("masyarakat") }); xp("bahasa", Math.round(g("masyarakat"))); xp("budaya", Math.round(g("masyarakat"))); }
  if (P.beliaPeg) { if (adaParti() && typeof ahliBaru === "function") ahliBaru(Math.round(3 * g("beliaPeg"))); xp("belia", Math.round(2 * g("beliaPeg"))); }
  if (P.ekonomiPeg) xp("ekonomi", Math.round(2 * g("ekonomiPeg")));
  if (P.pa) {
    const tambah = Math.round(1200 * (0.1 + 0.035 * P.pa.kec)); ubahWang(tambah, `Perniagaan sampingan (diurus Pembantu Peribadi)`, "mingguan");
  }
  // Pegawai tidak cekap kadang-kadang buat silap
  Object.entries(P).forEach(([id, p]) => {
    if (p.kec <= 2 && Math.random() < 0.02 * (3 - p.kec) * (unitAktif("utk") ? 0.5 : 1)) {
      S.viral = clamp(S.viral - 2, -50, 50); S.pengaruh = clamp(S.pengaruh - 0.5, 0, 100);
      log(`🤦 ${infoPeg(id).nama} anda, ${p.nama}, tersilap langkah dan memalukan pejabat anda (viral −2).`, "buruk");
    }
  });
}
// Kesan pegawai pada sistem lain
function bonusRujukPeg() { return Math.round(12 * ganda("aduan")); }
function diskaunAduanPeg() { return 0.04 * ganda("sulit"); }
function redaIsuPeg() { return clamp(1 - 0.15 * ganda("akhbar"), 0.6, 1); }

function kadPegawai() {
  const P = pegData();
  const rasmi = kabinet() || S.mb || S.exco;
  let h = `<section class="kad"><h3>👔 Pegawai Peribadi</h3><p class="kecil">Lantik pegawai untuk membantu kerja anda. Gaji dibayar <b>setiap bulan</b>. ${rasmi ? "Sebagai pemegang jawatan eksekutif kerajaan, gaji Setiausaha Politik, Setiausaha Akhbar, Setiausaha Sulit dan Pegawai Khas <b>dibayar kerajaan</b>; pegawai lain dibayar sendiri." : "Semua gaji dibayar daripada <b>wang sendiri</b> (Setiausaha Politik, Akhbar, Sulit dan Pegawai Khas dibayar kerajaan jika anda Menteri / Timbalan Menteri / MB / Exco)."} Jika wang tidak cukup, pegawai akan meletak jawatan. Pecat pegawai yang dibayar sendiri: pampasan setengah bulan gaji.</p>
    <div class="baris-s"><span>Gaji pegawai daripada wang sendiri</span><b class="merah">${RM(kosPegawaiBulanan())}/bln</b></div>`;
  PEGAWAI.forEach((x) => {
    const p = P[x.id], calon = S.calonPeg?.[x.id];
    h += `<div class="info-kerusi"><b>${esc(x.nama)}</b>${x.rasmi ? ` <span class="kecil">${rasmi ? "· dibayar kerajaan" : "· rasmi (dibayar kerajaan jika anda Menteri/MB/Exco)"}</span>` : ""}<p class="kecil">${esc(x.kesan)} · gaji ${RM(gajiPeg(x.id, 1))}–${RM(gajiPeg(x.id, 5))}/bln</p>`;
    if (p) h += `<div class="baris-s"><span>✅ <b>${esc(p.nama)}</b> · kecekapan ${"★".repeat(p.kec)}${"☆".repeat(5 - p.kec)} · ${RM(p.gaji)}/bln · sejak ${tarikh(p.mula).teks}</span><button class="kedua kecil" onclick="pecatPeg('${x.id}')">Pecat</button></div>`;
    else if (calon) h += calon.map((c, n) => `<div class="baris-s"><span>${esc(c.nama)} · ${"★".repeat(c.kec)}${"☆".repeat(5 - c.kec)} · ${RM(c.gaji)}/bln</span><button class="kecil" onclick="lantikPeg('${x.id}',${n})">Lantik</button></div>`).join("");
    else h += `<button class="kedua" onclick="cariCalonPeg('${x.id}')">🔍 Cari calon</button>`;
    h += `</div>`;
  });
  return h + `<p class="kecil">Peluang mendapat calon berkecekapan tinggi naik dengan kemahiran Rangkaian. Pegawai kecekapan 1–2 kadang-kadang tersilap langkah.</p></section>`;
}
