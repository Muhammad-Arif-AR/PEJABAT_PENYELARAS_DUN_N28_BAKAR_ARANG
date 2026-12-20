// ============================================================
// FASA 16 — Hubungan Antarabangsa (perkara 137–168, 183–214)
// Nama negara & organisasi sebenar; SEMUA pemimpin, diplomat, syarikat & peristiwa adalah REKAAN.
// SISTEM PINTAR: krisis, peluang & laporan dijana daripada keadaan semasa permainan (meter hubungan, integriti,
// kestabilan, kos sara hidup, musim pilihan raya, jawatan pemain).
// Subtab Kerajaan → "🌏 Antarabangsa": meter negara & blok, hubungan peribadi, perjanjian (rundingan berperingkat),
// lawatan, krisis aktif, organisasi antarabangsa, indeks & penarafan, laporan tahunan.
// ============================================================
const NEGARA_AB = [
  { id: "SG", nama: "Singapura", blok: "ASEAN", hub: 65, dag: 180, tag: ["jiran", "sempadan", "air", "laut"] },
  { id: "ID", nama: "Indonesia", blok: "ASEAN", hub: 65, dag: 90, tag: ["jiran", "sempadan", "jerebu", "pekerja", "islam", "laut"] },
  { id: "TH", nama: "Thailand", blok: "ASEAN", hub: 62, dag: 110, tag: ["jiran", "sempadan", "beras"] },
  { id: "BN", nama: "Brunei", blok: "ASEAN", hub: 75, dag: 10, tag: ["jiran", "sempadan", "islam"] },
  { id: "PH", nama: "Filipina", blok: "ASEAN", hub: 55, dag: 40, tag: ["jiran", "laut", "pekerja"] },
  { id: "VN", nama: "Vietnam", blok: "ASEAN", hub: 58, dag: 70, tag: ["laut", "beras"] },
  { id: "MM", nama: "Myanmar", blok: "ASEAN", hub: 40, dag: 8, tag: ["pelarian", "pekerja"] },
  { id: "CN", nama: "China", blok: "Kuasa Besar", hub: 60, dag: 420, tag: ["kuasa", "laut", "pelabur"] },
  { id: "US", nama: "Amerika Syarikat", blok: "Kuasa Besar", hub: 58, dag: 260, tag: ["kuasa", "pelabur", "hakAsasi"] },
  { id: "JP", nama: "Jepun", blok: "Asia Timur", hub: 70, dag: 150, tag: ["pelabur", "teknologi"] },
  { id: "KR", nama: "Korea Selatan", blok: "Asia Timur", hub: 66, dag: 100, tag: ["pelabur", "budaya", "teknologi"] },
  { id: "IN", nama: "India", blok: "Asia Selatan", hub: 58, dag: 80, tag: ["beras", "pekerja", "pelabur"] },
  { id: "BD", nama: "Bangladesh", blok: "Asia Selatan", hub: 55, dag: 12, tag: ["pekerja", "islam"] },
  { id: "SA", nama: "Arab Saudi", blok: "Timur Tengah", hub: 66, dag: 40, tag: ["islam", "haji", "pelabur"] },
  { id: "AE", nama: "Emiriah Arab Bersatu", blok: "Timur Tengah", hub: 62, dag: 45, tag: ["islam", "pelabur", "dana"] },
  { id: "TR", nama: "Turki", blok: "Timur Tengah", hub: 64, dag: 20, tag: ["islam", "budaya"] },
  { id: "GB", nama: "United Kingdom", blok: "Eropah", hub: 60, dag: 35, tag: ["pendidikan", "hakAsasi"] },
  { id: "DE", nama: "Jerman", blok: "Eropah", hub: 60, dag: 60, tag: ["pelabur", "teknologi"] },
  { id: "FR", nama: "Perancis", blok: "Eropah", hub: 56, dag: 30, tag: ["hakAsasi", "pertahanan"] },
  { id: "AU", nama: "Australia", blok: "Asia Pasifik", hub: 60, dag: 55, tag: ["pendidikan", "pertahanan"] },
];
const NAMA_PEMIMPIN_AB = ["Aldric Vann", "Sora Imane", "Teodor Kast", "Lina Moravec", "Haris Oduya", "Mei-Lan Ostrov", "Rafael Quenby", "Nadira Saleh", "Kenji Arowe", "Vikram Desal", "Ingrid Holm", "Omar Faleel", "Pita Ravuna", "Elena Corvis", "Dao Minh-Kha", "Arjun Pareth", "Selim Kaya", "Tomas Brenner", "Amara Liew", "Joon-ho Baek"];
const ORG_AB = [
  { id: "PBB", nama: "Pertubuhan Bangsa-Bangsa Bersatu" }, { id: "ASEAN", nama: "ASEAN" }, { id: "OIC", nama: "Pertubuhan Kerjasama Islam" },
  { id: "KOMANWEL", nama: "Komanwel" }, { id: "APEC", nama: "APEC" }, { id: "WTO", nama: "Pertubuhan Perdagangan Dunia" },
];
const JENIS_PERJANJIAN = [
  { id: "fta", nama: "Perjanjian Perdagangan Bebas", kesan: "Dagangan +15%, FDI", hub: 4 },
  { id: "pelaburan", nama: "MoU Pelaburan & Industri", kesan: "FDI naik", hub: 3 },
  { id: "tenaga", nama: "Kerjasama Tenaga (grid / LNG / boleh baharu)", kesan: "Ekonomi & teknologi hijau", hub: 3 },
  { id: "makanan", nama: "Jaminan Bekalan Makanan (beras)", kesan: "Kos sara hidup turun", hub: 2 },
  { id: "pendidikan", nama: "Pengiktirafan Pendidikan & Biasiswa", kesan: "Pelajar & biasiswa", hub: 2 },
  { id: "pertahanan", nama: "Kerjasama Pertahanan & Latihan Bersama", kesan: "Keselamatan maritim", hub: 3 },
  { id: "cukai", nama: "Perjanjian Elak Cukai Berganda", kesan: "Pelabur lebih yakin", hub: 2 },
  { id: "visa", nama: "Pengecualian Visa Bersama", kesan: "Pelancongan & pasport", hub: 3 },
  { id: "pekerja", nama: "MoU Pekerja Asing (kebajikan & kuota)", kesan: "Kekurangan pekerja berkurang", hub: 2 },
  { id: "air", nama: "Perjanjian Bekalan Air Rentas Sempadan", kesan: "Hasil negeri & hubungan", hub: 4, tag: "air" },
];
function ab() {
  const A = (S.ab ??= { hub: Object.fromEntries(NEGARA_AB.map((n) => [n.id, n.hub])), pemimpin: Object.fromEntries(NEGARA_AB.map((n, i) => [n.id, NAMA_PEMIMPIN_AB[i % NAMA_PEMIMPIN_AB.length]])), peribadi: 5, perjanjian: [], runding: null, krisis: [], fdi: 0, ringgit: 4.4, haji: 31600, pasport: 12, lawatan: 0, bantuan: 0, rekod: [], organisasi: {}, duta: {}, bandarKembar: [], laporanTahun: null, berkecuali: 60 });
  NEGARA_AB.forEach((n) => { A.hub[n.id] ??= n.hub; });
  return A;
}
const negAB = (id) => NEGARA_AB.find((n) => n.id === id);
const hubAB = (id, v) => { const A = ab(); A.hub[id] = clamp((A.hub[id] ?? 50) + v, 0, 100); };
const kerajaanPusatSaya = () => !!(typeof kabinet === "function" && kabinet());
const diplomat = () => lvl("antarabangsa") + lvl("protokol") * 0.5 + lvl("bahasa") * 0.5;
const rekodAB = (t) => { const A = ab(); A.rekod.unshift({ w: S.minggu, t }); A.rekod.length = Math.min(A.rekod.length, 40); };
const purataHubAB = () => { const A = ab(); return NEGARA_AB.reduce((s, n) => s + A.hub[n.id], 0) / NEGARA_AB.length; };
const kosHidupAB = () => (S.tadbir?.kosHidup ?? 50), kestabilanAB = () => (S.tadbir?.kestabilan ?? 60);

