// ============================================================
// WAKIL RAKYAT (tambahan): lebih banyak isu & aktiviti Ahli Parlimen, serta isu & aktiviti ADUN.
// - Isu ADUN (urusan negeri: tanah, air, PBT, hutan, rumah ibadat ...) muncul tambahan apabila pemain ialah ADUN;
//   pilihan "kerajaan"/"pembangkang" ikut Kerajaan Negeri.
// - Aktiviti ADUN di Kerajaan → 📜 DUN (negeri sendiri): khidmat kawasan, kerja DUN, penyokong kerajaan negeri, pembangkang.
// - Isu bertanda laut tidak muncul di negeri tanpa pantai.
// Semua isu & watak ialah rekaan / generik.
// ============================================================
const TANPA_LAUT = ["kuala-lumpur", "putrajaya"];
const bolehLaut = () => !TANPA_LAUT.includes(S.kerusi.nid);
ISU_MP.forEach((x) => { if (/^Bot asing/.test(x.t)) x.laut = 1; });
ISU_MP.push(
  { k: "Alam Sekitar", t: "Kilang di {kawasan} lepaskan bau busuk, penduduk sesak nafas", p: [
    { t: "Desak Jabatan Alam Sekitar ambil tindakan segera", kos: 0, kesan: _km(2, 2, 2), vir: 1 },
    { t: "Agih topeng muka & bawa penduduk ke klinik", kos: 5000, kesan: _km(2.5, 2.5, 2.5) },
    { t: "Diam", kos: 0, kesan: _km(-2.5, -2.5, -2.5) }] },
  { k: "Infrastruktur", t: "Bekalan air terputus seminggu, penduduk {kawasan} desak campur tangan Persekutuan", p: [
    { t: "Sewa lori tangki air untuk penduduk", kos: 10000, kesan: _km(3, 3, 3) },
    { t: "Desak Kementerian & syarikat air beri pampasan", kos: 0, kesan: _km(1.5, 1.5, 1.5), vir: 1 },
    { t: "Diam", kos: 0, kesan: _km(-3, -3, -3) }] },
  { k: "Ekonomi", t: "300 pekerja kilang di {kawasan} diberhentikan serentak", p: [
    { t: "Rundingan dengan majikan & Jabatan Tenaga Kerja", kos: 0, kesan: _km(2, 2, 2), xp: "rundingan" },
    { t: "Bantuan tunai & kursus kemahiran semula", kos: 15000, kesan: _km(3, 3, 3) },
    { t: "Diam", kos: 0, kesan: _km(-2.5, -2.5, -2.5) }] },
  { k: "Pendidikan", t: "Kes buli di sekolah {kawasan} tular, ibu bapa marah", p: [
    { t: "Lawat sekolah & desak siasatan telus", kos: 0, kesan: _km(2, 2, 2), vir: 1 },
    { t: "Program anti-buli & kaunseling", kos: 4000, kesan: _km(2.5, 2.5, 2.5) },
    { t: "Diam", kos: 0, kesan: _km(-2, -2, -2) }] },
  { k: "Perumahan", t: "Harga rumah di {kawasan} tidak mampu dibeli anak muda", p: [
    { t: "Desak projek rumah mampu milik Persekutuan", kos: 0, kesan: _km(2, 2, 2) },
    { t: "Bengkel pembiayaan rumah pertama", kos: 3000, kesan: _km(2, 2, 2), xp: "kewangan" },
    { t: "Diam", kos: 0, kesan: _km(-1.5, -1.5, -1.5) }] },
  { k: "Infrastruktur", t: "Projek tebatan banjir Persekutuan di {kawasan} lewat siap", p: [
    { t: "Lawatan tapak bersama media & desak kontraktor", kos: 1000, kesan: _km(2, 2, 2), vir: 1.5 },
    { t: "Rundingan tertutup dengan kementerian", kos: 0, kesan: _km(2, 2, 2), cond: "kerajaan" },
    { t: "Diam", kos: 0, kesan: _km(-2, -2, -2) }] },
  { k: "Kebajikan", t: "Penduduk tanpa dokumen di {kawasan} gagal dapat kewarganegaraan", p: [
    { t: "Bantu urusan dokumen di JPN", kos: 3000, kesan: _km(1, 1.5, 3), xp: "kebajikan" },
    { t: "Bangkit isu di Dewan Rakyat", kos: 0, kesan: _km(1, 1.5, 2.5), xp: "debat" },
    { t: "Diam", kos: 0, kesan: _km(-0.5, -1, -2.5) }] },
  { k: "Ekonomi", t: "Pusat data baharu di {negeri} dikhuatiri guna air & elektrik secara berlebihan", p: [
    { t: "Sokong pelaburan, minta jaminan bekalan rakyat", kos: 0, kesan: _km(1, 1, 1), xp: "ekonomi" },
    { t: "Desak kajian impak dibentang di Parlimen", kos: 0, kesan: _km(1.5, 1.5, 1.5), vir: 1 },
    { t: "Diam", kos: 0, kesan: _km(-1, -1, -1) }] },
  { k: "Politik", t: "Wakil rakyat lain tuduh anda 'ambil kredit' projek di {kawasan}", p: [
    { t: "Dedahkan dokumen permohonan projek", kos: 0, kesan: _km(1.5, 1.5, 1.5), vir: 1 },
    { t: "Ajak rasmi projek bersama", kos: 0, kesan: _km(1, 1, 1), integ: 0.5 },
    { t: "Balas dengan serangan peribadi", kos: 0, kesan: _km(-0.5, -0.5, -0.5), vir: 1.5, integ: -1 }] },
  { k: "Sosial", t: "Anak muda {kawasan} terjebak judi dalam talian", p: [
    { t: "Program kesedaran & kaunseling ketagihan", kos: 4000, kesan: _km(2.5, 2, 2) },
    { t: "Desak sekatan laman judi", kos: 0, kesan: _km(1.5, 1, 1) },
    { t: "Diam", kos: 0, kesan: _km(-1.5, -1.5, -1.5) }] },
  { k: "Infrastruktur", t: "Jambatan usang di {kawasan} retak, laluan ditutup", p: [
    { t: "Sediakan bot / laluan alternatif sementara", kos: 8000, kesan: _km(3, 3, 3) },
    { t: "Desak JKR bina jambatan baharu", kos: 0, kesan: _km(1.5, 1.5, 1.5), vir: 1 },
    { t: "Diam", kos: 0, kesan: _km(-2.5, -2.5, -2.5) }] },
  { k: "Ekonomi", t: "Kedai runcit kecil di {kawasan} terjejas pasar raya besar baharu", p: [
    { t: "Kempen 'Beli di kedai jiran'", kos: 2000, kesan: _km(2, 2, 2) },
    { t: "Desak had zon pasar raya besar", kos: 0, kesan: _km(1.5, 1, 1.5) },
    { t: "Diam", kos: 0, kesan: _km(-1, -1, -1) }] },
  { k: "Keselamatan", t: "Pencerobohan nelayan pukat tunda di zon nelayan pantai {negeri}", laut: 1, p: [
    { t: "Desak Jabatan Perikanan tambah rondaan", kos: 0, kesan: _km(2, 1, 1), vir: 1 },
    { t: "Bantuan pukat baharu kepada nelayan kecil", kos: 6000, kesan: _km(3, 1, 1) },
    { t: "Diam", kos: 0, kesan: _km(-2, -1, -1) }] },
);
// Isu MP baharu juga ditapis ikut laut
{
  const _im = isuMPBaru;
  isuMPBaru = function isuMPBaru__wakilrakyat() {
    if (bolehLaut()) return _im.apply(this, arguments);
    const asal = ISU_MP.slice(); const sedia = asal.filter((x) => !x.laut);
    ISU_MP.length = 0; ISU_MP.push(...sedia);
    try { return _im.apply(this, arguments); } finally { ISU_MP.length = 0; ISU_MP.push(...asal); }
  };
}

