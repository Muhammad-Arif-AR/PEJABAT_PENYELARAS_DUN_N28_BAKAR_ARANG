// ============================================================
// ISU & ADUAN: tab digabungkan, lebih banyak isu & aduan, sehingga 2 isu serentak,
// setiap isu ada tempoh 2 minggu, notis apabila isu / aduan tinggal 1 minggu.
// Tab Kawasan & DM juga digabungkan (DM menjadi sub-tab Kawasan).
// State: S.isuL [{...isu, w}] (S.isu lama dipindahkan secara automatik)
// ============================================================

// ---------- Aduan tambahan ----------
[
  ["Infrastruktur", "Jalan runtuh selepas hujan lebat, laluan sekolah terputus", 15000, 40000],
  ["Infrastruktur", "Lampu isyarat di simpang utama rosak, kerap kemalangan", 3000, 8000],
  ["Infrastruktur", "Paip air utama pecah, bekalan terputus 3 hari", 5000, 15000],
  ["Infrastruktur", "Tiada laluan pejalan kaki ke sekolah, murid berjalan di tepi jalan", 8000, 20000],
  ["Infrastruktur", "Bonggol jalan terlalu tinggi, kenderaan rosak", 1000, 3000],
  ["Infrastruktur", "Hentian bas usang tanpa bumbung", 2000, 6000],
  ["Infrastruktur", "Talian internet lembap, anak sukar belajar dalam talian", 3000, 9000],
  ["Infrastruktur", "Gelanggang permainan kanak-kanak rosak dan berbahaya", 3000, 8000],
  ["Kebajikan", "Warga emas tinggal seorang diri, rumah hampir roboh", 6000, 18000],
  ["Kebajikan", "Keluarga asnaf tiada makanan selepas ketua keluarga meninggal", 1000, 3000],
  ["Kebajikan", "Anak OKU memerlukan kerusi roda baharu", 1500, 4000],
  ["Kebajikan", "Ibu tunggal perlukan bantuan yuran sekolah anak", 800, 2500],
  ["Kebajikan", "Mangsa kebakaran rumah memerlukan tempat tinggal sementara", 5000, 12000],
  ["Kebajikan", "Pesakit buah pinggang perlukan bantuan kos dialisis", 2000, 6000],
  ["Ekonomi", "Peniaga pasar malam dikenakan sewa tapak terlalu tinggi", 1500, 4000],
  ["Ekonomi", "Nelayan tidak dapat ke laut, enjin bot rosak", 3000, 8000],
  ["Ekonomi", "Belia menganggur mohon kursus kemahiran", 2000, 6000],
  ["Ekonomi", "Penoreh getah terjejas harga getah jatuh", 2000, 5000],
  ["Ekonomi", "Gerai penjaja dirobohkan tanpa notis", 2000, 5000],
  ["Keselamatan", "Kecurian motosikal berleluasa di taman perumahan", 2000, 5000],
  ["Keselamatan", "Kumpulan mat rempit berlumba setiap malam minggu", 1500, 4000],
  ["Keselamatan", "Penagih dadah berkeliaran berhampiran sekolah", 2000, 6000],
  ["Keselamatan", "Anjing liar menyerang kanak-kanak", 1000, 3000],
  ["Keselamatan", "Pecah rumah kerap berlaku, penduduk mahu CCTV", 4000, 10000],
  ["Kesihatan", "Klinik desa kekurangan doktor, pesakit menunggu lama", 3000, 9000],
  ["Kesihatan", "Kes denggi meningkat di kawasan perumahan", 2000, 6000],
  ["Kesihatan", "Ambulans lambat tiba kerana jalan sempit", 5000, 15000],
  ["Pendidikan", "Sekolah kekurangan meja dan kerusi", 3000, 8000],
  ["Pendidikan", "Bas sekolah tidak cukup, murid lewat ke sekolah", 4000, 10000],
  ["Pendidikan", "Bumbung kelas bocor setiap kali hujan", 5000, 12000],
  ["Pendidikan", "Tadika komuniti perlukan bantuan peralatan", 2000, 5000],
  ["Alam Sekitar", "Pembakaran terbuka menyebabkan jerebu setempat", 1000, 3000],
  ["Alam Sekitar", "Sungai tercemar sisa kilang, ikan mati", 5000, 15000],
  ["Alam Sekitar", "Tapak pelupusan haram berbau busuk", 3000, 9000],
  ["Alam Sekitar", "Kutipan sampah tidak menentu, sampah berlonggok", 1500, 4000],
  ["Tanah", "Penduduk kampung belum dapat geran tanah sejak puluhan tahun", 2000, 6000],
  ["Tanah", "Pertikaian sempadan tanah antara jiran", 500, 2000],
  ["Tanah", "Tanah wakaf dicerobohi pihak tidak bertanggungjawab", 1000, 4000],
  ["Pentadbiran", "Permohonan lesen perniagaan tertangguh berbulan-bulan", 500, 1500],
  ["Pentadbiran", "Bil cukai pintu dikenakan dua kali", 300, 1000],
  ["Agama", "Surau kampung perlukan baik pulih tandas dan tempat wuduk", 5000, 15000],
  ["Agama", "Kelas KAFA kekurangan guru", 2000, 5000],
].forEach(([k, t, a, b]) => { if (!ADUAN.some((x) => x.t === t)) ADUAN.push({ k, t, kos: [a, b] }); });