// ---------- 161/162: Indeks & penarafan (sistem pintar) ----------
function indeksAB() {
  const n = typeof negara === "function" ? negara() : { rating: 2, hutang: 1300, kdnk: 2000 };
  const integ = S.integ ?? 60;
  return {
    dayaSaing: clamp(Math.round(40 + (n.pertumbuhan ?? 4) * 4 + purataHubAB() * 0.2 + kestabilanAB() * 0.1), 0, 100),
    rasuah: clamp(Math.round(integ * 0.7 + 15), 0, 100),
    media: clamp(Math.round(55 + (S.viral || 0) * 0.3 - (S.saman?.length || 0) * 2), 0, 100),
    niaga: clamp(Math.round(50 + (S.birokrasi?.kerjasama ?? 70) * 0.3 + purataHubAB() * 0.1), 0, 100),
    rating: typeof PENARAFAN !== "undefined" ? PENARAFAN[n.rating ?? 2] : "A-",
  };
}

// ---------- Hubungan peribadi (139+, 184, 186, 209, 163) ----------
const AKSI_PERIBADI_AB = [
  { id: "resepsi", ikon: "🥂", nama: "Hadiri resepsi hari kebangsaan di kedutaan (KL)", kos: 1500, cd: 4, p: 2, k: () => { xp("protokol", 4); xp("rangkaian", 3); } },
  { id: "forum", ikon: "🎤", nama: "Ucapan di forum serantau / universiti luar negara", kos: 12000, cd: 10, p: 4, k: () => { xp("antarabangsa", 6); xp("pidato", 3); tambahPengaruh(0.4); } },
  { id: "kepimpinanMuda", ikon: "🌱", nama: "Program kepimpinan muda antarabangsa", kos: 8000, cd: 13, p: 3, syarat: () => (S.umur ?? 35) < 45, k: () => { xp("kepimpinan", 5); xp("antarabangsa", 4); } },
  { id: "partiSaudara", ikon: "🤝", nama: "Lawatan kerja ke parti saudara di luar negara", kos: 15000, cd: 13, p: 5, k: () => { xp("antarabangsa", 6); xp("strategi", 3); } },
  { id: "temubual", ikon: "📺", nama: "Temu bual media antarabangsa", kos: 0, cd: 8, p: 2, k: () => { const ok = Math.random() < 0.5 + lvl("media") * 0.05; _vir(ok ? 1.5 : -1.5); return ok ? " Liputan positif." : " Kenyataan anda disalah tafsir."; } },
  { id: "ipu", ikon: "🏛️", nama: "Persidangan parlimen antarabangsa (IPU / AIPA)", kos: 5000, cd: 26, p: 5, syarat: () => typeof mp === "function" && mp(), k: () => { xp("antarabangsa", 8); xp("debat", 3); _int(0.5); } },
];
function aksiPeribadiAB(id) {
  const a = AKSI_PERIBADI_AB.find((x) => x.id === id); if (!a) return;
  if (a.syarat && !a.syarat()) return toast("Tidak layak.");
  if (sejukLagi("abp_" + id, a.cd)) return render();
  if (a.kos && !bayar(a.kos, "sendiri")) return render();
  const A = ab(); A.peribadi = clamp(A.peribadi + a.p + lvl("antarabangsa") * 0.3, 0, 100);
  const extra = a.k() || "";
  log(`${a.ikon} ${a.nama}.${extra} Hubungan antarabangsa peribadi: ${A.peribadi.toFixed(0)}.`, "baik"); simpan(); render();
}