// ---------- Isu ADUN ----------
const ISU_ADUN = [
  { k: "Tanah", t: "Penduduk {kerusi} tuntut geran tanah kampung tradisi yang tertangguh puluhan tahun", p: [
    { t: "Bawa kes ke Pejabat Tanah & Galian", kos: 2000, kesan: _km(3, 1, 1), xp: "undang" },
    { t: "Bentang kertas pemberian hak milik dalam MMKN", kos: 0, kesan: _km(3.5, 1.5, 1.5), cond: "kerajaan" },
    { t: "Dedah kelewatan kerajaan negeri", kos: 0, kesan: _km(2, 1, 1), cond: "pembangkang", vir: 1.5 },
    { t: "Diam", kos: 0, kesan: _km(-2.5, -1, -1) }] },
  { k: "Alam Sekitar", t: "Pembalakan di hulu sungai, air keruh & banjir lumpur di {kerusi}", p: [
    { t: "Desak permit pembalakan dibekukan", kos: 0, kesan: _km(2, 2, 2), vir: 1 },
    { t: "Lawatan tapak bersama Jabatan Perhutanan", kos: 1500, kesan: _km(2, 2, 2), cond: "kerajaan" },
    { t: "Diam", kos: 0, kesan: _km(-2, -2, -2) }] },
  { k: "PBT", t: "Majlis tempatan naikkan cukai pintu, penduduk {kerusi} membantah", p: [
    { t: "Bawa bantahan penduduk ke mesyuarat majlis", kos: 0, kesan: _km(2, 2, 2) },
    { t: "Pertahankan kenaikan untuk naik taraf perkhidmatan", kos: 0, kesan: _km(-1, -1, -1), cond: "kerajaan", pengaruh: 0.5 },
    { t: "Diam", kos: 0, kesan: _km(-2, -2, -2) }] },
  { k: "PBT", t: "Sampah tidak dikutip seminggu di {dm1}", p: [
    { t: "Gotong-royong & sewa lori kutipan sementara", kos: 3000, kesan: _km(2.5, 2.5, 2.5) },
    { t: "Tegur kontraktor kutipan melalui majlis", kos: 0, kesan: _km(1.5, 1.5, 1.5) },
    { t: "Diam", kos: 0, kesan: _km(-2, -2, -2) }] },
  { k: "Bencana", t: "Tanah runtuh di lereng bukit kawasan perumahan {dm2}", p: [
    { t: "Pindahkan penduduk & sediakan pusat pemindahan", kos: 8000, kesan: _km(3, 3, 3) },
    { t: "Desak siasatan kelulusan pembangunan bukit", kos: 0, kesan: _km(2, 2, 2), vir: 1.5 },
    { t: "Diam", kos: 0, kesan: _km(-3, -3, -3) }] },
  { k: "Perumahan", t: "Projek perumahan terbengkalai, pembeli rumah di {kerusi} terkandas", p: [
    { t: "Wakili pembeli jumpa pemaju & bank", kos: 1000, kesan: _km(2.5, 2.5, 2.5), xp: "rundingan" },
    { t: "Cadang GLC negeri ambil alih projek", kos: 0, kesan: _km(3, 3, 3), cond: "kerajaan" },
    { t: "Diam", kos: 0, kesan: _km(-2, -2, -2) }] },
  { k: "Agama", t: "Surau & masjid di {kerusi} mohon peruntukan baik pulih", p: [
    { t: "Salurkan peruntukan ADUN", kos: 8000, kesan: _km(3, 0, 0) },
    { t: "Mohon daripada Majlis Agama Islam Negeri", kos: 0, kesan: _km(1.5, 0, 0) },
    { t: "Diam", kos: 0, kesan: _km(-2, 0, 0) }] },
  { k: "Agama", t: "Kuil lama di {kerusi} diarah roboh untuk pembangunan", p: [
    { t: "Runding tapak ganti bersama pemaju", kos: 0, kesan: _km(0, 1, 3), xp: "rundingan" },
    { t: "Biaya sebahagian kos pemindahan", kos: 10000, kesan: _km(0, 1, 3.5) },
    { t: "Diam", kos: 0, kesan: _km(0, -1, -3) }] },
  { k: "Ekonomi", t: "Penjaja tepi jalan di {kerusi} diarah pindah oleh PBT", p: [
    { t: "Runding tapak niaga baharu", kos: 0, kesan: _km(2, 2, 2) },
    { t: "Bina gerai sementara", kos: 6000, kesan: _km(3, 3, 3) },
    { t: "Diam", kos: 0, kesan: _km(-2, -2, -2) }] },
  { k: "Infrastruktur", t: "Kampung di {dm1} masih tiada bekalan air bersih", p: [
    { t: "Pasang tangki & penapis air komuniti", kos: 9000, kesan: _km(3, 3, 3) },
    { t: "Desak syarikat air negeri sambung paip", kos: 0, kesan: _km(1.5, 1.5, 1.5), vir: 1 },
    { t: "Diam", kos: 0, kesan: _km(-2.5, -2.5, -2.5) }] },
  { k: "Bencana", t: "Banjir kilat berulang di {dm2} akibat longkang tersumbat", p: [
    { t: "Gotong-royong bersihkan longkang", kos: 2000, kesan: _km(2, 2, 2) },
    { t: "Mohon projek naik taraf saliran negeri", kos: 0, kesan: _km(2.5, 2.5, 2.5), cond: "kerajaan" },
    { t: "Diam", kos: 0, kesan: _km(-2, -2, -2) }] },
  { k: "PBT", t: "Pasar awam di {kerusi} usang & kotor", p: [
    { t: "Kempen bersih pasar bersama peniaga", kos: 2000, kesan: _km(2, 2, 2) },
    { t: "Mohon peruntukan baik pulih daripada negeri", kos: 0, kesan: _km(2, 2, 2), cond: "kerajaan" },
    { t: "Diam", kos: 0, kesan: _km(-1.5, -1.5, -1.5) }] },
  { k: "Alam Sekitar", t: "Taman rekreasi di {kerusi} diambil pemaju untuk projek komersial", p: [
    { t: "Sertai bantahan penduduk", kos: 0, kesan: _km(2, 2, 2), vir: 1.5 },
    { t: "Runding kawasan hijau ganti", kos: 0, kesan: _km(1.5, 1.5, 1.5), cond: "kerajaan" },
    { t: "Diam", kos: 0, kesan: _km(-2, -2, -2) }] },
  { k: "Keselamatan", t: "Lembu & anjing liar berkeliaran di jalan {kerusi}, punca kemalangan", p: [
    { t: "Gesa PBT & Jabatan Veterinar ambil tindakan", kos: 0, kesan: _km(1.5, 1.5, 1.5) },
    { t: "Biaya operasi tangkapan", kos: 3000, kesan: _km(2, 2, 2) },
    { t: "Diam", kos: 0, kesan: _km(-1.5, -1.5, -1.5) }] },
  { k: "Tanah", t: "Tanah Rizab Melayu di {kerusi} didakwa ditukar status untuk pemaju", p: [
    { t: "Desak status tanah dikekalkan", kos: 0, kesan: _km(3, -0.5, 0), vir: 1.5 },
    { t: "Pastikan tanah ganti setara diwartakan", kos: 0, kesan: _km(2, 0, 0), cond: "kerajaan" },
    { t: "Diam", kos: 0, kesan: _km(-3, 0, 0) }] },
  { k: "Alam Sekitar", t: "Tumpahan minyak cemari pantai nelayan di {kerusi}", laut: 1, p: [
    { t: "Gerakkan pembersihan pantai", kos: 5000, kesan: _km(3, 2, 2) },
    { t: "Tuntut pampasan nelayan daripada syarikat", kos: 0, kesan: _km(2, 1, 1), vir: 1 },
    { t: "Diam", kos: 0, kesan: _km(-2.5, -1, -1) }] },
  { k: "Politik", t: "ADUN {kerusi} dituduh tidak turun padang selepas menang", p: [
    { t: "Siar jadual & gambar program turun padang", kos: 0, kesan: _km(1.5, 1.5, 1.5), vir: 1 },
    { t: "Adakan sesi bertemu penduduk setiap minggu", kos: 2000, kesan: _km(2.5, 2.5, 2.5) },
    { t: "Abaikan", kos: 0, kesan: _km(-2, -2, -2), vir: -1.5 }] },
  { k: "Politik", t: "Pemberian tanah kerajaan negeri kepada syarikat berkepentingan didedahkan", p: [
    { t: "Pertahankan proses tender sebagai sah", kos: 0, kesan: _km(-1, -1, -1), cond: "kerajaan", pengaruh: 1 },
    { t: "Desak siasatan bebas", kos: 0, kesan: _km(2, 2, 2), integ: 1, vir: 1.5 },
    { t: "Diam", kos: 0, kesan: _km(-1.5, -1.5, -1.5) }] },
  { k: "Perumahan", t: "Setinggan di {kerusi} diarah keluar untuk projek pembangunan", p: [
    { t: "Runding rumah transit & pampasan", kos: 0, kesan: _km(2, 2, 2), xp: "rundingan" },
    { t: "Bantu kos pindah keluarga terjejas", kos: 8000, kesan: _km(3, 3, 3) },
    { t: "Diam", kos: 0, kesan: _km(-2, -2, -2) }] },
  { k: "Ekonomi", t: "Pengusaha homestay di {kerusi} terjejas syarat permit baharu", p: [
    { t: "Bawa rayuan pengusaha kepada Exco Pelancongan", kos: 0, kesan: _km(2, 1.5, 1.5) },
    { t: "Bengkel pematuhan & promosi bersama", kos: 3000, kesan: _km(2, 2, 2) },
    { t: "Diam", kos: 0, kesan: _km(-1.5, -1.5, -1.5) }] },
  { k: "Infrastruktur", t: "Lampu jalan di taman perumahan {dm1} tidak berfungsi berbulan-bulan", p: [
    { t: "Pasang lampu solar guna peruntukan ADUN", kos: 6000, kesan: _km(2.5, 2.5, 2.5) },
    { t: "Desak PBT & syarikat utiliti baiki", kos: 0, kesan: _km(1.5, 1.5, 1.5) },
    { t: "Diam", kos: 0, kesan: _km(-2, -2, -2) }] },
  { k: "Pendidikan", t: "Sekolah agama rakyat di {kerusi} hampir ditutup kerana kekurangan dana", p: [
    { t: "Sumbangan peruntukan ADUN", kos: 7000, kesan: _km(3, 0, 0) },
    { t: "Mohon geran daripada kerajaan negeri", kos: 0, kesan: _km(2, 0, 0), cond: "kerajaan" },
    { t: "Diam", kos: 0, kesan: _km(-2.5, 0, 0) }] },
];
const adunSaya = () => !!S.adun && jenisKerusi() === "dun";
function isuADUNBaru() {
  const L = isuL(); if (L.length >= MAKS_ISU + 1) return;
  const kn = kerajaanNegeri(), laut = bolehLaut();
  const C = ISU_ADUN.filter((x) => (!x.laut || laut) && !L.some((y) => y.t === isi(x.t)));
  if (!C.length) return;
  const x = C[rint(0, C.length - 1)];
  L.push({ k: x.k, t: isi(x.t), p: x.p.filter((p) => !p.cond || (p.cond === "kerajaan") === kn).map((p) => ({ ...p, t: isi(p.t) })), w: S.minggu, adun: 1 });
  log(`📜 Isu peringkat DUN: ${isi(x.t)}. Lihat menu Kawasan → Isu Semasa.`, "penting");
}
{
  const _tm = tambahanMingguan;
  tambahanMingguan = function tambahanMingguan__wakilrakyat() { const r = _tm.apply(this, arguments); try { if (adunSaya() && Math.random() < 0.3) isuADUNBaru(); } catch (e) { console.error(e); } return r; };
}

