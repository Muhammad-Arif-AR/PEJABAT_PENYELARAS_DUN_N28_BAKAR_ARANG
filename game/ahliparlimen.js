// ============================================================
// AHLI PARLIMEN: isu khas peringkat Parlimen & aktiviti Ahli Parlimen
// - Isu khas (jalan persekutuan, projek tergendala, kehadiran Dewan, peruntukan pembangkang ...)
//   muncul tambahan apabila pemain ialah Ahli Parlimen. Pilihan "kerajaan"/"pembangkang" ikut Kerajaan Persekutuan.
// - Aktiviti Ahli Parlimen (Kerajaan → 🏛️ Parlimen): khidmat kawasan, kerja Dewan (usul tergempar,
//   RUU persendirian, JPK, PAC, kaukus), aktiviti khas penyokong kerajaan & pembangkang.
// Semua isu & watak ialah rekaan / generik.
// ============================================================
const _km = (m, c, i) => ({ melayu: m, cina: c, india: i });
const ISU_MP = [
  { k: "Infrastruktur", t: "Jalan persekutuan di {kawasan} berlubang teruk, kemalangan meningkat", p: [
    { t: "Desak JKR & Kementerian Kerja Raya baiki segera", kos: 0, kesan: _km(1.5, 1.5, 1.5), vir: 1 },
    { t: "Tampal sementara guna peruntukan Ahli Parlimen", kos: 15000, kesan: _km(3, 3, 3) },
    { t: "Bangkitkan dalam sesi soal jawab Dewan Rakyat", kos: 0, kesan: _km(2, 2, 2), xp: "debat" },
    { t: "Diam", kos: 0, kesan: _km(-2, -2, -2) }] },
  { k: "Pendidikan", t: "Projek sekolah baharu di {kawasan} tergendala 3 tahun", p: [
    { t: "Lawat tapak & desak kontraktor disenarai hitam", kos: 1000, kesan: _km(2, 2, 2), vir: 1 },
    { t: "Rundingan dengan Kementerian Pendidikan untuk kontraktor baharu", kos: 0, kesan: _km(2.5, 2.5, 2.5), cond: "kerajaan", xp: "rundingan" },
    { t: "Dedahkan kegagalan kerajaan dalam sidang media", kos: 0, kesan: _km(2, 2, 2), cond: "pembangkang", vir: 2 },
    { t: "Diam", kos: 0, kesan: _km(-2, -1.5, -1.5) }] },
  { k: "Bencana", t: "Penduduk desak Ahli Parlimen bangkit isu banjir kilat di Dewan Rakyat", p: [
    { t: "Kemuka usul tergempar mengenai banjir", kos: 0, kesan: _km(2.5, 2.5, 2.5), xp: "debat", vir: 1 },
    { t: "Agih bantuan & bot penyelamat", kos: 12000, kesan: _km(3.5, 3, 3) },
    { t: "Diam", kos: 0, kesan: _km(-2.5, -2.5, -2.5) }] },
  { k: "Politik", t: "Tular: Ahli Parlimen {kawasan} dituduh jarang hadir sidang Dewan", p: [
    { t: "Tunjuk rekod kehadiran & ucapan di Dewan", kos: 0, kesan: _km(1.5, 1.5, 1.5), vir: 1.5, xp: "media" },
    { t: "Saman fitnah penyebar", kos: 20000, kesan: _km(0.5, 0.5, 0.5), vir: -1 },
    { t: "Abaikan", kos: 0, kesan: _km(-1.5, -1.5, -1.5), vir: -2 }] },
  { k: "Politik", t: "Rakyat tuntut penjelasan undian anda dalam RUU kontroversi", p: [
    { t: "Adakan townhall terangkan pendirian", kos: 3000, kesan: _km(2, 2, 2), xp: "pidato" },
    { t: "Kenyataan bertulis di media sosial", kos: 0, kesan: _km(1, 1, 1), vir: 0.5 },
    { t: "Salahkan arahan whip parti", kos: 0, kesan: _km(0.5, 0.5, 0.5), pengaruh: -1 },
    { t: "Diam", kos: 0, kesan: _km(-1.5, -1.5, -1.5) }] },
  { k: "Kesihatan", t: "Hospital persekutuan di {negeri} kekurangan doktor pakar", p: [
    { t: "Bawa isu ke Menteri Kesihatan", kos: 0, kesan: _km(2, 2, 2), cond: "kerajaan" },
    { t: "Bangkit di Dewan & desak peruntukan tambahan", kos: 0, kesan: _km(2, 2, 2), cond: "pembangkang", vir: 1.5 },
    { t: "Taja klinik pakar bergerak", kos: 15000, kesan: _km(3, 3, 3) },
    { t: "Diam", kos: 0, kesan: _km(-2, -2, -2) }] },
  { k: "Ekonomi", t: "Graduan menganggur di {kawasan} desak program pekerjaan persekutuan", p: [
    { t: "Anjur karnival kerjaya bersama syarikat", kos: 8000, kesan: _km(3, 3, 3), xp: "belia" },
    { t: "Sesi padanan kerja dengan agensi persekutuan", kos: 2000, kesan: _km(2, 2, 2), cond: "kerajaan" },
    { t: "Diam", kos: 0, kesan: _km(-1.5, -1.5, -1.5) }] },
  { k: "Ekonomi", t: "Peneroka rancangan tanah di {kawasan} tuntut penyelesaian hutang", p: [
    { t: "Bawa wakil peneroka jumpa agensi berkaitan", kos: 2000, kesan: _km(3, 0, 0.5), xp: "rundingan" },
    { t: "Sokong tuntutan penghapusan hutang secara terbuka", kos: 0, kesan: _km(2.5, 0, 0), vir: 1, cond: "pembangkang" },
    { t: "Diam", kos: 0, kesan: _km(-2.5, 0, 0) }] },
  { k: "Ekonomi", t: "Pemandu e-hailing & penghantar makanan bantah komisen platform", p: [
    { t: "Bawa memorandum ke Kementerian Pengangkutan", kos: 500, kesan: _km(2, 1.5, 2) },
    { t: "Sokong RUU perlindungan pekerja gig di Dewan", kos: 0, kesan: _km(2, 2, 2), xp: "debat" },
    { t: "Diam", kos: 0, kesan: _km(-1.5, -1, -1.5) }] },
  { k: "Infrastruktur", t: "Projek lebuh raya ambil tanah penduduk {kawasan}, pampasan dikatakan rendah", p: [
    { t: "Wakili penduduk tuntut pampasan adil", kos: 3000, kesan: _km(2.5, 2.5, 2.5), xp: "undang" },
    { t: "Pertahankan projek demi pembangunan", kos: 0, kesan: _km(-1, -0.5, -1), cond: "kerajaan", pengaruh: 1 },
    { t: "Diam", kos: 0, kesan: _km(-2, -2, -2) }] },
  { k: "Keselamatan", t: "Warga emas {kawasan} ditipu sindiket panggilan palsu", p: [
    { t: "Program kesedaran bersama polis & bank", kos: 3000, kesan: _km(2, 2.5, 2), xp: "keselamatan" },
    { t: "Desak RUU keselamatan dalam talian dipercepat", kos: 0, kesan: _km(1.5, 1.5, 1.5), vir: 0.5 },
    { t: "Diam", kos: 0, kesan: _km(-1.5, -2, -1.5) }] },
  { k: "Pendidikan", t: "Pelajar dari {kawasan} gagal dapat pinjaman pendidikan tinggi", p: [
    { t: "Tubuh tabung biasiswa Ahli Parlimen", kos: 20000, kesan: _km(3, 3, 3) },
    { t: "Rayu kepada perbadanan pinjaman bagi pihak pelajar", kos: 0, kesan: _km(1.5, 1.5, 1.5) },
    { t: "Diam", kos: 0, kesan: _km(-1.5, -1.5, -1.5) }] },
  { k: "Keselamatan", t: "Bot asing ceroboh perairan, nelayan {kawasan} terjejas", p: [
    { t: "Desak Maritim & TLDM tambah rondaan", kos: 0, kesan: _km(2, 1, 1), vir: 1 },
    { t: "Bantu nelayan baiki pukat & bot", kos: 8000, kesan: _km(3, 1.5, 1.5) },
    { t: "Diam", kos: 0, kesan: _km(-2, -1, -1) }] },
  { k: "Keselamatan", t: "Penduduk minta balai polis & balai bomba baharu di {kawasan}", p: [
    { t: "Mohon projek melalui kementerian", kos: 0, kesan: _km(2, 2, 2), cond: "kerajaan" },
    { t: "Kumpul tandatangan & bentang petisyen di Parlimen", kos: 1000, kesan: _km(2, 2, 2), vir: 1 },
    { t: "Diam", kos: 0, kesan: _km(-1.5, -1.5, -1.5) }] },
  { k: "Politik", t: "Cadangan persempadanan semula bahagikan {kawasan} kepada dua Parlimen", p: [
    { t: "Hantar bantahan rasmi kepada SPR", kos: 2000, kesan: _km(1.5, 1.5, 1.5), xp: "pengundi" },
    { t: "Sokong, kawasan terlalu besar", kos: 0, kesan: _km(0.5, 0.5, 0.5) },
    { t: "Diam", kos: 0, kesan: _km(-0.5, -0.5, -0.5) }] },
  { k: "Politik", t: "Peruntukan Ahli Parlimen pembangkang dipotong, projek kawasan terbengkalai", syarat: "pembangkang", p: [
    { t: "Kempen media 'peruntukan sama rata'", kos: 0, kesan: _km(2, 2, 2), vir: 2 },
    { t: "Biaya projek guna dana sendiri & sumbangan", kos: 20000, kesan: _km(3, 3, 3) },
    { t: "Diam", kos: 0, kesan: _km(-2, -2, -2) }] },
  { k: "Politik", t: "Penduduk kecewa kerana projek dijanjikan kerajaan belum bermula", syarat: "kerajaan", p: [
    { t: "Lobi kementerian supaya projek dipercepat", kos: 0, kesan: _km(2, 2, 2), xp: "rundingan" },
    { t: "Kongsi jadual pelaksanaan secara telus", kos: 0, kesan: _km(1, 1, 1), integ: 0.5 },
    { t: "Diam", kos: 0, kesan: _km(-2, -2, -2) }] },
  { k: "Agama", t: "Kenyataan rakan sekutu di Dewan Rakyat sentuh sensitiviti agama & kaum", p: [
    { t: "Tegur secara terbuka & pertahankan perpaduan", kos: 0, kesan: _km(0.5, 2, 2), pengaruh: -0.5 },
    { t: "Pertahankan rakan sekutu", kos: 0, kesan: _km(1, -1.5, -1.5), pengaruh: 0.5 },
    { t: "Diam & fokus isu kawasan", kos: 0, kesan: _km(0, -0.5, -0.5) }] },
  { k: "Ekonomi", t: "Harga tiket bas ekspres & kereta api naik menjelang cuti perayaan", p: [
    { t: "Sediakan bas percuma balik kampung", kos: 12000, kesan: _km(3, 2, 3) },
    { t: "Desak kawalan harga tiket", kos: 0, kesan: _km(1.5, 1.5, 1.5), vir: 1 },
    { t: "Diam", kos: 0, kesan: _km(-1.5, -1.5, -1.5) }] },
];
function isuMPBaru() {
  const L = isuL(); if (L.length >= MAKS_ISU + 1) return; // Ahli Parlimen boleh ada satu isu tambahan
  const kp = kerajaanPusatKita();
  const C = ISU_MP.filter((x) => (!x.syarat || (x.syarat === "kerajaan") === kp) && !L.some((y) => y.t === isi(x.t)));
  if (!C.length) return;
  const x = C[rint(0, C.length - 1)];
  L.push({ k: x.k, t: isi(x.t), p: x.p.filter((p) => !p.cond || (p.cond === "kerajaan") === kp).map((p) => ({ ...p, t: isi(p.t) })), w: S.minggu, mp: 1 });
  log(`🏛️ Isu peringkat Parlimen: ${isi(x.t)}. Lihat menu Kawasan → Isu Semasa.`, "penting");
}
{
  const _tm = tambahanMingguan;
  tambahanMingguan = function tambahanMingguan__ahliparlimen() { const r = _tm.apply(this, arguments); try { if (mp() && Math.random() < 0.3) isuMPBaru(); } catch (e) { console.error(e); } return r; };
}