// ---------- 139: Lawatan rasmi / kerja ----------
function lawatanAB(id) {
  const A = ab(), n = negAB(id); if (!n) return;
  const rasmi = kerajaanPusatSaya(), negeri = !!S.mb;
  if (!rasmi && !negeri && A.peribadi < 30) return toast("Hubungan antarabangsa peribadi perlu ≥30 untuk lawatan kerja.");
  if (sejukLagi("lawatAB", rasmi ? 6 : 10)) return render();
  const kos = rasmi || negeri ? 0 : 20000;
  if (kos && !bayar(kos, "sendiri")) return render();
  const skor = diplomat() * 4 + A.hub[id] * 0.4 + rint(0, 40);
  A.lawatan++;
  if (skor > 55) {
    hubAB(id, rasmi ? 6 : negeri ? 3 : 2); A.peribadi = clamp(A.peribadi + 3, 0, 100); xp("antarabangsa", 8);
    const fdi = rasmi ? rint(500, 4000) : negeri ? rint(200, 1500) : 0;
    if (fdi) { A.fdi += fdi; if (negeri && typeof negeriB === "function") negeriB().pertumbuhan = clamp(negeriB().pertumbuhan + 0.05, -5, 12); }
    rekodAB(`Lawatan ${rasmi ? "rasmi" : negeri ? "pelaburan negeri" : "kerja"} ke ${n.nama}${fdi ? `: komitmen pelaburan RM${fdi} juta` : ""}`);
    log(`✈️ Lawatan ke ${n.nama} berjaya; anda bertemu ${A.pemimpin[id]}.${fdi ? ` Komitmen pelaburan RM${fdi} juta.` : ""}`, "baik penting");
    beritaBaru?.({ sek: "politik", jenis: "baik", pemain: 1, tajuk: `Lawatan ke ${n.nama} ${fdi ? `bawa pulang pelaburan RM${fdi} juta` : "kukuhkan hubungan"}` });
  } else {
    hubAB(id, 1); _vir(-0.5);
    log(`✈️ Lawatan ke ${n.nama} kurang berhasil; pengkritik menggelarnya "lawatan makan angin".`, "buruk");
  }
  simpan(); render();
}
function terimaLawatanAB(id) {
  if (!kerajaanPusatSaya() && !S.mb) return;
  if (sejukLagi("terimaAB", 8)) return render();
  if (!bayar(10000, "sendiri")) return render();
  const n = negAB(id); hubAB(id, 4); xp("protokol", 5);
  rekodAB(`Menerima lawatan pemimpin ${n.nama}`); log(`🛬 Anda menerima kunjungan ${ab().pemimpin[id]} dari ${n.nama}.`, "baik"); simpan(); render();
}

// ---------- 140/183: Rundingan perjanjian berperingkat (minigame) ----------
function mulaRundingAB(neg, jenis) {
  const A = ab(); if (!kerajaanPusatSaya() && !(S.mb && ["pelaburan", "air", "pendidikan"].includes(jenis))) return toast("Hanya Menteri/PM (atau MB bagi perjanjian negeri tertentu).");
  if (A.runding) return toast("Satu rundingan sedang berjalan.");
  if (A.perjanjian.some((p) => p.neg === neg && p.jenis === jenis)) return toast("Perjanjian ini sudah wujud.");
  const garis = rint(35, 75); // garis merah pihak lawan (tersembunyi)
  A.runding = { neg, jenis, pusingan: 1, skor: A.hub[neg] * 0.5 + diplomat() * 3, garis, tuntut: 50, catat: [] };
  log(`🤝 Rundingan ${JENIS_PERJANJIAN.find((j) => j.id === jenis).nama} dengan ${negAB(neg).nama} bermula.`); simpan(); render();
}
function langkahRundingAB(cara) {
  const A = ab(), R = A.runding; if (!R) return;
  const asal = R.tuntut;
  if (cara === "tinggi") { R.tuntut = clamp(R.tuntut + 15, 0, 100); R.skor -= rint(4, 10); }
  if (cara === "ansur") { R.tuntut = clamp(R.tuntut - 12, 0, 100); R.skor += rint(6, 12); }
  if (cara === "garis") { R.tuntut = clamp(R.tuntut + 5, 0, 100); R.skor += lvl("rundingan") * 2 - rint(0, 8); }
  R.catat.push(`Pusingan ${R.pusingan}: ${cara === "tinggi" ? "tawaran tinggi" : cara === "ansur" ? "tolak ansur" : "tegaskan garis merah"} (tuntutan ${asal}→${R.tuntut})`);
  R.pusingan++; xp("rundingan", 3);
  if (R.pusingan > 3) {
    const j = JENIS_PERJANJIAN.find((x) => x.id === R.jenis), n = negAB(R.neg);
    const ok = R.skor + rint(0, 25) > R.garis + (R.tuntut - 50) * 0.5;
    if (ok) {
      const nilai = Math.round(R.tuntut);
      A.perjanjian.push({ neg: R.neg, jenis: R.jenis, w: S.minggu, nilai }); hubAB(R.neg, j.hub);
      kesanSemua(0.05 + nilai / 1500); tambahPengaruh(1 + nilai / 50);
      if (R.jenis === "makanan" && S.tadbir) S.tadbir.kosHidup = clamp(S.tadbir.kosHidup - 3, 10, 95);
      if (R.jenis === "visa") A.pasport = Math.max(1, A.pasport - 1);
      if (R.jenis === "air" && typeof negeriB === "function" && S.mb) negeriB().rizab += 50;
      rekodAB(`${j.nama} dengan ${n.nama} dimeterai (nilai rundingan ${nilai}/100)`);
      log(`📜 ${j.nama} dengan ${n.nama} dimeterai! Nilai bagi Malaysia: ${nilai}/100.`, "baik penting");
      beritaBaru?.({ sek: "ekonomi", jenis: "baik", pemain: 1, tajuk: `Malaysia–${n.nama} meterai ${j.nama}` });
    } else { hubAB(R.neg, -2); log(`📜 Rundingan dengan ${n.nama} buntu; pihak lawan enggan berganjak daripada garis merah mereka.`, "buruk"); }
    A.runding = null;
  }
  simpan(); render();
}
function kadRundingAB() {
  const A = ab(), R = A.runding;
  const boleh = kerajaanPusatSaya() || S.mb;
  let h = `<section class="kad"><h3>📜 Perjanjian & MoU</h3>`;
  if (R) h += `<p>Rundingan <b>${esc(JENIS_PERJANJIAN.find((j) => j.id === R.jenis).nama)}</b> dengan <b>${esc(negAB(R.neg).nama)}</b> · pusingan ${R.pusingan}/3 · tuntutan Malaysia ${R.tuntut}/100</p>
    <p class="kecil">${R.catat.map(esc).join("<br>") || "Pihak lawan mempunyai garis merah tersembunyi. Tuntutan tinggi = nilai lebih baik tetapi risiko buntu."}</p>
    <div class="baris"><button class="kecil" onclick="langkahRundingAB('tinggi')">⬆️ Tawaran tinggi</button><button class="kecil" onclick="langkahRundingAB('ansur')">🤝 Tolak ansur</button><button class="kecil" onclick="langkahRundingAB('garis')">🛑 Tegaskan garis merah</button></div>`;
  else if (boleh) h += `<div class="baris"><select id="ab-neg">${NEGARA_AB.map((n) => `<option value="${n.id}">${esc(n.nama)}</option>`).join("")}</select><select id="ab-jen">${JENIS_PERJANJIAN.map((j) => `<option value="${j.id}">${esc(j.nama)}</option>`).join("")}</select>
    <button class="kecil" onclick="mulaRundingAB(document.getElementById('ab-neg').value, document.getElementById('ab-jen').value)">Mula runding</button></div>`;
  else h += `<p class="kecil">Hanya Menteri/PM (atau MB bagi pelaburan, air & pendidikan) boleh merunding perjanjian.</p>`;
  h += A.perjanjian.length ? A.perjanjian.slice(-10).reverse().map((p) => `<div class="baris-s"><span>${esc(JENIS_PERJANJIAN.find((j) => j.id === p.jenis)?.nama || p.jenis)} · ${esc(negAB(p.neg)?.nama || p.neg)}</span><span class="kecil">${tarikh(p.w).teks} · nilai ${p.nilai}</span></div>`).join("") : "";
  return h + `</section>`;
}