// ---------- Lebih banyak aktiviti Ahli Parlimen ----------
AKT_MP.push(
  { id: "cerminMata", kat: "kawasan", ikon: "👓", nama: "Saringan mata & cermin mata percuma murid", kos: 5000, cd: 6, sk: "kesihatan", teks: "Sokongan semua DM", k: (m) => kesanSemua(0.1 * m) },
  { id: "kerjaya", kat: "kawasan", ikon: "🧑‍🔧", nama: "Karnival kerjaya & latihan TVET", kos: 10000, cd: 8, sk: "belia", teks: "Sokongan & ahli muda", k: (m) => { kesanSemua(0.13 * m); if (adaParti()) ahliBaru(Math.round(3 * m)); } },
  { id: "tabungAnak", kat: "kawasan", ikon: "🎓", nama: "Tabung pendidikan anak nelayan, petani & pekebun kecil", kos: 12000, cd: 10, sk: "pendidikan", teks: "DM paling lemah naik banyak", k: (m) => { _lemahMP(1 * m); kesanSemua(0.05 * m); } },
  { id: "doaSelamat", kat: "kawasan", ikon: "🤲", nama: "Majlis doa selamat & tahlil kawasan", kos: 3000, cd: 6, sk: "agama", teks: "Sokongan Melayu", k: (m) => kesanKaum(null, { melayu: 0.5 * m, cina: 0, india: 0 }) },
  { id: "perayaan", kat: "kawasan", ikon: "🏮", nama: "Sambutan perayaan pelbagai kaum peringkat Parlimen", kos: 8000, cd: 10, sk: "budaya", teks: "Sokongan Cina, India & lain-lain", k: (m) => kesanKaum(null, { melayu: 0.1 * m, cina: 0.5 * m, india: 0.5 * m }) },
  { id: "vanPersatuan", kat: "kawasan", ikon: "🚐", nama: "Sumbangan van kepada persatuan & badan kebajikan", kos: 25000, cd: 20, sk: "kebajikan", teks: "Sokongan semua DM & jentera", k: (m) => { kesanSemua(0.18 * m); S.jentera = clamp(S.jentera + 0.4, 0, 10); } },
  { id: "soalanBertulis", kat: "dewan", ikon: "✍️", nama: "Hantar soalan bertulis kepada Menteri", kos: 0, cd: 2, sk: "penulisan", teks: "Jawapan rasmi tentang isu kawasan", k: (m) => { kesanSemua(0.05 * m); xp("penulisan", 4); } },
  { id: "titah", kat: "dewan", sidang: 1, ikon: "👑", nama: "Bahas usul menjunjung kasih titah diraja", kos: 0, cd: 26, sk: "pidato", teks: "Pengaruh & tular", k: (m) => { tambahPengaruh(1 * m); S.viral = clamp(S.viral + 1, -50, 50); } },
  { id: "jawatankuasaBajet", kat: "dewan", sidang: 1, ikon: "📊", nama: "Bahas peringkat jawatankuasa belanjawan kementerian", kos: 0, cd: 8, sk: "ekonomi", teks: "XP Ekonomi & sokongan", k: (m) => { xp("ekonomi", 10); kesanSemua(0.06 * m); } },
  { id: "lawatanJPK", kat: "dewan", ikon: "🏗️", nama: "Lawatan kerja jawatankuasa ke projek bermasalah", kos: 2000, cd: 10, sk: "pentadbiran", teks: "Integriti & tular", k: (m) => { S.integ = clamp(S.integ + 0.6, 0, 100); S.viral = clamp(S.viral + 0.8, -50, 50); } },
  { id: "agihAgensi", kat: "kerajaan", sy: "kerajaan", ikon: "🎁", nama: "Agih bantuan agensi Persekutuan (kebajikan & zakat)", kos: 1000, cd: 5, sk: "kebajikan", teks: "Sokongan semua DM banyak", k: (m) => kesanSemua(0.18 * m) },
  { id: "rasmi", kat: "kerajaan", sy: "kerajaan", ikon: "✂️", nama: "Rasmikan projek Persekutuan yang siap", kos: 3000, cd: 8, sk: "protokol", teks: "Sokongan & tular", k: (m) => { kesanSemua(0.15 * m); S.viral = clamp(S.viral + 0.7, -50, 50); } },
  { id: "himpunan", kat: "pembangkang", sy: "pembangkang", ikon: "✊", nama: "Himpunan aman bantah dasar tidak popular", kos: 5000, cd: 10, sk: "kepimpinan", teks: "Tular besar & pengaruh; risiko integriti", k: (m) => { S.viral = clamp(S.viral + 2 * m, -50, 50); tambahPengaruh(0.8); if (Math.random() < 0.2) { S.integ = clamp(S.integ - 1, 0, 100); return " Polis memanggil penganjur untuk keterangan."; } } },
  { id: "bajetAlternatif", kat: "pembangkang", sy: "pembangkang", ikon: "📘", nama: "Wacana belanjawan alternatif pembangkang", kos: 3000, cd: 12, sk: "ekonomi", teks: "Pengaruh & sokongan", k: (m) => { tambahPengaruh(1); kesanSemua(0.08 * m); xp("ekonomi", 8); } },
);

