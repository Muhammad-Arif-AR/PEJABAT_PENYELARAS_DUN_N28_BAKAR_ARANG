// ============================================================
// HARTA & ASET PERIBADI: motosikal, kereta, rumah, tanah dan lain-lain.
// Beli tunai atau pinjaman (deposit 10%), ada kos selenggara/cukai, nilai susut atau naik,
// sesetengah menjana pendapatan (sewa, hasil kebun). Setiap aset membuka aktiviti
// untuk menambah pengaruh & sokongan. Aset mewah menaikkan pengaruh dalam kalangan elit
// tetapi rakyat mungkin mempersoalkan gaya hidup anda.
// State: S.harta = [{ uid, id, nilai, w, pinjam: { baki, ans } | null, tunggak }], S.isytihar (minggu)
// ============================================================
const KAT_HARTA = { kenderaan: "🚗 Kenderaan", rumah: "🏠 Rumah & Bangunan", tanah: "🌴 Tanah & Kebun", lain: "💼 Lain-lain" };
// ubah: % perubahan nilai seminggu · sel: % kos selenggara/cukai/insurans seminggu · hasil: % pendapatan seminggu
const HARTA = [
  { id: "kapcai", kat: "kenderaan", ikon: "🛵", nama: "Motosikal kapcai 110cc", harga: 5500, ubah: -0.15, sel: 0.12, img: 0.01, teks: "Mudah masuk lorong kampung; nampak merakyat", akt: ["ronda"] },
  { id: "moto250", kat: "kenderaan", ikon: "🏍️", nama: "Motosikal 250cc", harga: 22000, ubah: -0.15, sel: 0.1, img: 0.01, teks: "Disukai belia; boleh sertai konvoi", akt: ["ronda", "konvoi"] },
  { id: "kompak", kat: "kenderaan", ikon: "🚗", nama: "Kereta kompak buatan tempatan", harga: 45000, ubah: -0.18, sel: 0.1, img: 0.01, teks: "Jimat & sederhana", akt: ["jelajah"] },
  { id: "sedan", kat: "kenderaan", ikon: "🚘", nama: "Kereta sedan buatan tempatan", harga: 95000, ubah: -0.18, sel: 0.09, img: 0.005, teks: "Selesa untuk program rasmi", akt: ["jelajah"] },
  { id: "mpv", kat: "kenderaan", ikon: "🚐", nama: "MPV 7 tempat duduk", harga: 160000, ubah: -0.18, sel: 0.08, teks: "Boleh bawa pasukan & pegawai", akt: ["jelajah", "bawaPasukan"] },
  { id: "pikap", kat: "kenderaan", ikon: "🛻", nama: "Pikap 4x4", harga: 135000, ubah: -0.15, sel: 0.09, teks: "Boleh redah kawasan pedalaman & banjir", akt: ["jelajah", "banjir"] },
  { id: "suv", kat: "kenderaan", ikon: "🚙", nama: "SUV mewah import", harga: 480000, ubah: -0.25, sel: 0.08, mewah: true, teks: "Imej hebat di mata elit; rakyat mungkin mempersoal", akt: ["jelajah"] },
  { id: "eksekutif", kat: "kenderaan", ikon: "🏎️", nama: "Kereta mewah eksekutif import", harga: 650000, ubah: -0.25, sel: 0.08, mewah: true, teks: "Status tinggi; risiko imej", akt: ["jelajah"] },
  { id: "vanKempen", kat: "kenderaan", ikon: "📢", nama: "Van kempen berpembesar suara", harga: 120000, ubah: -0.15, sel: 0.1, teks: "Kempen bergerak keliling kawasan", akt: ["kempenBergerak"] },
  { id: "pentas", kat: "kenderaan", ikon: "🚚", nama: "Lori pentas bergerak", harga: 180000, ubah: -0.15, sel: 0.1, teks: "Ceramah di mana-mana tanpa sewa pentas", akt: ["ceramahLori", "kempenBergerak"] },
  { id: "bot", kat: "kenderaan", ikon: "🚤", nama: "Bot gentian kaca & enjin sangkut", harga: 35000, ubah: -0.12, sel: 0.1, teks: "Untuk kawasan pantai, sungai & banjir", akt: ["banjir", "nelayan"] },
  { id: "rKampung", kat: "rumah", ikon: "🛖", nama: "Rumah kampung di kawasan", harga: 150000, ubah: 0.06, sel: 0.03, img: 0.02, teks: "Anak jati kawasan; mudah didekati", akt: ["jamuanLaman"] },
  { id: "teres", kat: "rumah", ikon: "🏘️", nama: "Rumah teres 2 tingkat", harga: 420000, ubah: 0.08, sel: 0.04, teks: "Rumah keluarga di taman perumahan", akt: ["rumahTerbuka"] },
  { id: "kondo", kat: "rumah", ikon: "🏢", nama: "Kondominium di bandar", harga: 650000, ubah: 0.06, sel: 0.05, teks: "Dekat pusat pentadbiran; boleh disewakan", hasil: 0.07, akt: [] },
  { id: "banglo", kat: "rumah", ikon: "🏡", nama: "Banglo", harga: 1500000, ubah: 0.08, sel: 0.05, mewah: true, teks: "Tempat rumah terbuka besar; imej mewah", akt: ["rumahTerbuka", "makanMalam"] },
  { id: "rSewa", kat: "rumah", ikon: "🔑", nama: "Rumah teres untuk disewakan", harga: 380000, ubah: 0.08, sel: 0.04, hasil: 0.09, teks: "Pendapatan sewa bulanan", akt: [] },
  { id: "kedai", kat: "rumah", ikon: "🏬", nama: "Rumah kedai 3 tingkat di pekan", harga: 1200000, ubah: 0.09, sel: 0.04, hasil: 0.1, teks: "Sewa tinggi; tingkat bawah boleh jadi pusat khidmat", akt: ["pusatKhidmat"] },
  { id: "tLot", kat: "tanah", ikon: "📐", nama: "Tanah lot rumah 0.25 ekar", harga: 80000, ubah: 0.12, sel: 0.01, teks: "Nilai naik; boleh diwakafkan", akt: ["wakaf"] },
  { id: "getah", kat: "tanah", ikon: "🌳", nama: "Kebun getah 3 ekar", harga: 120000, ubah: 0.07, sel: 0.02, hasil: 0.08, turun: true, teks: "Hasil ikut harga getah; dekat dengan pekebun kecil", akt: ["pekebun"] },
  { id: "sawit", kat: "tanah", ikon: "🌴", nama: "Ladang sawit 10 ekar", harga: 450000, ubah: 0.08, sel: 0.02, hasil: 0.12, turun: true, teks: "Hasil tinggi ikut harga BTS", akt: ["pekebun"] },
  { id: "sawah", kat: "tanah", ikon: "🌾", nama: "Tanah sawah 5 ekar", harga: 200000, ubah: 0.06, sel: 0.02, hasil: 0.05, turun: true, teks: "Disewa kepada pesawah; dekat dengan petani", akt: ["tanamPadi"] },
  { id: "komersial", kat: "tanah", ikon: "🏗️", nama: "Lot tanah komersial di pekan", harga: 900000, ubah: 0.15, sel: 0.01, teks: "Pelaburan; nilai naik paling cepat", akt: ["wakaf"] },
  { id: "baju", kat: "lain", ikon: "👔", nama: "Set baju Melayu, batik & sut rasmi", harga: 3500, ubah: -0.3, sel: 0, img: 0.01, teks: "Penampilan kemas di majlis rasmi (pengaruh)", akt: [] },
  { id: "media", kat: "lain", ikon: "🎥", nama: "Kamera, dron & peralatan siaran langsung", harga: 15000, ubah: -0.3, sel: 0.05, teks: "Kandungan media sosial sendiri", akt: ["vlog"] },
  { id: "jam", kat: "lain", ikon: "⌚", nama: "Jam tangan mewah", harga: 85000, ubah: 0.02, sel: 0.01, mewah: true, teks: "Status di kalangan elit; mudah jadi tular negatif", akt: [] },
  { id: "pejabat", kat: "lain", ikon: "🏛️", nama: "Bangunan markas / bilik gerakan peribadi", harga: 250000, ubah: 0.06, sel: 0.05, teks: "Markas jentera kekal (jentera & sokongan)", akt: ["markas"] },
  { id: "basikal", kat: "kenderaan", ikon: "🚲", nama: "Basikal lipat / basikal gunung", harga: 2500, ubah: -0.2, sel: 0.05, img: 0.005, teks: "Imej sihat & merakyat", akt: ["kayuhan"] },
  { id: "ev", kat: "kenderaan", ikon: "🔋", nama: "Kereta elektrik (EV)", harga: 150000, ubah: -0.22, sel: 0.05, teks: "Imej moden & mesra alam; disukai pengundi muda bandar", akt: ["jelajah", "pandu"] },
  { id: "suvTempatan", kat: "kenderaan", ikon: "🚙", nama: "SUV 7 tempat buatan tempatan", harga: 130000, ubah: -0.18, sel: 0.08, teks: "Selesa untuk keluarga & pasukan kecil", akt: ["jelajah", "bawaPasukan"] },
  { id: "basMini", kat: "kenderaan", ikon: "🚌", nama: "Bas mini 25 tempat duduk", harga: 220000, ubah: -0.15, sel: 0.1, teks: "Bawa penyokong ke ceramah & program", akt: ["basBawa", "lawatanSambil"] },
  { id: "klasik", kat: "kenderaan", ikon: "🚗", nama: "Kereta klasik (koleksi)", harga: 180000, ubah: 0.05, sel: 0.06, mewah: true, teks: "Koleksi peribadi; menarik perhatian di pameran", akt: ["pameranKlasik"] },
  { id: "kapalLayar", kat: "kenderaan", ikon: "🛥️", nama: "Bot mewah persiaran (yacht)", harga: 2200000, ubah: -0.2, sel: 0.12, mewah: true, teks: "Jamu tetamu VIP; risiko besar jika tular", akt: ["jamuVIP"] },
  { id: "homestay", kat: "rumah", ikon: "🏕️", nama: "Rumah inap desa (homestay)", harga: 280000, ubah: 0.06, sel: 0.05, hasil: 0.1, teks: "Hasil pelancong; program anak angkat", akt: ["anakAngkat"] },
  { id: "dewan", kat: "rumah", ikon: "🏟️", nama: "Dewan serbaguna persendirian", harga: 550000, ubah: 0.05, sel: 0.05, hasil: 0.06, teks: "Disewa untuk kenduri; boleh dipinjam percuma kepada penduduk", akt: ["dewanPercuma", "ceramahDewan"] },
  { id: "rehat", kat: "rumah", ikon: "🏖️", nama: "Rumah rehat tepi pantai / tanah tinggi", harga: 900000, ubah: 0.07, sel: 0.05, mewah: true, hasil: 0.04, teks: "Tempat retret pimpinan; disewakan bila kosong", akt: ["retret"] },
  { id: "luarNegara", kat: "rumah", ikon: "✈️", nama: "Apartmen di luar negara", harga: 3500000, ubah: 0.05, sel: 0.06, mewah: true, hasil: 0.05, teks: "Pelaburan; sangat berisiko jika didedahkan media", akt: [] },
  { id: "durian", kat: "tanah", ikon: "🌳", nama: "Dusun durian 4 ekar", harga: 260000, ubah: 0.08, sel: 0.02, hasil: 0.09, turun: true, teks: "Hasil bermusim; pesta durian untuk rakyat", akt: ["pestaDurian"] },
  { id: "kolam", kat: "tanah", ikon: "🐟", nama: "Kolam ternakan ikan air tawar", harga: 90000, ubah: 0.04, sel: 0.05, hasil: 0.1, turun: true, teks: "Hasil ikan; pertandingan memancing", akt: ["pancing"] },
  { id: "lembu", kat: "tanah", ikon: "🐄", nama: "Ladang lembu (20 ekor)", harga: 160000, ubah: 0.03, sel: 0.06, hasil: 0.08, turun: true, teks: "Hasil ternakan; sumbang lembu korban", akt: ["korban"] },
  { id: "nanas", kat: "tanah", ikon: "🍍", nama: "Kebun nanas & pisang 5 ekar", harga: 110000, ubah: 0.06, sel: 0.03, hasil: 0.08, turun: true, teks: "Hasil cepat; agih hasil kepada penduduk", akt: ["agihHasil"] },
  { id: "khemah", kat: "lain", ikon: "⛺", nama: "Set khemah, kerusi meja & sistem PA", harga: 25000, ubah: -0.2, sel: 0.05, teks: "Pinjamkan untuk kenduri & kematian penduduk", akt: ["pinjamKhemah"] },
  { id: "podcast", kat: "lain", ikon: "🎙️", nama: "Studio podcast & siaran mini", harga: 40000, ubah: -0.25, sel: 0.05, teks: "Rancangan bual bicara sendiri", akt: ["podcast", "vlog"] },
  { id: "seni", kat: "lain", ikon: "🖼️", nama: "Koleksi lukisan & barang antik", harga: 200000, ubah: 0.06, sel: 0.01, mewah: true, teks: "Boleh dilelong untuk amal", akt: ["lelongAmal"] },
  { id: "genset", kat: "lain", ikon: "⚡", nama: "Generator & bot penyelamat (kit bencana)", harga: 30000, ubah: -0.15, sel: 0.05, teks: "Sedia membantu ketika banjir & bekalan elektrik terputus", akt: ["banjir", "pinjamKhemah"] },
];
const AKT_HARTA = {
  ronda: { ikon: "🛵", nama: "Ronda kampung & singgah kedai kopi", kos: 50, cd: 1, teks: "DM paling lemah naik", k: () => { _lemah(0.3); xp("pengundi", 4); } },
  konvoi: { ikon: "🏍️", nama: "Sertai konvoi motosikal belia", kos: 300, cd: 3, teks: "Ahli baru belia & tular", k: () => { ahliBaru(4); _vir(0.6); xp("belia", 5); } },
  jelajah: { ikon: "🚗", nama: "Jelajah seluruh kawasan dengan kenderaan sendiri", kos: 250, cd: 2, teks: "Sokongan semua DM", k: () => { kesanSemua(0.05); xp("pengundi", 4); } },
  bawaPasukan: { ikon: "🚐", nama: "Bawa pasukan pegawai ziarah rumah ke rumah", kos: 500, cd: 3, teks: "DM paling lemah naik banyak", k: () => _lemah(0.8) },
  banjir: { ikon: "🛶", nama: "Hantar bantuan ke kawasan terputus hubungan", kos: 1500, cd: 4, teks: "Sokongan semua DM banyak & tular", k: () => { kesanSemua(0.12); _vir(1.5); xp("kebajikan", 6); } },
  kempenBergerak: { ikon: "📢", nama: "Kempen bergerak keliling kawasan", kos: 600, cd: 2, teks: "Tular & sokongan semua DM", k: () => { _vir(1); kesanSemua(0.05); } },
  ceramahLori: { ikon: "🎤", nama: "Ceramah atas lori pentas di pekan", kos: 1000, cd: 3, teks: "Sokongan semua DM & XP Pidato", k: () => { kesanSemua(0.08); xp("pidato", 8); } },
  nelayan: { ikon: "🎣", nama: "Turun ke laut bersama nelayan", kos: 300, cd: 3, teks: "Sokongan Melayu & lain-lain", k: () => _kaum({ melayu: 0.15, lain: 0.15 }) },
  jamuanLaman: { ikon: "🍛", nama: "Jamuan kampung di laman rumah", kos: 1200, cd: 4, teks: "Sokongan semua DM & pengaruh", k: () => { kesanSemua(0.06); tambahPengaruh(0.5); } },
  rumahTerbuka: { ikon: "🎉", nama: "Rumah terbuka / kenduri di rumah", kos: 3000, cd: 8, teks: "Pengaruh besar & sokongan semua kaum", k: () => { tambahPengaruh(1.5); _kaum({ melayu: 0.15, cina: 0.15, india: 0.15, lain: 0.15 }); } },
  makanMalam: { ikon: "🍽️", nama: "Makan malam bersama tokoh korporat & pimpinan", kos: 6000, cd: 8, teks: "Pengaruh besar, tabung parti & XP Rangkaian", k: () => { tambahPengaruh(2); masukDana(5000, "makan malam di banglo", true); xp("rangkaian", 10); } },
  pusatKhidmat: { ikon: "🏪", nama: "Buka kaunter khidmat rakyat di tingkat bawah", kos: 1500, cd: 4, teks: "Sokongan semua DM & XP Kebajikan", k: () => { kesanSemua(0.07); xp("kebajikan", 6); } },
  wakaf: { ikon: "🕌", nama: "Wakaf / dermakan tanah untuk surau, dewan atau sekolah", kos: 0, cd: 0, buang: true, teks: "Aset diserahkan; pengaruh & sokongan sangat besar", k: (h) => { tambahPengaruh(Math.min(8, 2 + h.nilai / 100000)); kesanSemua(Math.min(0.6, 0.15 + h.nilai / 2000000)); _int(2); } },
  pekebun: { ikon: "🧑‍🌾", nama: "Program bersama pekebun kecil di kebun sendiri", kos: 800, cd: 4, teks: "Sokongan Melayu & lain-lain, XP Pertanian", k: () => { _kaum({ melayu: 0.15, lain: 0.1 }); xp("pertanian", 6); } },
  tanamPadi: { ikon: "🌾", nama: "Gotong-royong menanam padi bersama pesawah", kos: 600, cd: 4, teks: "Sokongan Melayu & tular", k: () => { _kaum({ melayu: 0.2 }); _vir(0.8); } },
  vlog: { ikon: "🎥", nama: "Rakam & siar vlog program di kawasan", kos: 200, cd: 1, teks: "Tular naik", k: () => { _vir(0.8); xp("media", 4); } },
  markas: { ikon: "🏛️", nama: "Taklimat jentera di markas sendiri", kos: 800, cd: 4, teks: "Jentera (peluang) & sokongan", k: () => { kesanSemua(0.03); return _jent(0.35); } },
};
const AKT_HARTA_X = {
  kayuhan: { ikon: "🚲", nama: "Kayuhan santai bersama komuniti", kos: 150, cd: 2, teks: "Sokongan semua DM & ahli baru belia", k: () => { kesanSemua(0.03); ahliBaru(2); } },
  pandu: { ikon: "🔋", nama: "Kempen hijau: pandu uji EV bersama belia bandar", kos: 500, cd: 4, teks: "Tular & sokongan Cina", k: () => { _vir(1.2); _kaum({ cina: 0.12 }); } },
  basBawa: { ikon: "🚌", nama: "Bawa penyokong ke ceramah besar", kos: 700, cd: 3, teks: "Jentera (peluang) & pengaruh", k: () => { tambahPengaruh(0.6); return _jent(0.25); } },
  lawatanSambil: { ikon: "🧳", nama: "Lawatan sambil belajar warga emas / pelajar", kos: 2000, cd: 6, teks: "Sokongan semua DM banyak", k: () => kesanSemua(0.1) },
  pameranKlasik: { ikon: "🏁", nama: "Pameran kereta klasik & karnival", kos: 1500, cd: 6, teks: "Tular & ahli baru", k: () => { _vir(1.5); ahliBaru(4); } },
  jamuVIP: { ikon: "🥂", nama: "Jamu tokoh korporat & pimpinan di atas bot", kos: 15000, cd: 8, teks: "Pengaruh sangat besar & tabung; risiko tular negatif", k: () => { tambahPengaruh(3); masukDana(12000, "jamuan VIP", true); if (Math.random() < 0.3) { _vir(-4); return " ⚠️ Gambar jamuan tular dan dikritik netizen!"; } } },
  anakAngkat: { ikon: "🏕️", nama: "Program anak angkat & pelancong ke kampung", kos: 800, cd: 4, teks: "Sokongan semua DM & XP Budaya", k: () => { kesanSemua(0.05); xp("budaya", 6); } },
  dewanPercuma: { ikon: "🏟️", nama: "Pinjamkan dewan percuma untuk kenduri penduduk", kos: 0, cd: 3, teks: "Sokongan semua DM (hilang sewa minggu ini)", k: () => { kesanSemua(0.06); pendapatanPeribadi(-1000, "Sewa dewan dikecualikan"); } },
  ceramahDewan: { ikon: "🎤", nama: "Forum & ceramah di dewan sendiri", kos: 600, cd: 3, teks: "Sokongan semua DM & XP Pidato", k: () => { kesanSemua(0.06); xp("pidato", 6); } },
  retret: { ikon: "🏖️", nama: "Retret pimpinan parti & gabungan", kos: 5000, cd: 8, teks: "Pengaruh & hubungan gabungan naik banyak", k: () => { tambahPengaruh(1.5); ubahHub(2); } },
  pestaDurian: { ikon: "🍈", nama: "Pesta durian percuma untuk rakyat", kos: 2500, cd: 13, teks: "Sokongan semua kaum & tular", k: () => { _kaum({ melayu: 0.15, cina: 0.25, india: 0.15, lain: 0.15 }); _vir(1.5); } },
  pancing: { ikon: "🎣", nama: "Pertandingan memancing di kolam", kos: 1500, cd: 6, teks: "Ahli baru & sokongan semua DM", k: () => { ahliBaru(5); kesanSemua(0.04); } },
  korban: { ikon: "🐄", nama: "Sumbang lembu korban kepada masjid & surau", kos: 0, cd: 26, teks: "Sokongan Melayu banyak & pengaruh (nilai ternakan turun)", k: (h) => { h.nilai = Math.round(h.nilai * 0.85); _kaum({ melayu: 0.4 }); tambahPengaruh(1.5); xp("agama", 6); } },
  agihHasil: { ikon: "🍍", nama: "Agih hasil kebun kepada penduduk", kos: 300, cd: 4, teks: "Sokongan semua DM", k: () => kesanSemua(0.05) },
  pinjamKhemah: { ikon: "⛺", nama: "Pinjamkan khemah & PA untuk kenduri / kematian", kos: 200, cd: 2, teks: "DM paling lemah naik & sokongan", k: () => { _lemah(0.4); kesanSemua(0.02); } },
  podcast: { ikon: "🎙️", nama: "Rakam podcast bual bicara isu semasa", kos: 300, cd: 2, teks: "Tular & XP Media", k: () => { _vir(1); xp("media", 6); } },
  lelongAmal: { ikon: "🔨", nama: "Lelong koleksi untuk dana amal", kos: 0, cd: 0, buang: true, teks: "Aset dilelong; hasil disalur kepada asnaf (pengaruh & sokongan besar)", k: (h) => { tambahPengaruh(Math.min(6, 1.5 + h.nilai / 100000)); kesanSemua(Math.min(0.5, 0.1 + h.nilai / 1500000)); _vir(2); } },
};
Object.assign(AKT_HARTA, AKT_HARTA_X);
const infoHarta = (id) => HARTA.find((h) => h.id === id);
function harta() { return (S.harta ??= []); }
const nilaiHarta = () => harta().reduce((a, h) => a + h.nilai, 0);
const hutangHarta = () => harta().reduce((a, h) => a + (h.pinjam?.baki || 0), 0);
const mewahSaya = () => harta().filter((h) => infoHarta(h.id).mewah).length;
const TEMPOH_PINJAM = { kenderaan: 260, rumah: 520, tanah: 520, lain: 104 };
const KADAR_PINJAM = 0.04;
const milikHarta = (id) => harta().some((h) => h.id === id);
function beliHarta(id, cara) {
  const H = infoHarta(id); if (!H) return;
  if (milikHarta(id)) return toast(`Anda sudah memiliki ${H.nama}. Jual dahulu jika mahu membeli semula.`);
  let pinjam = null;
  if (cara === "pinjam") {
    if (H.harga < 20000) return toast("Pinjaman hanya untuk aset RM20,000 ke atas.");
    const dep = Math.round(H.harga * 0.1), wk = TEMPOH_PINJAM[H.kat], jumlah = Math.round((H.harga - dep) * (1 + KADAR_PINJAM * wk / 52));
    if (hutangHarta() + jumlah > Math.max(300000, (S.wang + nilaiHarta()) * 2)) return toast("Bank menolak: hutang anda sudah terlalu tinggi.");
    if (!bayar(dep, "sendiri")) return render();
    pinjam = { baki: jumlah, ans: Math.ceil(jumlah / wk) };
  } else if (!bayar(H.harga, "sendiri")) return render();
  S.hartaUid = (S.hartaUid || 0) + 1;
  harta().push({ uid: S.hartaUid, id, nilai: H.harga, w: S.minggu, pinjam, tunggak: 0 });
  tambahPengaruh(H.mewah ? 1 : 0.3);
  if (H.mewah) { _vir(-0.5); kesanSemua(-0.03); }
  log(`${H.ikon} Anda membeli ${H.nama} (${RM(H.harga)})${pinjam ? ` secara pinjaman: deposit ${RM(H.harga * 0.1)}, ansuran ${RM(pinjam.ans)} seminggu` : " secara tunai"}.${H.mewah ? " Ada rakyat mula bercakap tentang gaya hidup anda." : ""}`, H.mewah ? "" : "baik");
  simpan(); render();
}
function jualHarta(uid) {
  const i = harta().findIndex((h) => h.uid === uid); if (i < 0) return;
  const h = harta()[i], H = infoHarta(h.id), hasil = Math.round(h.nilai * 0.95) - (h.pinjam?.baki || 0);
  if (hasil < 0 && S.wang < -hasil) return toast(`Perlu ${RM(-hasil)} untuk menjelaskan baki pinjaman.`);
  harta().splice(i, 1);
  pendapatanPeribadi(hasil, `Jual ${H.nama}`);
  log(`💰 Anda menjual ${H.nama} pada ${RM(h.nilai * 0.95)}${h.pinjam ? ` (baki pinjaman ${RM(h.pinjam.baki)} dijelaskan)` : ""}. Bersih ${RM(hasil)}.`);
  simpan(); render();
}
function jelasPinjam(uid) {
  const h = harta().find((x) => x.uid === uid); if (!h?.pinjam) return;
  const bayarPenuh = Math.round(h.pinjam.baki * 0.9); // rebat faedah 10% jika dijelaskan awal
  if (!bayar(bayarPenuh, "sendiri")) return render();
  h.pinjam = null; h.tunggak = 0; log(`🏦 Pinjaman ${infoHarta(h.id).nama} dijelaskan awal (${RM(bayarPenuh)}, termasuk rebat).`, "baik");
  simpan(); render();
}
function aktHarta(uid, aid) {
  const h = harta().find((x) => x.uid === uid), A = AKT_HARTA[aid]; if (!h || !A) return;
  const H = infoHarta(h.id), cd = `ah_${uid}_${aid}`;
  if (A.buang) {
    if (h.pinjam) return toast("Jelaskan pinjaman dahulu sebelum menyerahkan aset ini.");
    if (!h._sah) { return modal(`${A.ikon} Sahkan`, `<p>${esc(A.nama)}: <b>${esc(H.nama)}</b> (nilai ${RM(h.nilai)}) akan <b>diserahkan dan tidak lagi menjadi milik anda</b>. Teruskan?</p>`, [["Ya, serahkan", () => { h._sah = true; aktHarta(uid, aid); }], ["Batal", () => {}]]); }
    delete h._sah;
    harta().splice(harta().indexOf(h), 1); A.k(h);
    log(aid === "wakaf" ? `${A.ikon} Anda mewakafkan ${H.nama} (nilai ${RM(h.nilai)}) untuk kegunaan masyarakat. Rakyat amat menghargainya!` : `${A.ikon} ${H.nama} dilelong (${RM(h.nilai)}) dan seluruh hasilnya disalurkan kepada asnaf. Rakyat amat menghargainya!`, "baik penting");
    return simpan(), render();
  }
  if (sejukLagi(cd, A.cd)) return render();
  if (A.kos && !bayar(A.kos, "sendiri")) { delete S.cd[cd]; return render(); }
  const nota = (typeof (_n = A.k(h)) === "string" ? _n : "");
  log(`${A.ikon} ${A.nama} (${H.nama}): ${A.teks}.${nota}`, "baik");
  simpan(); render();
}
function isytiharHarta() {
  if (S.isytihar != null && S.minggu - S.isytihar < 52) return toast("Pengisytiharan harta dibuat setahun sekali.");
  S.isytihar = S.minggu; _int(2); tambahPengaruh(0.5);
  const m = mewahSaya();
  if (m >= 2) { _vir(-1.5); log(`📄 Anda mengisytiharkan harta (${RM(nilaiHarta())}). Integriti naik, tetapi netizen mempersoal ${m} aset mewah anda.`); }
  else log(`📄 Anda mengisytiharkan harta secara terbuka (${RM(nilaiHarta())}). Rakyat menghargai ketelusan anda.`, "baik");
  simpan(); render();
}
function hartaMingguan() {
  if (!S.harta?.length) return;
  const hargaKomoditi = 0.8 + Math.random() * 0.4;
  let sel = 0, hasil = 0;
  [...harta()].forEach((h) => {
    const H = infoHarta(h.id); if (!H) return;
    h.nilai = Math.max(Math.round(H.harga * 0.1), Math.round(h.nilai * (1 + (H.ubah + (Math.random() - 0.5) * 0.1) / 100)));
    sel += Math.round(H.harga * H.sel / 100);
    if (H.hasil) hasil += typeof hasilHarta === "function" ? hasilHarta(h, false, hargaKomoditi) : Math.round(H.harga * H.hasil / 100 * (H.turun ? hargaKomoditi : 1));
    // kesan imej mingguan
    if (H.img) kesanSemua(H.img);
    if (H.mewah) { tambahPengaruh(0.04); kesanSemua(-0.008); }
    if (h.id === "luarNegara" && Math.random() < 0.015) { _vir(-5); _int(-3); log(`📰 Media mendedahkan pemilikan ${H.nama} anda. Netizen mempersoal sumber kekayaan anda!`, "buruk penting"); }
    else tambahPengaruh(0.01);
    if (h.pinjam) {
      if (S.wang >= h.pinjam.ans) { ubahWang(-h.pinjam.ans, `Ansuran pinjaman ${H.nama}`); h.pinjam.baki -= h.pinjam.ans; h.tunggak = 0; if (h.pinjam.baki <= 0) { h.pinjam = null; log(`🏦 Pinjaman ${H.nama} selesai dibayar. Aset kini milik penuh anda.`, "baik"); } }
      else if (++h.tunggak >= 4) {
        harta().splice(harta().indexOf(h), 1); tambahPengaruh(-3); _int(-2); _vir(-2);
        // Aset dilelong pada 70% nilai; baki pinjaman yang tidak tertampung kekal sebagai hutang peribadi (lihat muflis.js)
        const lelong = Math.round((h.nilai || H.harga) * 0.7), beza = lelong - h.pinjam.baki;
        if (beza) ubahWang(beza, beza > 0 ? `Lebihan hasil lelongan ${H.nama}` : `Baki pinjaman ${H.nama} selepas lelongan`);
        log(`🚨 ${H.nama} ditarik balik dan dilelong oleh bank kerana tunggakan ansuran 4 minggu (hasil lelongan ${RM(lelong)}). ${beza < 0 ? `Baki pinjaman ${RM(-beza)} masih perlu anda bayar.` : beza > 0 ? `Lebihan ${RM(beza)} dikembalikan kepada anda.` : ""} Berita tersebar.`, "buruk penting");
      } else log(`⚠️ Ansuran ${H.nama} tertunggak (${h.tunggak}/4 minggu). Aset akan ditarik jika tidak dibayar.`, "buruk");
    }
  });
  if (sel) pendapatanPeribadi(-sel, "Selenggara, cukai & insurans harta");
  if (hasil) pendapatanPeribadi(hasil, "Sewa & hasil harta");
}
// ---------- Paparan ----------
function ringkasanHarta() {
  const L = harta(), anggarSel = L.reduce((a, h) => a + Math.round(infoHarta(h.id).harga * infoHarta(h.id).sel / 100), 0), anggarHasil = L.reduce((a, h) => a + Math.round(infoHarta(h.id).harga * (infoHarta(h.id).hasil || 0) / 100), 0);
  return `<section class="kad"><div class="harta-ring"><div><span class="kecil">Nilai harta</span><b>${RM(nilaiHarta())}</b></div><div><span class="kecil">Baki pinjaman</span><b class="merah">${RM(hutangHarta())}</b></div><div><span class="kecil">Selenggara/mgg</span><b class="merah">−${RM(anggarSel)}</b></div><div><span class="kecil">Sewa & hasil/mgg</span><b class="hijau">${RM(anggarHasil)}</b></div></div>
    <button class="kedua kecil" onclick="isytiharHarta()">📄 Isytihar harta secara terbuka${S.isytihar != null && S.minggu - S.isytihar < 52 ? ` (lagi ${52 - (S.minggu - S.isytihar)} mgg)` : ""}</button></section>`;
}
function vHartaSaya() {
  const L = harta();
  if (!L.length) return ringkasanHarta() + `<section class="kad"><p class="kecil">Anda belum memiliki sebarang harta. Pergi ke <b>🛒 Beli Harta</b> untuk membeli.</p><button onclick="SUBTAB.harta='beli';render()">🛒 Beli Harta</button></section>`;
  const kumpul = Object.entries(KAT_HARTA).map(([kat, nama]) => [nama, L.filter((h) => infoHarta(h.id).kat === kat)]).filter(([, x]) => x.length);
  return ringkasanHarta() + kumpul.map(([nama, xs]) => `<section class="kad"><h3>${nama} (${xs.length})</h3>${xs.map((h) => {
    const H = infoHarta(h.id);
    return `<details class="harta-i"><summary><span>${H.ikon} <b>${esc(H.nama)}</b>${H.mewah ? ` <span class="lencana">mewah</span>` : ""}${h.tunggak ? ` <b class="merah">⚠️ tertunggak ${h.tunggak}</b>` : ""}</span><span class="kecil">${RM(h.nilai)} ▾</span></summary>
      <div class="kecil">Beli ${RM(H.harga)} · sejak ${tarikh(h.w).teks}${h.pinjam ? ` · pinjaman baki ${RM(h.pinjam.baki)}, ansuran ${RM(h.pinjam.ans)}/mgg` : " · milik penuh"}${H.hasil ? ` · hasil ~${RM(H.harga * H.hasil / 100)}/mgg` : ""}</div>
      <div class="baris">${H.akt.map((a) => { const A = AKT_HARTA[a]; return `<button class="kecil" onclick="aktHarta(${h.uid},'${a}')">${A.ikon} ${esc(A.nama)}${A.cd ? labelCd(`ah_${h.uid}_${a}`, A.cd) : ""} · ${A.kos ? RM(A.kos) : "percuma"}<br><span class="kecil">${esc(A.teks)}</span></button>`; }).join("")}</div>
      <div class="baris">${h.pinjam ? `<button class="kecil kedua" onclick="jelasPinjam(${h.uid})">🏦 Jelaskan pinjaman (${RM(h.pinjam.baki * 0.9)})</button>` : ""}<button class="kecil kedua" onclick="jualHarta(${h.uid})">💰 Jual (${RM(h.nilai * 0.95)})</button></div></details>`;
  }).join("")}</section>`).join("");
}
function vHartaBeli() {
  const kats = Object.keys(KAT_HARTA);
  if (!kats.includes(SUBTAB._hk)) SUBTAB._hk = kats[0];
  const senarai = HARTA.filter((H) => H.kat === SUBTAB._hk && !milikHarta(H.id)), dimiliki = HARTA.filter((H) => H.kat === SUBTAB._hk && milikHarta(H.id)).length;
  return `<section class="kad"><p class="kecil">Beli tunai atau pinjaman bank (deposit 10%, faedah ${KADAR_PINJAM * 100}% setahun; kenderaan 5 tahun, rumah/tanah 10 tahun). Kenderaan susut nilai; rumah & tanah naik nilai. Setiap jenis harta hanya boleh dimiliki <b>satu</b>; ia muncul semula di sini selepas dijual. Aset <b>mewah</b> menaikkan pengaruh elit tetapi rakyat mungkin mempersoal.</p>
    <div class="baris">${kats.map((k) => `<button class="chip ${k === SUBTAB._hk ? "aktif" : ""}" onclick="SUBTAB._hk='${k}';render()">${KAT_HARTA[k]}</button>`).join("")}</div></section>
    <section class="kad">${senarai.length ? senarai.map((H) => `<details class="harta-i"><summary><span>${H.ikon} <b>${esc(H.nama)}</b>${H.mewah ? ` <span class="lencana">mewah</span>` : ""}</span><span class="kecil"><b>${RM(H.harga)}</b> ▾</span></summary>
      <div class="kecil">${esc(H.teks)} · selenggara ~${RM(H.harga * H.sel / 100)}/mgg${H.hasil ? ` · hasil ~${RM(H.harga * H.hasil / 100)}/mgg` : ""} · nilai ${H.ubah >= 0 ? "naik" : "susut"} · aktiviti: ${H.akt.map((a) => AKT_HARTA[a].nama).join(", ") || "—"}</div>
      <div class="baris"><button class="kecil" onclick="beliHarta('${H.id}','tunai')">Beli tunai</button>${H.harga >= 20000 ? `<button class="kecil kedua" onclick="beliHarta('${H.id}','pinjam')">Pinjaman (deposit ${RM(H.harga * 0.1)})</button>` : ""}</div></details>`).join("") : `<p class="kecil">Semua harta dalam kategori ini sudah anda miliki.</p>`}
    ${dimiliki ? `<p class="kecil">✅ ${dimiliki} harta dalam kategori ini sudah dimiliki: lihat <a href="#" onclick="SUBTAB.harta='saya';render();return false">📦 Harta Saya</a>.</p>` : ""}</section>`;
}
function vHarta() {
  return subTab("harta", [["saya", `📦 Harta Saya (${harta().length})`, vHartaSaya], ["beli", "🛒 Beli Harta", vHartaBeli]]);
}
// ---------- Cangkuk ----------
{
  const _vk = vKewangan;
  vKewangan = function vKewangan__harta() { return subTab("kewangan", [["ringkasan", "💵 Kewangan", _vk], ["harta", `🏠 Harta & Aset (${harta().length})`, vHarta], ["bisnes", `💼 Perniagaan (${Object.keys(S.bisnes || {}).length})`, vPerniagaan], ["labur", "📈 Pelaburan", vPelaburan], ...(typeof vPencen === "function" ? [["pencen", `🧓 Pencen${S.pencen && Object.keys(S.pencen).length ? ` (${Object.keys(S.pencen).length})` : ""}`, vPencen]] : [])]); };
  const _tm = tambahanMingguan; tambahanMingguan = function () { _tm.apply(this, arguments); hartaMingguan(); };
}