// ---------- 144–147, 149, 160, 164–166, 190–192, 195, 199–201, 211: Krisis pintar ----------
const KRISIS_AB = [
  { id: "nelayan", tag: "laut", t: (n) => `Nelayan Malaysia ditahan pihak berkuasa maritim ${n.nama} di perairan bertindih`, dip: "Rundingan senyap pembebasan", teg: "Hantar nota bantahan & kapal peronda" },
  { id: "ceroboh", tag: "laut", t: (n) => `Kapal pengawal pantai ${n.nama} dikesan memasuki ZEE Malaysia`, dip: "Saluran diplomatik & dialog maritim", teg: "Rondaan tentera laut & kenyataan keras" },
  { id: "ditahan", tag: null, t: (n) => `Rakyat Malaysia ditahan di ${n.nama} atas tuduhan yang dipertikai`, dip: "Bantuan konsular & rayuan", teg: "Desak pembebasan secara terbuka" },
  { id: "kenyataan", tag: null, t: (n) => `Menteri ${n.nama} membuat kenyataan menyinggung Malaysia`, dip: "Minta penjelasan secara tertutup", teg: "Panggil duta & bantah keras" },
  { id: "pengintip", tag: "kuasa", t: (n) => `Ejen perisikan disyaki berkait ${n.nama} ditahan di Kuala Lumpur`, dip: "Selesaikan secara senyap", teg: "Usir diplomat terlibat" },
  { id: "jerebu", tag: "jerebu", t: (n) => `Jerebu teruk dari kebakaran hutan di ${n.nama}; IPU melebihi 200 di beberapa negeri`, dip: "Tawar bantuan pemadam & rundingan iklim", teg: "Desak tindakan & ancam bawa ke forum ASEAN" },
  { id: "air", tag: "air", t: (n) => `${n.nama} mempertikai harga bekalan air rentas sempadan`, dip: "Runding semula harga", teg: "Pertahankan perjanjian sedia ada" },
  { id: "pelarian", tag: "pelarian", t: (n) => `Bot pelarian dari ${n.nama} mendarat di pantai utara`, dip: "Kemanusiaan: kerjasama agensi PBB", teg: "Hantar pulang & kawal sempadan" },
  { id: "beras", tag: "beras", t: (n) => `${n.nama} menyekat eksport beras; harga beras tempatan melonjak`, dip: "Runding kuota bekalan khas", teg: "Cari pembekal lain & tambah stok penimbal" },
  { id: "pekerja", tag: "pekerja", t: (n) => `${n.nama} membekukan penghantaran pekerja kerana isu kebajikan`, dip: "Perbaiki standard kebajikan pekerja", teg: "Buka negara sumber alternatif" },
  { id: "sekatan", tag: "kuasa", t: (n) => `${n.nama} menyenaraihitam sebuah syarikat Malaysia (rekaan) atas dakwaan eksport sensitif`, dip: "Siasat & bekerjasama", teg: "Bantah sekatan unilateral" },
  { id: "hakAsasi", tag: "hakAsasi", t: (n) => `Laporan hak asasi tahunan ${n.nama} mengkritik Malaysia`, dip: "Jawab & umum penambahbaikan", teg: "Tolak sebagai campur tangan" },
  { id: "lanun", tag: "laut", t: () => "Serangan lanun terhadap kapal dagang di selat strategik", dip: "Rondaan bersama serantau", teg: "Operasi tentera laut sendiri" },
  { id: "wabak", tag: null, t: (n) => `Wabak penyakit berjangkit merebak di ${n.nama}`, dip: "Diplomasi vaksin & bantuan perubatan", teg: "Tutup sempadan sementara" },
  { id: "bencana", tag: "jiran", t: (n) => `Gempa bumi & banjir besar melanda ${n.nama}`, dip: "Hantar pasukan SMART & bantuan", teg: "Bantuan minimum (utamakan dalam negeri)" },
  { id: "konflik", tag: "islam", t: (n) => `Konflik serantau memburuk berhampiran ${n.nama}; rakyat Malaysia terkandas`, dip: "Operasi pemindahan & kenyataan seimbang", teg: "Kenyataan memihak secara lantang" },
  { id: "campurPRU", tag: "kuasa", t: () => "Laporan akaun palsu & dana asing cuba mempengaruhi pilihan raya", dip: "Siasatan bersama platform media sosial", teg: "Dedah & namakan pihak terlibat" },
  { id: "perangDagang", tag: "kuasa", t: () => "Perang dagang kuasa besar menjejaskan eksport elektrik & elektronik", dip: "Kekal berkecuali; cari pasaran baharu", teg: "Pilih memihak untuk akses pasaran" },
];
function janaKrisisAB() {
  const A = ab(); if (A.krisis.length >= 2) return;
  const pemilu = typeof fasaPRN === "function" && fasaPRN() === "kempen";
  const L = KRISIS_AB.filter((k) => k.id !== "campurPRU" || pemilu);
  const K = pick(L);
  const calon = NEGARA_AB.filter((n) => !K.tag || n.tag.includes(K.tag));
  // negara dengan hubungan rendah lebih cenderung mencetus krisis
  const n = calon.sort((a, b) => A.hub[a.id] - A.hub[b.id] + rnd(-20, 20))[0] || pick(NEGARA_AB);
  A.krisis.push({ uid: S.minggu * 10 + rint(0, 9), id: K.id, neg: n.id, tajuk: K.t(n), w: S.minggu, akhir: S.minggu + 3 });
  beritaBaru?.({ sek: "politik", jenis: "buruk", pemain: 0, tajuk: K.t(n) });
}
function selesaiKrisisAB(uid, cara) {
  const A = ab(), i = A.krisis.findIndex((k) => k.uid === uid); if (i < 0) return;
  const k = A.krisis[i], K = KRISIS_AB.find((x) => x.id === k.id), n = negAB(k.neg);
  const kerajaan = kerajaanPusatSaya();
  if (kerajaan) {
    const ok = Math.random() < clamp(0.4 + diplomat() * 0.04 + A.hub[k.neg] / 250, 0.2, 0.9);
    if (cara === "dip") { hubAB(k.neg, ok ? 4 : 1); kesanSemua(ok ? 0.08 : -0.08); _vir(ok ? 0.5 : -1); }
    else { hubAB(k.neg, -6); kesanSemua(ok ? 0.15 : -0.05); _vir(ok ? 1.5 : 0); }
    if (k.id === "beras" && S.tadbir) S.tadbir.kosHidup = clamp(S.tadbir.kosHidup + (ok ? -1 : 2), 10, 95);
    if (k.id === "bencana" && cara === "dip") { A.bantuan++; hubAB(k.neg, 4); }
    if (k.id === "perangDagang") A.berkecuali = clamp(A.berkecuali + (cara === "dip" ? 10 : -20), 0, 100);
    rekodAB(`Krisis: ${k.tajuk} — ${cara === "dip" ? K.dip : K.teg} (${ok ? "berjaya" : "kurang berjaya"})`);
    log(`🌏 ${cara === "dip" ? K.dip : K.teg}: ${ok ? "krisis diredakan" : "krisis berlarutan, dikritik di dalam negara"}.`, ok ? "baik" : "buruk");
  } else {
    // bukan kerajaan: pendirian awam (148)
    if (cara === "dip") { _int(0.3); _vir(0.3); log(`🌏 Anda menyeru penyelesaian diplomatik bagi isu: ${k.tajuk}.`); }
    else { _vir(1.2); kesanSemua(pembangkang() ? 0.05 : -0.02); log(`🌏 Anda mengambil pendirian tegas terhadap ${n.nama} dalam isu: ${k.tajuk}.`); }
  }
  A.krisis.splice(i, 1); simpan(); render();
}
function kadKrisisAB() {
  const A = ab(); if (!A.krisis.length) return "";
  const kerajaan = kerajaanPusatSaya();
  return `<section class="kad"><h3>🚨 Isu Antarabangsa Aktif</h3>${A.krisis.map((k) => { const K = KRISIS_AB.find((x) => x.id === k.id); return `<div class="kad-dalam"><b>${esc(k.tajuk)}</b><p class="kecil">Tamat ${tarikh(k.akhir).teks}${kerajaan ? "" : " · anda bukan anggota kerajaan: pilih pendirian awam"}</p>
    <div class="baris"><button class="kecil" onclick="selesaiKrisisAB(${k.uid},'dip')">🕊️ ${esc(kerajaan ? K.dip : "Seru diplomasi")}</button><button class="kecil kedua" onclick="selesaiKrisisAB(${k.uid},'teg')">✊ ${esc(kerajaan ? K.teg : "Pendirian tegas")}</button></div></div>`; }).join("")}</section>`;
}