// ---------- Aktiviti ADUN ----------
const AKT_ADUN = [
  { id: "pkaHari", kat: "kawasan", ikon: "🏢", nama: "Hari terbuka Pusat Khidmat ADUN", kos: 2000, cd: 3, sk: "kebajikan", teks: "Sokongan & aduan baharu", k: (m) => { kesanSemua(0.12 * m); if (Math.random() < 0.6) aduanBaru(); } },
  { id: "ziarahKasih", kat: "kawasan", ikon: "👵", nama: "Ziarah kasih warga emas & pesakit terlantar", kos: 3000, cd: 4, sk: "kebajikan", teks: "DM paling lemah & sokongan", k: (m) => { _lemahMP(0.7 * m); kesanSemua(0.05 * m); } },
  { id: "gotongPerdana", kat: "kawasan", ikon: "🧹", nama: "Gotong-royong perdana bersama PBT", kos: 4000, cd: 5, sk: "organisasi", teks: "Sokongan semua DM & jentera", k: (m) => { kesanSemua(0.12 * m); S.jentera = clamp(S.jentera + 0.3, 0, 10); } },
  { id: "ihya", kat: "kawasan", ikon: "🕌", nama: "Program imarah masjid & surau", kos: 5000, cd: 6, sk: "agama", teks: "Sokongan Melayu", k: (m) => kesanKaum(null, { melayu: 0.5 * m, cina: 0, india: 0 }) },
  { id: "kitBanjir", kat: "kawasan", ikon: "🛶", nama: "Kit persediaan banjir & latihan penyelamat komuniti", kos: 6000, cd: 8, sk: "keselamatan", teks: "Sokongan semua DM", k: (m) => kesanSemua(0.14 * m) },
  { id: "perayaanN", kat: "kawasan", ikon: "🪔", nama: "Majlis perayaan pelbagai kaum peringkat DUN", kos: 5000, cd: 10, sk: "budaya", teks: "Sokongan Cina & India", k: (m) => kesanKaum(null, { melayu: 0.1 * m, cina: 0.45 * m, india: 0.45 * m }) },
  { id: "sukanKampung", kat: "kawasan", ikon: "🏸", nama: "Kejohanan sukan antara kampung & taman", kos: 4000, cd: 6, sk: "belia", teks: "Sokongan & ahli muda", k: (m) => { kesanSemua(0.1 * m); if (adaParti()) ahliBaru(Math.round(2 * m)); } },
  { id: "usahawanWanita", kat: "kawasan", ikon: "👩‍💼", nama: "Bengkel usahawan wanita & ibu tunggal", kos: 4000, cd: 6, sk: "wanita", teks: "Sokongan semua DM", k: (m) => kesanSemua(0.1 * m) },
  { id: "komputerEmas", kat: "kawasan", ikon: "💻", nama: "Kelas digital & keselamatan siber warga emas", kos: 3000, cd: 6, sk: "teknologi", teks: "Sokongan semua DM", k: (m) => kesanSemua(0.08 * m) },
  { id: "rumahDaif", kat: "kawasan", ikon: "🏚️", nama: "Baik pulih rumah daif", kos: 15000, cd: 8, sk: "kebajikan", teks: "DM paling lemah naik banyak & sokongan", k: (m) => { _lemahMP(1.2 * m); kesanSemua(0.06 * m); } },
  { id: "kenduri", kat: "kawasan", ikon: "🍛", nama: "Kenduri rakyat peringkat DUN", kos: 12000, cd: 12, sk: "protokol", teks: "Sokongan semua kaum", k: (m) => { kesanSemua(0.18 * m); } },
  { id: "tuisyenN", kat: "kawasan", ikon: "📚", nama: "Kelas tuisyen percuma calon SPM", kos: 5000, cd: 8, sk: "pendidikan", teks: "Sokongan & ahli muda", k: (m) => { kesanSemua(0.1 * m); if (adaParti()) ahliBaru(Math.round(2 * m)); } },
  // Kerja DUN
  { id: "tergemparN", kat: "dewan", sidang: 1, ikon: "🚨", nama: "Usul tergempar isu kawasan di DUN", kos: 0, cd: 6, sk: "debat", teks: "Jika diterima Speaker: tular & sokongan", k: (m) => { const nid = S.kerusi.nid; if (Math.random() < clamp(0.3 + lvl("debat") * 0.04, 0.1, 0.75)) { S.viral = clamp(S.viral + 1.5, -50, 50); kesanSemua(0.16 * m); rekodDewan({ lv: nid, b: "dun", t: "Usul tergempar anda mengenai isu kawasan", h: "Diterima Speaker & dibahaskan", k: "", p: 0, saya: 1 }); return " Speaker menerima usul anda!"; } rekodDewan({ lv: nid, b: "dun", t: "Usul tergempar anda mengenai isu kawasan", h: "Ditolak Speaker", k: "", p: 0, saya: 1 }); S.viral = clamp(S.viral + 0.4, -50, 50); return " Speaker menolak usul anda."; } },
  { id: "lobiDUN", kat: "dewan", sidang: 1, ikon: "📰", nama: "Sidang media di lobi DUN", kos: 500, cd: 2, sk: "media", teks: "Tular naik", k: (m) => { S.viral = clamp(S.viral + 1 * m, -50, 50); kesanSemua(0.03 * m); } },
  { id: "soalanExco", kat: "dewan", ikon: "✍️", nama: "Soalan bertulis kepada Exco", kos: 0, cd: 2, sk: "penulisan", teks: "Jawapan rasmi tentang isu kawasan", k: (m) => { kesanSemua(0.05 * m); } },
  { id: "pacNegeri", kat: "dewan", ikon: "🔍", nama: "Jawatankuasa Kira-kira Wang Awam Negeri", kos: 0, cd: 10, sk: "kewangan", teks: "Integriti & tular", k: (m) => { S.integ = clamp(S.integ + 1, 0, 100); S.viral = clamp(S.viral + (kerajaanNegeri() ? 0.4 : 1.2), -50, 50); } },
  { id: "jpkDUN", kat: "dewan", ikon: "🧾", nama: "Jawatankuasa Pilihan Khas DUN", kos: 0, cd: 12, sk: "pentadbiran", teks: "Pengaruh & XP Pentadbiran", k: (m) => { tambahPengaruh(0.8 * m); xp("pentadbiran", 8); } },
  // Penyokong kerajaan negeri
  { id: "projekNegeri", kat: "kerajaan", sy: "kerajaan", ikon: "🏗️", nama: "Mohon projek negeri (jalan, dewan orang ramai, saliran)", kos: 1000, cd: 8, sk: "rundingan", teks: "Jika lulus: sokongan sangat besar", k: (m) => { if (Math.random() < clamp(0.4 + S.pengaruh * 0.004 + lvl("rundingan") * 0.03, 0.15, 0.9)) { kesanSemua(0.3 * m); return " Projek diluluskan kerajaan negeri!"; } kesanSemua(0.03); return " Permohonan dalam pertimbangan."; } },
  { id: "bawaExco", kat: "kerajaan", sy: "kerajaan", ikon: "👔", nama: "Bawa Exco / Menteri Besar turun padang", kos: 5000, cd: 8, sk: "protokol", teks: "Sokongan & pengaruh", k: (m) => { kesanSemua(0.18 * m); tambahPengaruh(0.5); } },
  { id: "geranTanah", kat: "kerajaan", sy: "kerajaan", ikon: "📜", nama: "Majlis penyerahan geran tanah kepada penduduk", kos: 3000, cd: 12, sk: "pentadbiran", teks: "Sokongan sangat besar (jika geran siap)", k: (m) => { if (Math.random() < 0.6) { kesanSemua(0.35 * m); return " Geran diserahkan kepada penduduk!"; } return " Proses ukur tanah belum siap."; } },
  { id: "peruntukanMasjid", kat: "kerajaan", sy: "kerajaan", ikon: "🕌", nama: "Salurkan peruntukan negeri kepada rumah ibadat", kos: 0, cd: 10, sk: "agama", teks: "Sokongan semua kaum", k: (m) => { kesanKaum(null, { melayu: 0.3 * m, cina: 0.2 * m, india: 0.2 * m }); } },
  // Pembangkang negeri
  { id: "tuntutADUN", kat: "pembangkang", sy: "pembangkang", ikon: "💢", nama: "Tuntut peruntukan ADUN pembangkang", kos: 0, cd: 12, sk: "rundingan", teks: "Jika berjaya: sokongan; jika tidak: tular", k: (m) => { if (Math.random() < clamp(0.2 + lvl("rundingan") * 0.03, 0.1, 0.6)) { kesanSemua(0.22 * m); return " Kerajaan negeri bersetuju!"; } S.viral = clamp(S.viral + 1, -50, 50); return " Ditolak, tetapi rakyat bersimpati."; } },
  { id: "bantahProjek", kat: "pembangkang", sy: "pembangkang", ikon: "🪧", nama: "Sertai penduduk bantah projek kontroversi negeri", kos: 1000, cd: 6, sk: "kepimpinan", teks: "Tular & sokongan", k: (m) => { S.viral = clamp(S.viral + 1.2 * m, -50, 50); kesanSemua(0.08 * m); } },
  { id: "laporSPRM", kat: "pembangkang", sy: "pembangkang", ikon: "🕵️", nama: "Buat laporan SPRM tentang projek negeri", kos: 0, cd: 12, sk: "integriti", teks: "Integriti & tular; tuduhan tidak berasas boleh memakan diri", k: (m) => { if (Math.random() < 0.7) { S.integ = clamp(S.integ + 1, 0, 100); S.viral = clamp(S.viral + 1.5, -50, 50); return " Laporan disambut media."; } S.viral = clamp(S.viral - 1, -50, 50); return " Laporan dianggap bermotif politik."; } },
  { id: "excoBayangan", kat: "pembangkang", sy: "pembangkang", ikon: "🕶️", nama: "Kenyataan Exco bayangan", kos: 0, cd: 3, sk: "media", teks: "Tular & pengaruh", k: (m) => { S.viral = clamp(S.viral + 0.8 * m, -50, 50); tambahPengaruh(0.3); } },
];
function jalanAktADUN(id) {
  const a = AKT_ADUN.find((x) => x.id === id); if (!a || !adunSaya()) return;
  if (a.sy && (a.sy === "kerajaan") !== kerajaanNegeri()) return toast("Aktiviti ini bukan untuk kedudukan anda sekarang.");
  if (a.sidang && !dewan().sidang[S.kerusi.nid]) return toast("Hanya boleh ketika DUN bersidang (April, Ogos, November).");
  const cd = "adun_" + id;
  if (sejukLagi(cd, a.cd)) return render();
  if (a.kos && !bayar(a.kos, $("#adun-src")?.value || "sendiri")) { delete S.cd[cd]; return render(); }
  const m = naik(a.sk, 0.05), nota = a.k(m); xp(a.sk, 6); tambahPengaruh(0.1);
  log(`${a.ikon} ${a.nama}: ${a.teks}.${typeof nota === "string" ? nota : ""}`, "baik");
  simpan(); render();
}
function kadAktivitiADUN() {
  if (!adunSaya()) return `<section class="kad"><h3>🎯 Aktiviti ADUN</h3><p class="kecil">Hanya untuk ADUN. Menangi kerusi DUN untuk membuka aktiviti khidmat kawasan, kerja DUN dan lain-lain.</p></section>`;
  const kn = kerajaanNegeri(), bersidang = !!dewan().sidang[S.kerusi.nid];
  const L = AKT_ADUN.filter((a) => !a.sy || (a.sy === "kerajaan") === kn), kat = SUBTAB._adunK && L.some((a) => a.kat === SUBTAB._adunK) ? SUBTAB._adunK : "kawasan";
  return `<section class="kad"><h3>🎯 Aktiviti ADUN ${esc(S.kerusi.dkod || "")} ${esc(S.kerusi.dnama || "")}</h3>
    <p class="kecil">${kn ? "Anda penyokong Kerajaan Negeri." : "Anda ADUN pembangkang."} ${bersidang ? "📜 DUN sedang bersidang." : "Aktiviti bertanda 📜 hanya ketika DUN bersidang."}</p>
    <div class="baris">Dana: ${pilihSumber("adun-src")}</div>
    <div class="baris">${Object.entries({ kawasan: "🏘️ Khidmat kawasan", dewan: "📜 Kerja DUN", kerajaan: "🤝 Penyokong kerajaan negeri", pembangkang: "🕶️ Pembangkang" }).filter(([k]) => L.some((a) => a.kat === k)).map(([k, l]) => `<button class="${k === kat ? "" : "kedua"}" onclick="SUBTAB._adunK='${k}';render()">${l}</button>`).join("")}</div>
    <div class="dana-grid">${L.filter((a) => a.kat === kat).map((a) => `<button ${a.sidang && !bersidang ? "disabled" : ""} onclick="jalanAktADUN('${a.id}')">${a.ikon} ${esc(a.nama)}${a.sidang ? " 📜" : ""}${labelCd("adun_" + a.id, a.cd)}<br><span class="kecil">${a.kos ? RM(a.kos) : "Tiada kos"} · ${esc(a.teks)}</span></button>`).join("")}</div></section>`;
}
{
  const _vd = vDUN;
  vDUN = function vDUN__wakilrakyat() {
    const h = _vd.apply(this, arguments); if (!h) return h;
    const ns = negeriSaya(), semua = Object.keys(nasional().negeri || {}), nid = semua.includes(SUBTAB._dunN) ? SUBTAB._dunN : ns || semua[0];
    return (nid === ns ? kadAktivitiADUN() : "") + h;
  };
}
