// ============================================================
// FASA 12 (perkara 6 & 45)
// 6.  +30–50% kandungan: cara cari dana (10 → 15), aktiviti ADUN (25 → 36) & Ahli Parlimen (25 → 36):
//     khidmat kawasan / Pusat Khidmat, kerja dewan, penyokong kerajaan, pembangkang.
// 45. Optimum telefon: simpanan diringkaskan (log, akaun, berita & rekod dipangkas) supaya simpan/muat lebih pantas.
// ============================================================
{
  const sk = (v) => kesanSemua(v), vir = (v) => (S.viral = clamp(S.viral + v, -50, 50)), integ = (v) => (S.integ = clamp(S.integ + v, 0, 100));
  const lemah = (v) => { const i = DM.map((_, i) => i).sort((a, b) => sok(a) - sok(b))[0]; if (i != null) S.bonus[i] += v; };

  // ---------- Cari dana (+5) ----------
  AKTIVITI_DANA.push(
    { id: "bazarAmal", ikon: "🛍️", nama: "Bazar amal & jualan gerai sumbangan", kos: 5000, cd: 10, skill: "usahawan", teks: "Sewa gerai & jualan barangan derma", hasil: () => 12000 + S.ahli * 4 + lvl("usahawan") * 2500, sok: 0.08 },
    { id: "golfAmal", ikon: "⛳", nama: "Kejohanan golf amal korporat", kos: 20000, cd: 20, skill: "rangkaian", teks: "Penaja korporat; perlu rangkaian kuat", hasil: () => 45000 + lvl("rangkaian") * 6000 + S.pengaruh * 400, pengaruh: 1 },
    { id: "lelongan", ikon: "🔨", nama: "Malam lelongan barangan tokoh", kos: 10000, cd: 16, skill: "pr", teks: "Barangan bertandatangan tokoh dilelong", hasil: () => 25000 + Math.max(0, S.viral) * 1200 + lvl("pr") * 2000, viral: 1 },
    { id: "derma1Ringgit", ikon: "🪙", nama: "Kempen derma RM1 dalam talian", kos: 2000, cd: 8, skill: "media", teks: "Derma kecil daripada ramai penyokong", hasil: () => 6000 + (S.medsos?.pengikut || 2000) * 0.8 + lvl("media") * 1500, viral: 0.5 },
    { id: "jamuanMakan", ikon: "🍛", nama: "Jamuan makan malam meja tajaan", kos: 12000, cd: 12, skill: "protokol", teks: "Meja tajaan usahawan & penyokong", hasil: () => 28000 + S.ahli * 5 + lvl("protokol") * 2500, pengaruh: 0.8 },
  );

  // ---------- ADUN (+11) ----------
  AKT_ADUN.push(
    { id: "kaunterBantuan", kat: "kawasan", ikon: "📝", nama: "Kaunter bantuan permohonan bantuan negeri", kos: 1500, cd: 3, sk: "pentadbiran", teks: "Sokongan & XP Pentadbiran", k: (m) => { sk(0.08 * m); xp("pentadbiran", 4); } },
    { id: "kelasTuisyen", kat: "kawasan", ikon: "📚", nama: "Kelas tuisyen percuma calon SPM", kos: 6000, cd: 8, sk: "pendidikan", teks: "Sokongan keluarga muda & belia", k: (m) => { sk(0.12 * m); if (typeof lapis === "function") lapis().belia.sok += 0.5; } },
    { id: "pasarRakyat", kat: "kawasan", ikon: "🧺", nama: "Jualan murah keperluan asas", kos: 8000, cd: 6, sk: "kebajikan", teks: "Sokongan B40 naik", k: (m) => { sk(0.16 * m); } },
    { id: "programSukan", kat: "kawasan", ikon: "⚽", nama: "Liga sukan antara kampung", kos: 5000, cd: 8, sk: "belia", teks: "Belia & jentera", k: (m) => { sk(0.08 * m); S.jentera = clamp(S.jentera + 0.2, 0, 10); } },
    { id: "bantuanBencana", kat: "kawasan", ikon: "🆘", nama: "Pasukan sukarelawan bencana DUN", kos: 4000, cd: 6, sk: "sukarelawan", teks: "DM paling lemah & integriti", k: (m) => { lemah(0.6 * m); integ(0.2); } },
    { id: "kertasDasar", kat: "dewan", ikon: "📑", nama: "Kemukakan kertas cadangan dasar kepada Speaker", kos: 0, cd: 10, sk: "pentadbiran", teks: "Pengaruh & XP Analisis Dasar", k: (m) => { tambahPengaruh(0.4 * m); xp("analisisDasar", 6); } },
    { id: "jawatankuasaPilihan", kat: "dewan", ikon: "🔍", nama: "Sertai jawatankuasa pilihan khas DUN", kos: 0, cd: 12, sk: "undang", teks: "Integriti & pengaruh", k: (m) => { integ(0.5); tambahPengaruh(0.3 * m); } },
    { id: "programKerajaan", kat: "kerajaan", sy: "kerajaan", ikon: "🎪", nama: "Bawa program Kerajaan Negeri ke DUN", kos: 3000, cd: 8, sk: "protokol", teks: "Sokongan semua DM", k: (m) => { sk(0.18 * m); } },
    { id: "promosiDasar", kat: "kerajaan", sy: "kerajaan", ikon: "📣", nama: "Jelajah penerangan dasar kerajaan negeri", kos: 2500, cd: 6, sk: "pidato", teks: "Sokongan & pengaruh dalam kerajaan", k: (m) => { sk(0.1 * m); tambahPengaruh(0.3); } },
    { id: "bukuJingga", kat: "pembangkang", sy: "pembangkang", ikon: "📕", nama: "Terbit laporan prestasi kerajaan negeri (versi pembangkang)", kos: 4000, cd: 12, sk: "penulisan", teks: "Tular & pengaruh", k: (m) => { vir(1.5 * m); tambahPengaruh(0.4); } },
    { id: "pantauProjek", kat: "pembangkang", sy: "pembangkang", ikon: "🔦", nama: "Pantau & dedah projek kerajaan lewat", kos: 2000, cd: 8, sk: "risikan", teks: "Tular & integriti", k: (m) => { vir(1 * m); integ(0.3); } },
  );

  // ---------- Ahli Parlimen (+11) ----------
  AKT_MP.push(
    { id: "klinikCukai", kat: "kawasan", ikon: "🧾", nama: "Klinik cukai & bantuan e-filing percuma", kos: 2500, cd: 6, sk: "kewangan", teks: "Sokongan pengundi bandar", k: (m) => { sk(0.1 * m); } },
    { id: "kerjayaFair", kat: "kawasan", ikon: "💼", nama: "Karnival kerjaya & latihan semula", kos: 10000, cd: 10, sk: "pekerja", teks: "Belia & pengundi luar", k: (m) => { sk(0.15 * m); if (typeof lapis === "function") { lapis().belia.sok += 0.8; lapis().luar.sok += 0.5; } } },
    { id: "skimRumah", kat: "kawasan", ikon: "🏠", nama: "Kaunter pendaftaran rumah mampu milik", kos: 3000, cd: 6, sk: "perancangan", teks: "Sokongan keluarga muda", k: (m) => { sk(0.1 * m); } },
    { id: "programOKU", kat: "kawasan", ikon: "♿", nama: "Hari OKU & agihan alat bantuan", kos: 6000, cd: 10, sk: "kebajikan", teks: "DM paling lemah & integriti", k: (m) => { lemah(0.8 * m); integ(0.2); } },
    { id: "jelajahDigital", kat: "kawasan", ikon: "💻", nama: "Bengkel celik digital warga emas", kos: 4000, cd: 8, sk: "teknologi", teks: "Warga emas & sokongan", k: (m) => { sk(0.08 * m); if (typeof lapis === "function") lapis().emas.sok += 0.6; } },
    { id: "ucapanPerbahasan", kat: "dewan", ikon: "🎙️", nama: "Ucapan perbahasan RMK & dasar nasional", kos: 0, cd: 12, sk: "pidato", teks: "Pengaruh & tular", k: (m) => { tambahPengaruh(0.6 * m); vir(0.8); } },
    { id: "kaukusRentas", kat: "dewan", ikon: "🤝", nama: "Sertai kaukus rentas parti (isu belia / alam)", kos: 0, cd: 12, sk: "rundingan", teks: "Integriti & XP Rundingan", k: (m) => { integ(0.4); xp("rundingan", 6); } },
    { id: "promosiBajet", kat: "kerajaan", sy: "kerajaan", ikon: "📊", nama: "Jelajah penerangan Belanjawan", kos: 3000, cd: 8, sk: "ekonomi", teks: "Sokongan semua DM", k: (m) => { sk(0.15 * m); } },
    { id: "lawatanKementerian", kat: "kerajaan", sy: "kerajaan", ikon: "🏛️", nama: "Bawa wakil kawasan bertemu kementerian", kos: 2000, cd: 8, sk: "rangkaian", teks: "Sokongan & pengaruh", k: (m) => { sk(0.1 * m); tambahPengaruh(0.3); } },
    { id: "kabinetBayangan", kat: "pembangkang", sy: "pembangkang", ikon: "🕶️", nama: "Bentang belanjawan alternatif pembangkang", kos: 5000, cd: 26, sk: "ekonomi", teks: "Pengaruh & tular besar", k: (m) => { tambahPengaruh(1 * m); vir(2); } },
    { id: "forumRakyat", kat: "pembangkang", sy: "pembangkang", ikon: "🗣️", nama: "Forum rakyat isu kos sara hidup", kos: 3000, cd: 6, sk: "debat", teks: "Sokongan & tular", k: (m) => { sk(0.1 * m); vir(1); } },
  );

  // ---------- 45: Simpanan ringkas ----------
  const PANGKAS = [["log", 300], ["akaun", 400], ["berita", 120]];
  const _sp = simpan;
  simpan = function simpan__tambahan2() {
    if (!S) return _sp.apply(this, arguments);
    // Hanya salinan yang disimpan dipangkas; data dalam memori kekal (kiraan log baharu bergantung padanya)
    const asal = {};
    PANGKAS.forEach(([k, n]) => { if (Array.isArray(S[k]) && S[k].length > n) { asal[k] = S[k]; S[k] = S[k].slice(0, n); } });
    try { return _sp.apply(this, arguments); } finally { Object.assign(S, asal); }
  };
}