// ---------- 141, 153, 193, 194: Organisasi & sidang kemuncak ----------
function pengerusiASEAN() { return tarikh().tahun % 10 === 5; }
function calonOrgAB(id) {
  const A = ab(); if (A.peribadi < 40 && !kerajaanPusatSaya()) return toast("Hubungan antarabangsa peribadi perlu ≥40.");
  if (sejukLagi("org_" + id, 52)) return render();
  if (!bayar(30000, "sendiri")) return render();
  const ok = Math.random() < clamp(0.2 + A.peribadi / 200 + purataHubAB() / 400 + lvl("antarabangsa") * 0.03, 0.1, 0.8);
  const o = ORG_AB.find((x) => x.id === id);
  if (ok) { A.organisasi[id] = { jaw: id === "PBB" ? "Ahli panel penasihat" : "Wakil Malaysia / pengerusi jawatankuasa", w: S.minggu }; tambahPengaruh(2); A.peribadi += 5; log(`🌐 Anda dipilih ke jawatan dalam ${o.nama}!`, "baik penting"); }
  else log(`🌐 Pencalonan anda dalam ${o.nama} tidak berjaya.`, "buruk");
  simpan(); render();
}
function sidangKemuncakAB() {
  if (!kerajaanPusatSaya()) return;
  if (sejukLagi("sidangAB", 26)) return render();
  const tuan = pengerusiASEAN();
  if (tuan && !bayar(50000, "sendiri")) return render();
  const A = ab(); NEGARA_AB.filter((n) => n.blok === "ASEAN").forEach((n) => hubAB(n.id, tuan ? 4 : 2));
  xp("antarabangsa", 10); xp("pidato", 4); tambahPengaruh(tuan ? 3 : 1); A.peribadi += 3;
  rekodAB(tuan ? "Malaysia menjadi tuan rumah Sidang Kemuncak ASEAN" : "Menghadiri Sidang Kemuncak ASEAN");
  log(`🌐 ${tuan ? "Sebagai Pengerusi ASEAN, Malaysia menjadi tuan rumah sidang kemuncak; inisiatif anda diterima" : "Anda menyampaikan ucapan di Sidang Kemuncak ASEAN"}.`, "baik penting"); simpan(); render();
}
function misiPengamanAB() {
  if (!kerajaanPusatSaya()) return;
  if (sejukLagi("pengaman", 52)) return render();
  const A = ab(); const risiko = Math.random() < 0.12;
  NEGARA_AB.forEach((n) => hubAB(n.id, 1)); A.peribadi += 2;
  if (risiko) { kesanSemua(-0.15); log("🪖 Anggota misi pengaman PBB Malaysia cedera dalam serangan; kerajaan dikritik.", "buruk penting"); }
  else { tambahPengaruh(1); log("🪖 Kontinjen pengaman Malaysia dipuji PBB.", "baik"); }
  simpan(); render();
}
function kuotaHajiAB() {
  if (!kerajaanPusatSaya()) return;
  if (sejukLagi("haji", 52)) return render();
  const A = ab(), ok = Math.random() < 0.3 + A.hub.SA / 200;
  if (ok) { const tambah = rint(500, 3000); A.haji += tambah; hubAB("SA", 2); kesanKaum(null, { melayu: 0.3, cina: 0, india: 0 }); log(`🕋 Rundingan OIC: kuota haji Malaysia ditambah ${tambah} kepada ${A.haji}.`, "baik penting"); }
  else log("🕋 Permohonan tambahan kuota haji belum diluluskan tahun ini.", "buruk");
  simpan(); render();
}