// ---------- Isu tambahan ----------
const _kk = (m, c, i) => ({ melayu: m, cina: c, india: i });
[
  { k: "Ekonomi", t: "Tarif elektrik naik untuk pengguna domestik", p: [
    { t: "Bengkel jimat elektrik untuk penduduk", kos: 3000, kesan: _kk(2, 2, 2), xp: "ekonomi" },
    { t: "Kenyataan media desak kerajaan tangguh kenaikan", kos: 0, kesan: _kk(2, 1, 1), cond: "pembangkang", vir: 2 },
    { t: "Terangkan rasional kenaikan kepada rakyat", kos: 0, kesan: _kk(-1, 0, -1), cond: "kerajaan" },
    { t: "Diam", kos: 0, kesan: _kk(-1, -1, -1) }] },
  { k: "Ekonomi", t: "Harga minyak masak paket bersubsidi sukar didapati", p: [
    { t: "Agih minyak masak di DM berpendapatan rendah", kos: 6000, kesan: _kk(3, 1, 3) },
    { t: "Laporkan kedai sorok stok kepada KPDN", kos: 0, kesan: _kk(1, 1, 1), integ: 0.5 },
    { t: "Diam", kos: 0, kesan: _kk(-1, 0, -1) }] },
  { k: "Ekonomi", t: "Kos sara hidup: harga sayur melonjak selepas banjir", p: [
    { t: "Anjur jualan sayur murah bersama peladang", kos: 5000, kesan: _kk(3, 2, 3), xp: "pertanian" },
    { t: "Hantar memorandum kepada kementerian", kos: 500, kesan: _kk(1, 1, 1) },
    { t: "Diam", kos: 0, kesan: _kk(-1, -1, -1) }] },
  { k: "Ekonomi", t: "Kadar pengangguran belia di {negeri} meningkat", p: [
    { t: "Karnival kerjaya & temu duga terbuka", kos: 8000, kesan: _kk(3, 2, 3), xp: "belia" },
    { t: "Program latihan TVET percuma", kos: 6000, kesan: _kk(2, 2, 2), xp: "pendidikan" },
    { t: "Diam", kos: 0, kesan: _kk(-2, -1, -2) }] },
  { k: "Bencana", t: "Tanah runtuh menimbus rumah di lereng bukit", p: [
    { t: "Turun padang & selaras bantuan mangsa", kos: 10000, kesan: _kk(5, 4, 5), xp: "krisis" },
    { t: "Lancar tabung bantuan mangsa", kos: 2000, kesan: _kk(3, 3, 3) },
    { t: "Posting simpati di media sosial", kos: 0, kesan: _kk(-2, -2, -2), vir: -3 }] },
  { k: "Bencana", t: "Ribut kencang menerbangkan bumbung puluhan rumah", p: [
    { t: "Sumbang zink & bahan binaan", kos: 9000, kesan: _kk(4, 4, 4) },
    { t: "Gotong-royong baiki rumah bersama jentera parti", kos: 3000, kesan: _kk(3, 2, 3), xp: "kepimpinan" },
    { t: "Diam", kos: 0, kesan: _kk(-2, -2, -2) }] },
  { k: "Bencana", t: "Jerebu teruk, IPU melebihi 200 di {kawasan}", p: [
    { t: "Agih topeng muka percuma", kos: 4000, kesan: _kk(2, 2, 2) },
    { t: "Desak tindakan diplomatik & penguatkuasaan pembakaran", kos: 0, kesan: _kk(1, 1, 1), vir: 1 },
    { t: "Diam", kos: 0, kesan: _kk(-1, -1, -1) }] },
  { k: "Skandal", t: "Pegawai majlis daerah ditahan SPRM atas dakwaan rasuah", p: [
    { t: "Gesa siasatan telus & lantik pegawai baharu", kos: 0, kesan: _kk(2, 2, 2), integ: 1 },
    { t: "Bertahan: tunggu proses mahkamah", kos: 0, kesan: _kk(-1, -1, -1), cond: "kerajaan" },
    { t: "Kecam habis-habisan di media sosial", kos: 500, kesan: _kk(2, 1, 1), vir: 4, cond: "pembangkang" },
    { t: "Diam", kos: 0, kesan: _kk(-1, -1, -1) }] },
  { k: "Skandal", t: "Tular video pemimpin parti lawan didakwa salah guna peruntukan", p: [
    { t: "Gesa SPRM siasat", kos: 0, kesan: _kk(1, 1, 1), integ: 0.5 },
    { t: "Kongsi video & serang habis-habisan", kos: 0, kesan: _kk(1, 0, 0), vir: 5, integ: -1 },
    { t: "Tidak mahu politik fitnah, fokus kerja rakyat", kos: 0, kesan: _kk(1, 1, 1), integ: 1 }] },
  { k: "Skandal", t: "Dakwaan projek jalan {kawasan} diberi kepada kroni", p: [
    { t: "Dedah dokumen tender kepada umum", kos: 1000, kesan: _kk(2, 2, 1), vir: 3, xp: "media" },
    { t: "Jelaskan proses tender telus", kos: 0, kesan: _kk(0, 0, 0), cond: "kerajaan", integ: 0.5 },
    { t: "Diam", kos: 0, kesan: _kk(-2, -2, -2) }] },
  { k: "Politik", t: "Khabar angin wakil rakyat {parti} mahu lompat parti", p: [
    { t: "Adakan sidang media nafikan khabar angin", kos: 1000, kesan: _kk(1, 1, 1), pengaruh: 1 },
    { t: "Kumpul pemimpin akar umbi, tunjuk perpaduan", kos: 4000, kesan: _kk(1, 1, 1), pengaruh: 2, xp: "kepimpinan" },
    { t: "Diam", kos: 0, kesan: _kk(-1, -1, -1), pengaruh: -1 }] },
  { k: "Politik", t: "Usul undi tidak percaya dibangkitkan dalam Dewan", p: [
    { t: "Lobi wakil rakyat bebas", kos: 5000, kesan: _kk(1, 1, 1), pengaruh: 2, xp: "rundingan" },
    { t: "Kenyataan sokongan kepada pendirian parti", kos: 0, kesan: _kk(0, 0, 0), pengaruh: 1 },
    { t: "Diam", kos: 0, kesan: _kk(0, 0, 0), pengaruh: -1 }] },
  { k: "Politik", t: "Perbalahan kerusi antara parti komponen gabungan tular", p: [
    { t: "Seru semua pihak berunding secara tertutup", kos: 0, kesan: _kk(1, 1, 1), pengaruh: 1 },
    { t: "Pertahan tuntutan parti sendiri di media", kos: 0, kesan: _kk(1, 0, 0), vir: 2, pengaruh: 1 },
    { t: "Diam", kos: 0, kesan: _kk(0, 0, 0) }] },
  { k: "Sosial", t: "Kes buli di sekolah {kawasan} tular", p: [
    { t: "Lawat keluarga mangsa & desak tindakan sekolah", kos: 2000, kesan: _kk(3, 3, 3), xp: "kebajikan" },
    { t: "Anjur kempen anti-buli di sekolah", kos: 4000, kesan: _kk(2, 2, 2), xp: "pendidikan" },
    { t: "Diam", kos: 0, kesan: _kk(-2, -2, -2) }] },
  { k: "Sosial", t: "Remaja terlibat lumba haram, 2 maut", p: [
    { t: "Program motosikal selamat untuk belia", kos: 4000, kesan: _kk(3, 2, 2), xp: "belia" },
    { t: "Desak polis tingkat rondaan", kos: 0, kesan: _kk(1, 1, 1) },
    { t: "Diam", kos: 0, kesan: _kk(-1, -1, -1) }] },
  { k: "Sosial", t: "Kes penipuan dalam talian menjerat warga emas", p: [
    { t: "Ceramah kesedaran scam bersama polis", kos: 2000, kesan: _kk(2, 2, 2), xp: "teknologi" },
    { t: "Sediakan talian bantuan mangsa", kos: 3000, kesan: _kk(2, 2, 2) },
    { t: "Diam", kos: 0, kesan: _kk(-1, -1, -1) }] },
  { k: "Pembangunan", t: "Projek perumahan terbengkalai, pembeli terkandas", p: [
    { t: "Bawa pembeli bertemu kementerian perumahan", kos: 1000, kesan: _kk(2, 3, 2), xp: "rundingan" },
    { t: "Desak pemaju disenarai hitam", kos: 0, kesan: _kk(1, 2, 1), vir: 1 },
    { t: "Diam", kos: 0, kesan: _kk(-1, -2, -1) }] },
  { k: "Pembangunan", t: "Cadangan lebuh raya baharu melalui tanah kampung", p: [
    { t: "Adakan dialog penduduk & pemaju", kos: 2000, kesan: _kk(3, 1, 1), xp: "rundingan" },
    { t: "Bantah projek, pertahan tanah rakyat", kos: 0, kesan: _kk(3, 0, 1), vir: 2 },
    { t: "Sokong projek demi pembangunan", kos: 0, kesan: _kk(-2, 2, 0) }] },
  { k: "Kesihatan", t: "Wabak influenza merebak di sekolah-sekolah", p: [
    { t: "Kempen vaksin & agih pelitup", kos: 5000, kesan: _kk(3, 3, 3), xp: "kesihatan" },
    { t: "Desak KKM tambah klinik bergerak", kos: 0, kesan: _kk(1, 1, 1) },
    { t: "Diam", kos: 0, kesan: _kk(-2, -2, -2) }] },
  { k: "Kesihatan", t: "Hospital daerah sesak, pesakit tidur di koridor", p: [
    { t: "Sumbang katil & peralatan", kos: 10000, kesan: _kk(4, 4, 4) },
    { t: "Bawa isu ke Dewan / media", kos: 0, kesan: _kk(2, 2, 2), vir: 2 },
    { t: "Diam", kos: 0, kesan: _kk(-2, -2, -2) }] },
  { k: "Alam Sekitar", t: "Pembalakan di kawasan tadahan air dibantah penduduk", p: [
    { t: "Sertai bantahan aman penduduk", kos: 0, kesan: _kk(2, 2, 2), vir: 2 },
    { t: "Desak kerajaan negeri batal lesen", kos: 0, kesan: _kk(2, 2, 2), cond: "pembangkang" },
    { t: "Pertahan lesen yang sah", kos: 0, kesan: _kk(-2, -1, -1), cond: "kerajaan" },
    { t: "Diam", kos: 0, kesan: _kk(-1, -1, -1) }] },
  { k: "Keselamatan", t: "Siri samun bersenjata di stesen minyak {kawasan}", p: [
    { t: "Sumbang CCTV & lampu kepada stesen", kos: 5000, kesan: _kk(2, 3, 2) },
    { t: "Anjur rondaan Rukun Tetangga bersama polis", kos: 2000, kesan: _kk(2, 2, 2), xp: "keselamatan" },
    { t: "Diam", kos: 0, kesan: _kk(-1, -2, -1) }] },
  { k: "Keselamatan", t: "Pencerobohan bot nelayan asing di perairan {negeri}", p: [
    { t: "Desak APMM tingkat rondaan", kos: 0, kesan: _kk(2, 1, 1) },
    { t: "Sumbangan kepada persatuan nelayan terjejas", kos: 5000, kesan: _kk(3, 2, 1) },
    { t: "Diam", kos: 0, kesan: _kk(-1, -1, -1) }] },
].forEach((x) => { if (!ISU.some((y) => y.t === x.t)) ISU.push(x); });