// ---------- Aktiviti Ahli Parlimen ----------
// sy: "kerajaan" | "pembangkang" (Kerajaan Persekutuan) · sidang: hanya ketika Dewan Rakyat bersidang
const _lemahMP = (v) => { const i = DM.map((_, i) => i).sort((a, b) => sok(a) - sok(b))[0]; if (i != null) S.bonus[i] += v; };
const AKT_MP = [
  // Khidmat kawasan
  { id: "pkm", kat: "kawasan", ikon: "🏢", nama: "Hari terbuka Pusat Khidmat Ahli Parlimen", kos: 3000, cd: 3, sk: "kebajikan", teks: "Sokongan semua DM & aduan baharu", k: (m) => { kesanSemua(0.12 * m); if (Math.random() < 0.6) aduanBaru(); } },
  { id: "guaman", kat: "kawasan", ikon: "⚖️", nama: "Klinik guaman & bantuan dokumen percuma", kos: 4000, cd: 5, sk: "undang", teks: "Sokongan & integriti", k: (m) => { kesanSemua(0.1 * m); S.integ = clamp(S.integ + 0.3, 0, 100); } },
  { id: "jelajahDUN", kat: "kawasan", ikon: "🚐", nama: "Jelajah semua DUN dalam kawasan Parlimen", kos: 15000, cd: 6, sk: "stamina", teks: "Sokongan semua DM banyak & jentera", k: (m) => { kesanSemua(0.2 * m); S.jentera = clamp(S.jentera + 0.5, 0, 10); } },
  { id: "penyelaras", kat: "kawasan", ikon: "🤝", nama: "Mesyuarat bersama ADUN & penyelaras DUN", kos: 2000, cd: 4, sk: "organisasi", teks: "Jentera & pengaruh", k: (m) => { S.jentera = clamp(S.jentera + 0.6 * m, 0, 10); tambahPengaruh(0.3); } },
  { id: "townhall", kat: "kawasan", ikon: "🎙️", nama: "Townhall kos sara hidup", kos: 5000, cd: 4, sk: "pidato", teks: "Sokongan & tular", k: (m) => { kesanSemua(0.12 * m); S.viral = clamp(S.viral + 0.6, -50, 50); } },
  { id: "scam", kat: "kawasan", ikon: "🛡️", nama: "Program kesedaran penipuan dalam talian", kos: 3000, cd: 5, sk: "keselamatan", teks: "Sokongan semua DM", k: (m) => kesanSemua(0.09 * m) },
  { id: "pemilih", kat: "kawasan", ikon: "🗳️", nama: "Kempen daftar & semak status pemilih", kos: 4000, cd: 8, sk: "pengundi", teks: "Jentera & sokongan sedikit", k: (m) => { S.jentera = clamp(S.jentera + 0.5, 0, 10); kesanSemua(0.05 * m); } },
  { id: "sekolah", kat: "kawasan", ikon: "🎒", nama: "Sumbangan peralatan sekolah & bas murid", kos: 12000, cd: 6, sk: "pendidikan", teks: "Sokongan semua DM banyak", k: (m) => kesanSemua(0.16 * m) },
  { id: "oku", kat: "kawasan", ikon: "♿", nama: "Serahan kerusi roda & alat bantuan OKU", kos: 6000, cd: 5, sk: "kebajikan", teks: "Sokongan & DM paling lemah", k: (m) => { kesanSemua(0.06 * m); _lemahMP(0.6 * m); } },
  { id: "usahawan", kat: "kawasan", ikon: "💼", nama: "Geran & kursus usahawan kecil kawasan", kos: 15000, cd: 8, sk: "perniagaan", teks: "Sokongan semua DM & ahli baru", k: (m) => { kesanSemua(0.15 * m); if (adaParti()) ahliBaru(Math.round(3 * m)); } },
  { id: "rumahTerbuka", kat: "kawasan", ikon: "🍽️", nama: "Majlis rumah terbuka Ahli Parlimen", kos: 20000, cd: 26, sk: "protokol", teks: "Sokongan semua kaum sangat banyak", k: (m) => { kesanSemua(0.25 * m); kesanKaum(null, { melayu: 0.4 * m, cina: 0.4 * m, india: 0.4 * m }); } },
  { id: "pelajar", kat: "kawasan", ikon: "🎓", nama: "Bawa pelajar sekolah melawat Parlimen", kos: 6000, cd: 8, sk: "belia", teks: "Sokongan & ahli muda", k: (m) => { kesanSemua(0.1 * m); if (adaParti()) ahliBaru(Math.round(2 * m)); } },
  // Kerja Dewan
  { id: "tergempar", kat: "dewan", sidang: 1, ikon: "🚨", nama: "Usul tergempar isu kawasan (Peraturan Mesyuarat 18(1))", kos: 0, cd: 6, sk: "debat", teks: "Jika diterima Speaker: tular & sokongan besar", k: (m) => { const ok = Math.random() < clamp(0.25 + lvl("debat") * 0.04 + lvl("undang") * 0.02, 0.1, 0.7); if (ok) { S.viral = clamp(S.viral + 2, -50, 50); kesanSemua(0.18 * m); rekodDewan({ lv: "pusat", b: "dr", t: "Usul tergempar anda mengenai isu kawasan", h: "Diterima Speaker & dibahaskan", k: "", p: 0, saya: 1 }); return " Speaker menerima usul anda!"; } S.viral = clamp(S.viral + 0.5, -50, 50); rekodDewan({ lv: "pusat", b: "dr", t: "Usul tergempar anda mengenai isu kawasan", h: "Ditolak Speaker", k: "", p: 0, saya: 1 }); return " Speaker menolak usul, tetapi media melaporkannya."; } },
  { id: "rangPersendirian", kat: "dewan", sidang: 1, ikon: "📜", nama: "Bentang Rang Undang-undang Ahli Persendirian", kos: 10000, cd: 26, sk: "undang", teks: "Pengaruh, tular & XP Undang-undang", k: (m) => { tambahPengaruh(2 * m); S.viral = clamp(S.viral + 1.5, -50, 50); xp("undang", 12); rekodDewan({ lv: "pusat", b: "dr", t: "Rang Undang-undang Ahli Persendirian dibentang anda", h: "Bacaan kali pertama (jarang diberi masa kerajaan untuk dibahas)", k: "", p: 0, saya: 1 }); } },
  { id: "lobi", kat: "dewan", sidang: 1, ikon: "📰", nama: "Sidang media di lobi Parlimen", kos: 1000, cd: 2, sk: "media", teks: "Tular naik", k: (m) => { S.viral = clamp(S.viral + 1.2 * m, -50, 50); kesanSemua(0.03 * m); } },
  { id: "jpk", kat: "dewan", ikon: "🧾", nama: "Bersidang dalam Jawatankuasa Pilihan Khas (JPK)", kos: 0, cd: 12, sk: "pentadbiran", teks: "Pengaruh, integriti & XP Pentadbiran", k: (m) => { tambahPengaruh(1 * m); S.integ = clamp(S.integ + 0.5, 0, 100); xp("pentadbiran", 8); } },
  { id: "pac", kat: "dewan", ikon: "🔍", nama: "Prosiding Jawatankuasa Kira-kira Wang Awam (PAC)", kos: 0, cd: 10, sk: "kewangan", teks: "Integriti naik & tular (lebih besar bagi pembangkang)", k: (m) => { S.integ = clamp(S.integ + 1, 0, 100); S.viral = clamp(S.viral + (kerajaanPusatKita() ? 0.5 : 1.5), -50, 50); xp("kewangan", 8); } },
  { id: "kaukus", kat: "dewan", ikon: "🌿", nama: "Kaukus rentas parti pembangunan mampan", kos: 5000, cd: 8, sk: "rundingan", teks: "Projek kecil di kawasan & XP Rundingan", k: (m) => { kesanSemua(0.12 * m); xp("rundingan", 6); } },
  { id: "delegasi", kat: "dewan", ikon: "✈️", nama: "Delegasi Parlimen ke persidangan antarabangsa", kos: 0, cd: 26, sk: "antarabangsa", teks: "XP Antarabangsa & pengaruh (tiada di kawasan seminggu)", k: (m) => { xp("antarabangsa", 15); tambahPengaruh(1); kesanSemua(-0.05); } },
  // Penyokong kerajaan
  { id: "projek", kat: "kerajaan", sy: "kerajaan", ikon: "🏗️", nama: "Mohon projek Persekutuan untuk kawasan", kos: 2000, cd: 10, sk: "rundingan", teks: "Jika lulus: sokongan sangat besar", k: (m) => { const ok = Math.random() < clamp(0.35 + S.pengaruh * 0.004 + lvl("rundingan") * 0.03, 0.15, 0.85); if (ok) { kesanSemua(0.35 * m); return " Projek diluluskan kementerian!"; } kesanSemua(0.03); return " Permohonan masih dalam pertimbangan kementerian."; } },
  { id: "menteri", kat: "kerajaan", sy: "kerajaan", ikon: "👔", nama: "Bawa Menteri melawat kawasan", kos: 8000, cd: 8, sk: "protokol", teks: "Sokongan & pengaruh", k: (m) => { kesanSemua(0.2 * m); tambahPengaruh(0.5); } },
  { id: "terangDasar", kat: "kerajaan", sy: "kerajaan", ikon: "📣", nama: "Jelajah penerangan dasar kerajaan", kos: 4000, cd: 5, sk: "pidato", teks: "Sokongan & kurangkan kesan dasar tidak popular", k: (m) => kesanSemua(0.12 * m) },
  // Pembangkang
  { id: "tuntut", kat: "pembangkang", sy: "pembangkang", ikon: "💢", nama: "Tuntut peruntukan sama rata Ahli Parlimen pembangkang", kos: 0, cd: 12, sk: "rundingan", teks: "Jika berjaya: sokongan besar; jika tidak: tular", k: (m) => { if (Math.random() < clamp(0.2 + lvl("rundingan") * 0.03, 0.1, 0.6)) { kesanSemua(0.25 * m); return " Kerajaan bersetuju menyalurkan peruntukan!"; } S.viral = clamp(S.viral + 1.2, -50, 50); return " Tuntutan ditolak, tetapi mendapat simpati rakyat."; } },
  { id: "memo", kat: "pembangkang", sy: "pembangkang", ikon: "📨", nama: "Hantar memorandum rakyat kepada Menteri", kos: 500, cd: 4, sk: "penulisan", teks: "Tular & sokongan sedikit", k: (m) => { S.viral = clamp(S.viral + 0.7, -50, 50); kesanSemua(0.06 * m); } },
  { id: "bayangan", kat: "pembangkang", sy: "pembangkang", ikon: "🕶️", nama: "Kenyataan Menteri bayangan", kos: 0, cd: 3, sk: "media", teks: "Tular & pengaruh", k: (m) => { S.viral = clamp(S.viral + 1 * m, -50, 50); tambahPengaruh(0.3); } },
];
function jalanAktMP(id) {
  const a = AKT_MP.find((x) => x.id === id); if (!a || !mp()) return;
  if (a.sy && (a.sy === "kerajaan") !== kerajaanPusatKita()) return toast("Aktiviti ini bukan untuk kedudukan anda sekarang.");
  if (a.sidang && !dewan().sidang.pusat) return toast("Hanya boleh ketika Dewan Rakyat bersidang (Mac, Julai, Oktober).");
  const cd = "mp_" + id;
  if (sejukLagi(cd, a.cd)) return render();
  if (a.kos && !bayar(a.kos, $("#mp-src")?.value || "sendiri")) { delete S.cd[cd]; return render(); }
  const m = naik(a.sk, 0.05);
  const nota = a.k(m); xp(a.sk, 6); tambahPengaruh(0.1);
  log(`${a.ikon} ${a.nama}: ${a.teks}.${typeof nota === "string" ? nota : ""}`, "baik");
  simpan(); render();
}
const KAT_MP = { kawasan: "🏘️ Khidmat kawasan", dewan: "🏛️ Kerja Dewan", kerajaan: "🤝 Penyokong kerajaan", pembangkang: "🕶️ Pembangkang" };
function kadAktivitiMP() {
  if (!mp()) return `<section class="kad"><h3>🎯 Aktiviti Ahli Parlimen</h3><p class="kecil">Hanya untuk Ahli Parlimen. Menangi kerusi Parlimen untuk membuka aktiviti khidmat kawasan, kerja Dewan, JPK, PAC dan lain-lain.</p></section>`;
  const kp = kerajaanPusatKita(), bersidang = !!dewan().sidang.pusat;
  const L = AKT_MP.filter((a) => !a.sy || (a.sy === "kerajaan") === kp), kat = SUBTAB._mpK && KAT_MP[SUBTAB._mpK] && L.some((a) => a.kat === SUBTAB._mpK) ? SUBTAB._mpK : "kawasan";
  return `<section class="kad"><h3>🎯 Aktiviti Ahli Parlimen ${esc(S.kerusi.pkod)} ${esc(S.kerusi.pnama || "")}</h3>
    <p class="kecil">${kp ? "Anda penyokong Kerajaan Persekutuan." : "Anda Ahli Parlimen pembangkang."} ${bersidang ? "🏛️ Dewan Rakyat sedang bersidang." : "Aktiviti bertanda 🏛️ hanya ketika Dewan bersidang."}</p>
    <div class="baris">Dana: ${pilihSumber("mp-src")}</div>
    <div class="baris">${Object.entries(KAT_MP).filter(([k]) => L.some((a) => a.kat === k)).map(([k, l]) => `<button class="${k === kat ? "" : "kedua"}" onclick="SUBTAB._mpK='${k}';render()">${l}</button>`).join("")}</div>
    <div class="dana-grid">${L.filter((a) => a.kat === kat).map((a) => `<button ${a.sidang && !bersidang ? "disabled" : ""} onclick="jalanAktMP('${a.id}')">${a.ikon} ${esc(a.nama)}${a.sidang ? " 🏛️" : ""}${labelCd("mp_" + a.id, a.cd)}<br><span class="kecil">${a.kos ? RM(a.kos) : "Tiada kos"} · ${esc(a.teks)}</span></button>`).join("")}</div></section>`;
}
{
  const _vp = vParlimen;
  vParlimen = function vParlimen__ahliparlimen() { return kadAktivitiMP() + _vp.apply(this, arguments); };
}