// ---------- 142: Duta ----------
function lantikDutaAB(id, politik) {
  if (kabinet?.() !== "pm" && !(typeof S.kabinet?.kem?.some === "function" && S.kabinet.kem.some((k) => /Luar/.test(k)))) return;
  const A = ab(); A.duta[id] = { nama: namaRawak(), politik, w: S.minggu };
  hubAB(id, politik ? 1 : 3); if (politik) { ubahHub?.(2); _int(-0.3); }
  log(`🎌 ${A.duta[id].nama} dilantik sebagai Duta ke ${negAB(id).nama} (${politik ? "lantikan politik" : "diplomat kerjaya"}).`); simpan(); render();
}

// ---------- 143, 187, 188, 213: Negeri ----------
function bandarKembarAB(id) {
  if (!S.mb) return;
  const A = ab(); if (A.bandarKembar.includes(id)) return;
  if (sejukLagi("kembar", 26)) return render();
  A.bandarKembar.push(id); hubAB(id, 2); if (typeof negeriB === "function") negeriB().pertumbuhan = clamp(negeriB().pertumbuhan + 0.1, -5, 12);
  log(`🏙️ Bandar utama ${S.kerusi.nnama} menandatangani perjanjian bandar kembar dengan sebuah bandar di ${negAB(id).nama}.`, "baik"); simpan(); render();
}
const PROJEK_SEMPADAN = [
  { id: "koridor", nama: "Zon ekonomi khas rentas sempadan", kos: 80000 },
  { id: "jambatan", nama: "Jambatan / laluan kereta api rentas sempadan baharu", kos: 120000 },
  { id: "feri", nama: "Perkhidmatan feri & kompleks imigresen bersepadu", kos: 40000 },
];
function projekSempadanAB(pid) {
  if (!S.mb) return;
  const p = PROJEK_SEMPADAN.find((x) => x.id === pid);
  if (sejukLagi("sempadan_" + pid, 52)) return render();
  if (!bayar(p.kos, "sendiri")) return render();
  const jiran = NEGARA_AB.filter((n) => n.tag.includes("sempadan")); const n = pick(jiran);
  hubAB(n.id, 3); kesanSemua(0.2); if (typeof negeriB === "function") negeriB().pertumbuhan = clamp(negeriB().pertumbuhan + 0.3, -5, 12);
  rekodAB(`${p.nama} dengan ${n.nama} dimulakan (negeri ${S.kerusi.nnama})`);
  log(`🌉 ${p.nama} bersama ${n.nama} dimulakan; peluang pekerjaan baharu untuk rakyat negeri.`, "baik penting"); simpan(); render();
}

// ---------- 150, 167, 197, 207, 208: Inisiatif imej ----------
const INISIATIF_AB = [
  { id: "bantuan", ikon: "📦", nama: "Bantuan kemanusiaan antarabangsa", kos: 50000, cd: 13, k: () => { NEGARA_AB.filter((n) => n.tag.includes("islam")).forEach((n) => hubAB(n.id, 2)); ab().bantuan++; kesanKaum(null, { melayu: 0.15, cina: 0.03, india: 0.03 }); } },
  { id: "temasya", ikon: "🏅", nama: "Bida tuan rumah temasya sukan serantau", kos: 100000, cd: 104, k: () => { NEGARA_AB.filter((n) => n.blok === "ASEAN").forEach((n) => hubAB(n.id, 2)); kesanSemua(0.2); ab().fdi += 800; } },
  { id: "budaya", ikon: "🎬", nama: "Promosi kuasa lembut: filem, makanan & seni", kos: 30000, cd: 26, k: () => { hubAB(pick(NEGARA_AB).id, 3); ab().fdi += 200; _vir(1); } },
  { id: "pameran", ikon: "🏢", nama: "Tuan rumah pameran & persidangan antarabangsa", kos: 60000, cd: 52, k: () => { ab().fdi += rint(800, 2500); xp("ekonomi", 5); } },
  { id: "angkasa", ikon: "🛰️", nama: "Program satelit & pertukaran saintis", kos: 80000, cd: 104, k: () => { hubAB("JP", 2); hubAB("KR", 2); xp("teknologi", 8); tambahPengaruh(1); } },
  { id: "halal", ikon: "🥘", nama: "Promosi hab halal & eksport produk tempatan", kos: 25000, cd: 26, k: () => { NEGARA_AB.filter((n) => n.tag.includes("islam")).forEach((n) => hubAB(n.id, 1)); ab().fdi += 400; } },
  { id: "pusatData", ikon: "🖥️", nama: "Tarik pelaburan pusat data & semikonduktor", kos: 40000, cd: 52, k: () => { const fdi = rint(1000, 5000); ab().fdi += fdi; if (Math.random() < 0.4) { kesanSemua(-0.05); log("💧 Penduduk bimbang penggunaan air & tenaga oleh pusat data baharu.", "buruk"); } } },
  { id: "biasiswa", ikon: "🎓", nama: "Biasiswa & pertukaran pelajar antarabangsa", kos: 30000, cd: 26, k: () => { hubAB("GB", 2); hubAB("AU", 2); kesanSemua(0.08); } },
];
function inisiatifAB(id) {
  const a = INISIATIF_AB.find((x) => x.id === id); if (!a) return;
  if (!kerajaanPusatSaya() && !S.mb) return toast("Hanya Menteri/PM atau MB.");
  if (sejukLagi("inis_" + id, a.cd)) return render();
  if (!bayar(a.kos, "sendiri")) return render();
  a.k(); xp("antarabangsa", 5); rekodAB(a.nama);
  log(`${a.ikon} ${a.nama} dilaksanakan.`, "baik"); simpan(); render();
}