// ---------- Sehingga 10 isu serentak, tempoh 3 bulan (13 minggu) ----------
const MAKS_ISU = 10, TEMPOH_ISU = TEMPOH_MASALAH;
let _jawabIsu = false;
function isuL() { S.isuL ??= []; if (S.isu && !_jawabIsu) { S.isuL.push({ ...S.isu, w: S.minggu }); S.isu = null; } return S.isuL; }
const bakiIsu = (i) => i.w + TEMPOH_ISU - S.minggu;
{
  const _ib = isuBaru;
  isuBaru = function isuBaru__isuaduan() {
    const L = isuL(); if (L.length >= MAKS_ISU) return;
    for (let c = 0; c < 5; c++) {
      _ib(); const baru = S.isu; S.isu = null;
      if (baru && !L.some((x) => x.t === baru.t)) { L.push({ ...baru, w: S.minggu }); break; }
    }
  };
  const _jw = jawabIsu;
  jawabIsu = function jawabIsu__isuaduan(n, idx = 0) {
    const L = isuL(), it = L[idx]; if (!it) return;
    L.splice(idx, 1); S.isu = it; _jawabIsu = true;
    try { _jw(n); } finally { _jawabIsu = false; }
    if (S.isu) { L.splice(idx, 0, S.isu); S.isu = null; render(); } // bayaran gagal: isu kekal
  };
}
function isuMingguan() {
  const L = isuL();
  for (let i = L.length - 1; i >= 0; i--) if (bakiIsu(L[i]) <= 0) {
    kesanSemua(-0.5); penaltiMasalah(1.5); log(`Anda tidak memberi respons kepada isu "${L[i].t}" dalam 3 bulan. Rakyat kecewa (pengaruh −1.5).`, "buruk"); L.splice(i, 1);
  }
  if (Math.random() < 0.4) isuBaru(); // isu lebih kerap (selain isu biasa)
  if (Math.random() < 0.5) aduanBaru(); // aduan lebih kerap
  const a = S.aduan.filter((x) => x.had - x.umur <= 1).length, s = L.filter((x) => bakiIsu(x) <= 1).length;
  if (a || s) log(`⏳ Notis: ${[a ? `${a} aduan/permohonan` : "", s ? `${s} isu` : ""].filter(Boolean).join(" dan ")} tinggal 1 minggu sahaja. Lihat menu Kawasan → Isu Semasa dan Aduan & Permohonan.`, "penting");
}

// ---------- Paparan ----------
function vIsuSenarai() {
  const L = isuL();
  if (!L.length) return `<section class="kad"><p>Tiada isu panas buat masa ini. Isu baru muncul secara rawak (sehingga ${MAKS_ISU} isu serentak).</p></section>`;
  return `<section class="kad"><div class="baris">Bayar guna: ${pilihSumber("src-isu")}</div><p class="kecil">Setiap isu perlu dijawab dalam ${TEMPOH_ISU} minggu; jika tidak, rakyat kecewa.</p></section>` +
    L.map((i, idx) => { const b = bakiIsu(i); return `<section class="kad isu"><div class="kecil">${esc(i.k)} · <span class="${b <= 1 ? "merah" : ""}">⏳ ${b} minggu lagi${b <= 1 ? " — tindakan segera!" : ""}</span></div><h2>${esc(i.t)}</h2>
      ${i.p.map((p, n) => `<button class="pilihan" onclick="jawabIsu(${n},${idx})">${esc(p.t)}${p.kos ? ` <span class="kecil">(${RM(p.kos)})</span>` : ""}</button>`).join("")}</section>`; }).join("");
}
vIsu = function vIsu__isuaduan() {
  const L = isuL(), seg = L.filter((x) => bakiIsu(x) <= 1).length + S.aduan.filter((x) => x.had - x.umur <= 1).length;
  return (seg ? `<section class="kad"><p class="merah">⏳ <b>${seg}</b> isu/aduan tinggal 1 minggu sahaja.</p></section>` : "") +
    subTab("isu", [["isu", `📰 Isu Semasa (${L.length})`, vIsuSenarai], ["aduan", `📢 Aduan & Permohonan (${S.aduan.length})`, vAduan]]);
};
vKawasan = function vKawasan__isuaduan() {
  return subTab("kawasan", [["saya", "🏠 Kawasan Saya", vKawasanSaya, true], ["peta", "🗺️ Peta", vPeta, true], ["bantuan", "🎁 Bantuan", vBantuan, true], ["jelajah", "🔎 Jelajah", vJelajah, true]]);
};
// Tab lama "DM" & "Aduan" kini sub-tab
{
  const _r = render;
  render = function render__isuaduan() {
    if (S) {
      if (TAB === "dm") { TAB = "kawasan"; SUBTAB.kawasan = "saya"; }
      if (TAB === "aduan") { TAB = "isu"; SUBTAB.isu = "aduan"; }
      isuL();
    }
    return _r.apply(this, arguments);
  };
}
// Notis sebelum minggu seterusnya jika ada isu/aduan yang tinggal 1 minggu
if (typeof tekanMinggu === "function") {
  const _tm = tekanMinggu;
  tekanMinggu = function tekanMinggu__isuaduan() {
    if (S && S._amaranIsu !== S.minggu && typeof perkaraPenting === "function" && !perkaraPenting().length) {
      const a = S.aduan.filter((x) => x.had - x.umur <= 1), s = isuL().filter((x) => bakiIsu(x) <= 1);
      if (a.length || s.length) {
        S._amaranIsu = S.minggu;
        return modal("⏳ Notis: tinggal 1 minggu", `<p>Perkara berikut akan <b>tamat tempoh</b> minggu depan:</p><ul>${s.map((x) => `<li>📰 Isu: ${esc(x.t)}</li>`).join("")}${a.map((x) => `<li>📢 ${x.mohon ? "Permohonan" : "Aduan"}: ${esc(x.t)} (DM ${esc(DM[x.dm]?.nama || "")})</li>`).join("")}</ul>`,
          [["Lihat Isu & Aduan", () => { TAB = "isu"; SUBTAB.isu = s.length ? "isu" : "aduan"; render(); }], ["Teruskan juga", () => _tm()]]);
      }
    }
    return _tm.apply(this, arguments);
  };
}
if (typeof tambahanMingguan === "function") { const _tmi = tambahanMingguan; tambahanMingguan = function () { _tmi.apply(this, arguments); isuMingguan(); }; }