// ---------- 185, 199, 205, 212: Peristiwa peribadi pintar ----------
function peristiwaPeribadiAB() {
  const A = ab();
  // kedutaan melobi (185)
  if (S.adun && A.peribadi > 20 && Math.random() < 0.02) {
    const n = pick(NEGARA_AB.filter((x) => x.tag.includes("kuasa") || x.tag.includes("pelabur")));
    modal("🎌 Lobi Kedutaan Asing", `<p>Seorang diplomat kanan ${esc(n.nama)} menawarkan "lawatan sambil belajar" percuma dan meminta anda menyokong pendirian negaranya dalam isu serantau.</p>`, [
      ["Terima lawatan", () => { hubAB(n.id, 4); A.peribadi += 4; if (Math.random() < 0.35) { _int(-3); _vir(-2); log(`📰 Media mendedahkan lawatan tajaan kedutaan ${n.nama}; anda dituduh terdedah kepada campur tangan asing.`, "buruk penting"); } else log(`🎌 Lawatan tajaan ${n.nama} meluaskan rangkaian anda.`, "baik"); simpan(); render(); }],
      ["Tolak dengan sopan", () => { _int(0.5); log("🎌 Anda menolak tawaran lobi kedutaan asing."); simpan(); render(); }],
    ]);
  }
  // pasport diplomatik (212)
  if ((kerajaanPusatSaya() || S.mb) && Math.random() < 0.006) {
    modal("🛂 Pasport Diplomatik", `<p>Seorang ahli keluarga anda meminta anda menggunakan keistimewaan pasport diplomatik untuk urusan peribadi di luar negara.</p>`, [
      ["Benarkan", () => { if (Math.random() < 0.5) { _int(-4); _vir(-3); log("📰 Skandal: keistimewaan diplomatik disalah guna oleh keluarga anda.", "buruk penting"); } simpan(); render(); }],
      ["Tolak", () => { _int(0.5); simpan(); render(); }],
    ]);
  }
}

// ---------- Mingguan & laporan tahunan (198) ----------
function abMingguan() {
  const A = ab(), t = tarikh();
  // hubungan menghampiri asas perlahan; perjanjian menyokong
  NEGARA_AB.forEach((n) => { const sasar = n.hub + A.perjanjian.filter((p) => p.neg === n.id).length * 3 + (A.duta[n.id] && !A.duta[n.id].politik ? 2 : 0); A.hub[n.id] = clamp(A.hub[n.id] + (sasar - A.hub[n.id]) * 0.01, 0, 100); });
  // persaingan kuasa besar (155)
  if (Math.random() < 0.03) { const ab2 = Math.random() < 0.5 ? ["CN", "US"] : ["US", "CN"]; if (A.berkecuali < 40) hubAB(ab2[0], -1); }
  // krisis: jana & tamat
  if (Math.random() < 0.06 + (100 - purataHubAB()) / 1500) janaKrisisAB();
  A.krisis = A.krisis.filter((k) => {
    if (S.minggu < k.akhir) return true;
    hubAB(k.neg, -2);
    if (kerajaanPusatSaya()) { kesanSemua(-0.1); log(`🌏 Krisis "${k.tajuk}" dibiarkan tanpa tindakan; kerajaan dikritik.`, "buruk"); }
    return false;
  });
  // ekonomi global (149, 161, 162): FDI, ringgit
  const I = indeksAB();
  A.fdi += Math.max(0, (I.dayaSaing + I.niaga - 100) * 2 + rnd(-20, 40));
  A.ringgit = clamp(A.ringgit + rnd(-0.03, 0.03) + (kestabilanAB() < 40 ? 0.01 : -0.002), 3.6, 5.5);
  if (typeof negara === "function" && t.bulan !== tarikh(S.minggu - 1).bulan) negara().pertumbuhan = clamp(negara().pertumbuhan + (A.fdi > 5000 ? 0.05 : 0) + (A.ringgit > 4.8 ? -0.03 : 0), -5, 10);
  // hubungan peribadi menyusut perlahan
  A.peribadi = clamp(A.peribadi - 0.05, 0, 100);
  peristiwaPeribadiAB();
  // laporan tahunan
  if (t.bulan === 12 && A.laporanTahun !== t.tahun) {
    A.laporanTahun = t.tahun;
    const naik = NEGARA_AB.slice().sort((a, b) => (A.hub[b.id] - b.hub) - (A.hub[a.id] - a.hub))[0], turun = NEGARA_AB.slice().sort((a, b) => (A.hub[a.id] - a.hub) - (A.hub[b.id] - b.hub))[0];
    const pj = A.perjanjian.filter((p) => tarikh(p.w).tahun === t.tahun).length;
    beritaBaru?.({ sek: "politik", jenis: "neutral", pemain: 0, tajuk: `Laporan Hubungan Luar ${t.tahun}: ${pj} perjanjian baharu, FDI RM${Math.round(A.fdi)} juta; hubungan terbaik dengan ${naik.nama}, paling tegang dengan ${turun.nama}` });
    A.fdi = Math.round(A.fdi * 0.3);
  }
}
function vAntarabangsa() {
  const A = ab(), I = indeksAB(), kerajaan = kerajaanPusatSaya();
  const blok = [...new Set(NEGARA_AB.map((n) => n.blok))];
  let h = `<section class="kad"><h2>🌏 Hubungan Antarabangsa</h2><p class="kecil">Nama negara sebenar; semua pemimpin, diplomat & peristiwa adalah rekaan. ${kerajaan ? "Sebagai anggota Kabinet, anda boleh membuat lawatan rasmi & merunding perjanjian." : S.mb ? "Sebagai MB, anda boleh membuat lawatan pelaburan negeri, bandar kembar & projek rentas sempadan." : "Bina hubungan antarabangsa peribadi melalui forum, resepsi & parti saudara."}</p>
    <div class="baris-s"><span>Hubungan antarabangsa peribadi</span><b>${A.peribadi.toFixed(0)}</b></div>${bar(A.peribadi, "#2471a3")}
    <div class="baris-s"><span>Ringgit / USD</span><b>${A.ringgit.toFixed(2)}</b></div>
    <div class="baris-s"><span>Pelaburan asing (FDI) tahun ini</span><b>RM${Math.round(A.fdi).toLocaleString()} juta</b></div>
    <div class="baris-s"><span>Penarafan kredit negara</span><b>${esc(I.rating)}</b></div>
    <div class="baris-s"><span>Kedudukan pasport</span><b>#${A.pasport}</b></div>
    <div class="baris-s"><span>Kuota haji</span><b>${A.haji.toLocaleString()}</b></div>
    <div class="baris-s"><span>Dasar kuasa besar</span><b>${A.berkecuali >= 50 ? "Berkecuali / seimbang" : "Condong memihak"}</b></div></section>
    <section class="kad"><h3>📊 Indeks Antarabangsa</h3>${[["Daya saing", I.dayaSaing], ["Persepsi integriti (rasuah)", I.rasuah], ["Kebebasan media", I.media], ["Kemudahan berniaga", I.niaga]].map(([k, v]) => `<div class="baris-s"><span>${k}</span><b>${v}</b></div>${bar(v, v < 45 ? "#c0392b" : "#1e8449")}`).join("")}<p class="kecil">Dijana daripada integriti, kestabilan, hubungan luar & birokrasi semasa; mempengaruhi aliran FDI.</p></section>`;
  h += kadKrisisAB();
  h += `<section class="kad"><h3>🗺️ Meter Hubungan</h3>${blok.map((b) => `<p class="kecil"><b>${esc(b)}</b></p>${NEGARA_AB.filter((n) => n.blok === b).map((n) => `<div class="baris-s"><span>${esc(n.nama)} <span class="kecil">· ${esc(A.pemimpin[n.id])} · dagangan RM${n.dag} bilion${A.duta[n.id] ? ` · duta: ${esc(A.duta[n.id].nama)}` : ""}</span></span><span><b>${A.hub[n.id].toFixed(0)}</b> <button class="kecil kedua" onclick="lawatanAB('${n.id}')" ${bakiCd("lawatAB", kerajaan ? 6 : 10) ? "disabled" : ""}>✈️</button>${kerajaan || S.mb ? `<button class="kecil kedua" onclick="terimaLawatanAB('${n.id}')" ${bakiCd("terimaAB", 8) ? "disabled" : ""}>🛬</button>` : ""}${S.mb && !A.bandarKembar.includes(n.id) ? `<button class="kecil kedua" onclick="bandarKembarAB('${n.id}')" ${bakiCd("kembar", 26) ? "disabled" : ""}>🏙️</button>` : ""}${(kabinet?.() === "pm" || S.kabinet?.kem?.some?.((k) => /Luar/.test(k))) ? `<button class="kecil kedua" onclick="lantikDutaAB('${n.id}', false)">🎌</button>` : ""}</span></div>`).join("")}`).join("")}
    <p class="kecil">✈️ lawatan · 🛬 terima lawatan · 🏙️ bandar kembar (MB) · 🎌 lantik duta kerjaya (PM/Menteri Luar)</p></section>`;
  h += kadRundingAB();
  h += `<section class="kad"><h3>🧳 Hubungan Peribadi</h3>${AKSI_PERIBADI_AB.filter((a) => !a.syarat || a.syarat()).map((a) => `<div class="baris-s"><span>${a.ikon} ${esc(a.nama)}${a.kos ? ` <span class="kecil">· ${RM(a.kos)}</span>` : ""}</span><button class="kecil kedua" onclick="aksiPeribadiAB('${a.id}')" ${bakiCd("abp_" + a.id, a.cd) ? "disabled" : ""}>${labelCd("abp_" + a.id, a.cd) || "Buat"}</button></div>`).join("")}</section>`;
  if (kerajaan || S.mb) h += `<section class="kad"><h3>✨ Inisiatif Antarabangsa</h3>${INISIATIF_AB.map((a) => `<div class="baris-s"><span>${a.ikon} ${esc(a.nama)} <span class="kecil">· ${RM(a.kos)}</span></span><button class="kecil kedua" onclick="inisiatifAB('${a.id}')" ${bakiCd("inis_" + a.id, a.cd) ? "disabled" : ""}>${labelCd("inis_" + a.id, a.cd) || "Laksana"}</button></div>`).join("")}</section>`;
  if (S.mb) h += `<section class="kad"><h3>🌉 Projek Rentas Sempadan (Negeri)</h3>${PROJEK_SEMPADAN.map((p) => `<div class="baris-s"><span>${esc(p.nama)} <span class="kecil">· ${RM(p.kos)}</span></span><button class="kecil kedua" onclick="projekSempadanAB('${p.id}')" ${bakiCd("sempadan_" + p.id, 52) ? "disabled" : ""}>Mula</button></div>`).join("")}</section>`;
  h += `<section class="kad"><h3>🌐 Organisasi Antarabangsa</h3>${kerajaan ? `<div class="baris"><button class="kecil" onclick="sidangKemuncakAB()" ${bakiCd("sidangAB", 26) ? "disabled" : ""}>${pengerusiASEAN() ? "👑 Tuan rumah Sidang Kemuncak ASEAN (RM50,000)" : "🌐 Hadiri Sidang Kemuncak ASEAN"}</button><button class="kecil kedua" onclick="misiPengamanAB()" ${bakiCd("pengaman", 52) ? "disabled" : ""}>🪖 Misi pengaman PBB</button><button class="kecil kedua" onclick="kuotaHajiAB()" ${bakiCd("haji", 52) ? "disabled" : ""}>🕋 Runding kuota haji (OIC)</button></div>` : ""}
    ${ORG_AB.map((o) => `<div class="baris-s"><span>${esc(o.nama)}${A.organisasi[o.id] ? ` <span class="kecil">· anda: ${esc(A.organisasi[o.id].jaw)}</span>` : ""}</span>${A.organisasi[o.id] ? "" : `<button class="kecil kedua" onclick="calonOrgAB('${o.id}')" ${bakiCd("org_" + o.id, 52) ? "disabled" : ""}>Calonkan diri (RM30,000)</button>`}</div>`).join("")}</section>`;
  if (A.rekod.length) h += `<section class="kad"><h3>🗒️ Rekod Hubungan Luar</h3>${A.rekod.slice(0, 12).map((r) => `<div class="baris-s"><span class="kecil">${tarikh(r.w).teks}</span><span>${esc(r.t)}</span></div>`).join("")}</section>`;
  return h;
}
// ---------- Cangkuk ----------
{
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__antarabangsa(...a) {
    if (!S || S.tamat || _kiraJalan) return _ms.apply(this, a);
    const w = S.minggu; const r = _ms.apply(this, a);
    if (S && S.minggu !== w && !S.tamat) abMingguan();
    return r;
  };
  const _vk = vKerajaan;
  vKerajaan = function vKerajaan__antarabangsa() {
    const _st = subTab;
    subTab = function subTab__antarabangsa(k, L) {
      if (k !== "kerajaan") return _st.call(this, k, L);
      const i = L.findIndex((x) => x[0] === "tadbir"), pos = i >= 0 ? i + 1 : Math.min(4, L.length);
      const n = ab().krisis.length;
      return _st.call(this, k, [...L.slice(0, pos), ["antarabangsa", `🌏 Antarabangsa${n ? ` (${n})` : ""}`, vAntarabangsa], ...L.slice(pos)]);
    };
    try { return _vk.apply(this, arguments); } finally { subTab = _st; }
  };
}
