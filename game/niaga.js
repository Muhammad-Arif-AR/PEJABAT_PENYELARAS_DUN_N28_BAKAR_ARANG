// ============================================================
// PERNIAGAAN & PELABURAN (Fasa 4): perkara 24, 25, 56.
// - Perniagaan peribadi 11 → 65, pelaburan peribadi 7 → 43 (ikut kategori cip).
// - Parti: Pelaburan Parti (instrumen kewangan, 26) + Perniagaan Parti (50; 5 "pelaburan parti" lama dipindah).
//   Diurus oleh Ketua peringkat / Bendahari sahaja; satu bagi setiap jenis; naik taraf 1–3; urus seminggu; jual.
// - Manfaat ikut pemilik: milik parti → untuk parti; milik peribadi → untuk pemain sahaja.
// State: S.bisnes (peribadi), S.laburSaya, S.bisnesParti[id] = { tahap, mula, untung, urus, unit },
//        S.laburParti[id] = { modal, nilai, unit }
// ============================================================

// ---------- Perniagaan peribadi ----------
const KAT_BISNES = { makanan: "🍜 Makanan & Runcit", khidmat: "💇 Perkhidmatan", profesional: "🩺 Profesional & Kesihatan", tani: "🌾 Pertanian & Ternakan", industri: "🏭 Industri & Teknikal", lain: "💼 Lain-lain" };
{
  const katLama = { makan: "makanan", runcit: "makanan", butik: "khidmat", bengkel: "khidmat", tuisyen: "profesional", homestay: "lain", durian: "tani", pelancongan: "lain", it: "lain", pembinaan: "industri", eksport: "industri" };
  PERNIAGAAN.forEach((P) => { P.kat = katLama[P.id] || "lain"; });
  const mf = { it: ["tinjauan"] };
  PERNIAGAAN.forEach((P) => { if (mf[P.id]) P.manfaat = mf[P.id]; });
  // [id, ikon, nama, modal, kadar, risiko, kat, tambahan]
  [
    ["kafe", "☕", "Kafe", 70000, 0.27, 0.45, "makanan"],
    ["trak", "🚚", "Trak makanan", 45000, 0.3, 0.5, "makanan"],
    ["dobi", "🧺", "Dobi layan diri", 110000, 0.2, 0.2, "khidmat"],
    ["gunting", "💈", "Kedai gunting rambut", 30000, 0.26, 0.3, "khidmat"],
    ["telefon", "📱", "Kedai telefon & aksesori", 80000, 0.24, 0.45, "makanan"],
    ["farmasi", "💊", "Farmasi", 350000, 0.2, 0.25, "profesional", { syarat: ["kebajikan", 3] }],
    ["klinik", "🏥", "Klinik", 450000, 0.2, 0.25, "profesional", { syarat: ["kebajikan", 4] }],
    ["taska", "🧸", "Tadika / taska", 150000, 0.2, 0.25, "profesional"],
    ["gim", "🏋️", "Gimnasium", 200000, 0.22, 0.4, "khidmat"],
    ["iksMakanan", "🥫", "IKS pemprosesan makanan", 220000, 0.23, 0.4, "industri"],
    ["ternakLembu", "🐄", "Ternakan lembu / kambing", 180000, 0.19, 0.5, "tani"],
    ["akuakultur", "🦐", "Akuakultur (ikan / udang)", 160000, 0.21, 0.55, "tani"],
    ["francais", "🍔", "Francais restoran", 600000, 0.2, 0.35, "makanan", { syarat: ["perniagaan", 4] }],
    ["minyak", "⛽", "Stesen minyak", 1500000, 0.12, 0.15, "lain", { syarat: ["perniagaan", 5] }],
    ["logistik", "📦", "Logistik & penghantaran", 400000, 0.22, 0.4, "lain", { manfaat: ["angkut"] }],
    ["roti", "🥐", "Kedai roti & kek", 60000, 0.26, 0.4, "makanan"],
    ["kopitiam", "🫖", "Kedai kopi tradisional", 55000, 0.25, 0.35, "makanan"],
    ["pasarMalam", "🏮", "Gerai pasar malam", 12000, 0.35, 0.5, "makanan"],
    ["buah", "🍉", "Kedai buah-buahan", 35000, 0.25, 0.45, "makanan"],
    ["borong", "🏬", "Pemborong barang runcit", 500000, 0.16, 0.3, "makanan"],
    ["spa", "💆", "Spa & salun", 120000, 0.24, 0.4, "khidmat"],
    ["cuciKereta", "🧽", "Pusat cuci kereta", 60000, 0.26, 0.3, "khidmat"],
    ["jahit", "🧵", "Kedai jahit", 25000, 0.24, 0.3, "khidmat"],
    ["foto", "📸", "Studio fotografi & perkahwinan", 90000, 0.25, 0.45, "khidmat", { manfaat: ["media"] }],
    ["wargaEmas", "👵", "Pusat jagaan warga emas", 250000, 0.17, 0.3, "profesional", { sok: 0.01 }],
    ["hardware", "🔩", "Kedai hardware", 200000, 0.19, 0.25, "industri"],
    ["elektrik", "🔌", "Kontraktor elektrik & paip", 150000, 0.24, 0.4, "industri", { kontrak: true }],
    ["landskap", "🌿", "Kontraktor landskap", 120000, 0.24, 0.4, "industri", { kontrak: true }],
    ["bengkelMoto", "🏍️", "Bengkel motosikal", 50000, 0.25, 0.3, "khidmat"],
    ["agenHartanah", "🏘️", "Agensi hartanah", 100000, 0.26, 0.55, "lain"],
    ["digital", "📲", "Perunding & pemasaran digital", 80000, 0.3, 0.5, "lain", { manfaat: ["media"], syarat: ["media", 3] }],
    ["edagang", "🛒", "Kedai e-dagang", 50000, 0.3, 0.6, "lain"],
    ["hotel", "🏨", "Hotel bajet", 900000, 0.15, 0.3, "lain"],
    ["kolamPancing", "🎣", "Pengusaha kolam memancing", 80000, 0.22, 0.35, "tani"],
    ["nasiKandar", "🍛", "Restoran nasi kandar", 150000, 0.26, 0.35, "makanan"],
    ["makananLaut", "🦀", "Restoran makanan laut", 180000, 0.25, 0.45, "makanan"],
    ["tomyam", "🍲", "Kedai tomyam & masakan Thai", 70000, 0.27, 0.4, "makanan"],
    ["jus", "🥤", "Kedai jus & minuman", 30000, 0.3, 0.45, "makanan"],
    ["kilangAir", "🧃", "Kilang air minuman / kordial", 450000, 0.2, 0.35, "industri"],
    ["kerepek", "🍟", "Pengusaha kerepek & makanan ringan", 60000, 0.27, 0.4, "industri"],
    ["hidroponik", "🥬", "Kebun sayur hidroponik", 90000, 0.24, 0.45, "tani"],
    ["ayam", "🐔", "Ternakan ayam pedaging", 120000, 0.22, 0.55, "tani"],
    ["kelulut", "🐝", "Ternakan kelulut / madu", 40000, 0.28, 0.4, "tani"],
    ["semaian", "🌱", "Tapak semaian anak pokok", 50000, 0.24, 0.3, "tani"],
    ["guaman", "⚖️", "Firma guaman", 200000, 0.25, 0.3, "profesional", { syarat: ["undang", 4] }],
    ["akaun", "🧮", "Firma perakaunan & audit", 180000, 0.23, 0.25, "profesional", { syarat: ["ekonomi", 4] }],
    ["gigi", "🦷", "Klinik pergigian", 400000, 0.21, 0.25, "profesional", { syarat: ["kebajikan", 4] }],
    ["fisio", "🦿", "Pusat fisioterapi", 220000, 0.21, 0.3, "profesional"],
    ["kolej", "🎓", "Kolej swasta / pusat kemahiran", 1200000, 0.15, 0.35, "profesional", { syarat: ["perniagaan", 5] }],
    ["perabot", "🪑", "Kilang perabot", 700000, 0.18, 0.4, "industri"],
    ["kimpalan", "🔥", "Bengkel kimpalan & besi", 90000, 0.24, 0.35, "industri"],
    ["bahanBinaan", "🧱", "Pembekal bahan binaan", 600000, 0.19, 0.35, "industri", { kontrak: true }],
    ["solar", "☀️", "Syarikat tenaga solar", 800000, 0.2, 0.45, "industri", { syarat: ["ekonomi", 5] }],
    ["kitar", "♻️", "Pusat kitar semula", 150000, 0.22, 0.35, "industri", { sok: 0.005 }],
  ].forEach(([id, ikon, nama, modal, kadar, risiko, kat, x]) => { if (!PERNIAGAAN.some((P) => P.id === id)) PERNIAGAAN.push({ id, ikon, nama, modal, kadar, risiko, kat, ...(x || {}) }); });
}

// ---------- Pelaburan peribadi ----------
const KAT_LABUR = { simpanan: "🏦 Simpanan & Amanah", saham: "📈 Saham", dana: "🌐 Dana & ETF", komoditi: "🥇 Emas & Komoditi", hartanah: "🏢 Hartanah", tinggi: "⚡ Risiko Tinggi" };
{
  const katLama = { asb: "simpanan", bon: "simpanan", saham: "saham", emas: "komoditi", hartanah: "hartanah", kripto: "tinggi", luar: "dana" };
  PELABURAN.forEach((P) => { P.kat = katLama[P.id] || "dana"; });
  // [id, ikon, nama, drift, vol, kat, teks, tambahan]
  [
    ["asn", "🏦", "ASN Equity / unit amanah pendapatan tetap", 0.045, 0.004, "simpanan", "~4.5% setahun, stabil"],
    ["th", "🕋", "Tabung Haji", 0.04, 0.0005, "simpanan", "~4% setahun, sangat stabil", { had: 500000 }],
    ["fd", "🏧", "Simpanan tetap (FD)", 0.03, 0, "simpanan", "~3% setahun, tiada risiko"],
    ["bluechip", "🏛️", "Saham blue-chip", 0.07, 0.02, "saham", "~7% setahun, sederhana"],
    ["penny", "🎲", "Saham pertumbuhan / penny", 0.1, 0.07, "tinggi", "Pulangan tinggi, risiko sangat tinggi"],
    ["etf", "🧺", "ETF", 0.075, 0.018, "dana", "~7.5% setahun, pelbagai"],
    ["reit", "🏬", "REIT", 0.05, 0.01, "hartanah", "Nilai ~5% + dividen sewa ~5%", { sewa: 0.05 }],
    ["emasDigital", "📲", "Akaun emas digital", 0.06, 0.015, "komoditi", "~6% setahun, ikut harga emas"],
    ["perak", "🥈", "Perak", 0.05, 0.025, "komoditi", "~5% setahun, turun naik"],
    ["utSyariah", "🌙", "Unit amanah patuh syariah", 0.055, 0.008, "simpanan", "~5.5% setahun"],
    ["p2p", "🤝", "Pembiayaan P2P", 0.09, 0.03, "tinggi", "~9% setahun, risiko gagal bayar"],
    ["ecf", "🚀", "Ekuiti crowdfunding syarikat baharu", 0.14, 0.1, "tinggi", "Sangat berisiko; boleh untung besar", { syarat: ["perniagaan", 3] }],
    ["ilp", "🛡️", "Insurans pelaburan (ILP)", 0.035, 0.006, "simpanan", "~3.5% setahun + perlindungan"],
    ["takaful", "🤲", "Takaful berkaitan pelaburan", 0.035, 0.006, "simpanan", "~3.5% setahun, patuh syariah"],
    ["dividen", "💵", "Saham dividen tinggi", 0.065, 0.015, "saham", "~6.5% setahun, stabil"],
    ["teknologi", "💻", "Saham teknologi", 0.11, 0.045, "saham", "~11% setahun, turun naik tinggi"],
    ["sahamLadang", "🌴", "Saham sektor perladangan", 0.06, 0.03, "saham", "Ikut harga sawit"],
    ["sahamBank", "🏦", "Saham sektor perbankan", 0.07, 0.02, "saham", "~7% setahun"],
    ["waran", "🎯", "Waran berstruktur", 0.12, 0.12, "tinggi", "Risiko sangat tinggi", { syarat: ["ekonomi", 4] }],
    ["niagaHadapan", "📊", "Niaga hadapan komoditi (sawit / getah)", 0.1, 0.08, "tinggi", "Spekulatif", { syarat: ["ekonomi", 5] }],
    ["bonKorp", "📜", "Dana bon korporat", 0.045, 0.003, "dana", "~4.5% setahun, stabil"],
    ["pasaranWang", "💧", "Dana pasaran wang", 0.032, 0.0005, "simpanan", "~3.2% setahun, mudah tunai"],
    ["tanahPegangan", "📐", "Hartanah tanah pegangan", 0.07, 0.006, "hartanah", "Nilai tanah naik ~7% setahun"],
    ["robo", "🤖", "Robo-advisor", 0.065, 0.012, "dana", "~6.5% setahun, diurus automatik"],
    ["tenaga", "🛢️", "Saham sektor tenaga & minyak", 0.075, 0.035, "saham", "Ikut harga minyak"],
    ["kesihatan", "🩺", "Saham sektor penjagaan kesihatan", 0.08, 0.025, "saham", "~8% setahun"],
    ["pengguna", "🛍️", "Saham sektor pengguna & runcit", 0.065, 0.02, "saham", "~6.5% setahun"],
    ["sahamBina", "🏗️", "Saham sektor pembinaan & infrastruktur", 0.08, 0.035, "saham", "Naik bila projek kerajaan banyak"],
    ["indeks", "📈", "Dana indeks Bursa", 0.07, 0.016, "dana", "~7% setahun, ikut pasaran"],
    ["asia", "🌏", "Dana ekuiti Asia", 0.085, 0.025, "dana", "~8.5% setahun", { syarat: ["antarabangsa", 3] }],
    ["amerika", "🗽", "Dana ekuiti Amerika", 0.09, 0.025, "dana", "~9% setahun", { syarat: ["antarabangsa", 4] }],
    ["sukukHijau", "🍃", "Sukuk hijau / pelaburan ESG", 0.045, 0.002, "simpanan", "~4.5% setahun, imej mesra alam"],
    ["kedaiKom", "🏪", "Hartanah kedai komersial", 0.05, 0.005, "hartanah", "Nilai ~5% + sewa ~6%", { sewa: 0.06 }],
    ["homestaySewa", "🏕️", "Hartanah homestay sewaan pendek", 0.04, 0.008, "hartanah", "Nilai ~4% + sewa ~8% (bermusim)", { sewa: 0.08 }],
    ["kemas", "💍", "Barang kemas & logam berharga", 0.04, 0.012, "komoditi", "Simpanan nilai"],
    ["koleksi", "🖼️", "Seni & barangan koleksi", 0.06, 0.04, "komoditi", "Lukisan, setem, jam, kereta klasik"],
  ].forEach(([id, ikon, nama, drift, vol, kat, teks, x]) => { if (!PELABURAN.some((P) => P.id === id)) PELABURAN.push({ id, ikon, nama, drift, vol, kat, teks, ...(x || {}) }); });
}

// ---------- Pelaburan parti (instrumen kewangan) ----------
const KAT_LABUR_P = { simpanan: "🏦 Simpanan & Sukuk", saham: "📈 Saham & Dana", hartanah: "🏢 Hartanah", sosial: "🤝 Dana Sosial" };
// div: dividen tunai setahun (masuk tabung) · drift: kenaikan nilai setahun · vol: turun naik seminggu · k(nilai): kesan mingguan
const PELABURAN_INST_PARTI = [
  ["fdInst", "🏧", "Simpanan tetap institusi", 0.03, 0, 0, "simpanan"],
  ["sukuk", "📜", "Sukuk kerajaan", 0.04, 0, 0.001, "simpanan"],
  ["utInst", "🏦", "Unit amanah institusi", 0.045, 0.01, 0.004, "simpanan"],
  ["bluechipP", "🏛️", "Saham blue-chip", 0.035, 0.035, 0.02, "saham"],
  ["reitP", "🏬", "REIT", 0.055, 0.01, 0.01, "hartanah"],
  ["emasP", "🥇", "Emas", 0, 0.06, 0.015, "simpanan"],
  ["wakafP", "🕌", "Dana wakaf parti", 0.01, 0, 0, "sosial", "Pulangan rendah; sokongan naik", (n) => kesanSemua(Math.min(0.06, n / 8e6))],
  ["tanahP", "📐", "Tanah pegangan", 0, 0.07, 0.006, "hartanah"],
  ["ekuitiRakan", "🤝", "Ekuiti dalam syarikat rakan", 0.04, 0.05, 0.03, "saham"],
  ["globalP", "🌐", "Dana ekuiti global", 0.02, 0.07, 0.025, "saham"],
  ["pasaranWangP", "💧", "Dana pasaran wang", 0.032, 0, 0.0005, "simpanan"],
  ["bonKorpP", "📜", "Bon korporat", 0.05, 0, 0.003, "simpanan"],
  ["dividenP", "💵", "Saham dividen tinggi", 0.06, 0.01, 0.015, "saham"],
  ["komersialP", "🏪", "Hartanah komersial (kedai)", 0.06, 0.04, 0.005, "hartanah"],
  ["komunitiP", "🏘️", "Dana pembangunan komuniti", 0.01, 0, 0, "sosial", "Pulangan rendah; sokongan naik", (n) => kesanSemua(Math.min(0.05, n / 1e7))],
  ["koperasiNeg", "🤝", "Ekuiti dalam koperasi negeri", 0.05, 0.02, 0.01, "saham"],
  ["didikP", "🎓", "Tabung pendidikan parti (biasiswa ahli)", 0.01, 0, 0, "sosial", "Pulangan rendah; ahli muda bertambah", (n) => { if (Math.random() < Math.min(0.5, n / 2e6) && typeof ahliBaru === "function") ahliBaru(rint(1, 4)); }],
  ["syariahP", "🌙", "Simpanan patuh syariah", 0.035, 0, 0, "simpanan"],
  ["indeksP", "📈", "Dana indeks Bursa", 0.03, 0.045, 0.016, "saham"],
  ["sukukHijauP", "🍃", "Sukuk hijau", 0.045, 0, 0.002, "simpanan"],
  ["bankP", "🏦", "Saham sektor perbankan", 0.045, 0.03, 0.02, "saham"],
  ["ladangP", "🌴", "Saham sektor perladangan", 0.04, 0.025, 0.03, "saham"],
  ["kediamanP", "🏠", "Hartanah kediaman sewaan (rumah kos sederhana)", 0.05, 0.04, 0.004, "hartanah"],
  ["amanahAhli", "👥", "Dana amanah ahli (ahli menyumbang & dapat dividen)", 0.04, 0, 0.002, "sosial", "Ahli bertambah", (n) => { if (Math.random() < Math.min(0.6, n / 1.5e6) && typeof ahliBaru === "function") ahliBaru(rint(2, 6)); }],
  ["bencanaP", "🌧️", "Dana bencana parti", 0.015, 0, 0, "sosial", "Misi bantuan bencana parti 30% lebih murah"],
  ["mediaP", "📺", "Saham syarikat media", 0.03, 0.05, 0.03, "saham"],
].map(([id, ikon, nama, div, drift, vol, kat, teks, k]) => ({ id, ikon, nama, div, drift, vol, kat, teks: teks || `Dividen ~${Math.round(div * 1000) / 10}% · nilai ${drift ? `+${Math.round(drift * 100)}%` : "tetap"} setahun${vol >= 0.02 ? " · turun naik tinggi" : vol >= 0.008 ? " · turun naik sederhana" : ""}`, k }));

// ---------- Perniagaan parti ----------
const KAT_BISNES_P = { ekonomi: "🏪 Ekonomi & Runcit", media: "📰 Media & Kempen", komuniti: "🤝 Komuniti & Kebajikan", khidmat: "🚌 Perkhidmatan", hartanah: "🏢 Hartanah & Industri" };
// manfaat: media (respons berita & tular), tinjauan (ramalan), cetak/katering/angkut (kos program murah), medsos (pertahan parti),
//          sok (sokongan mingguan), ahli (ahli baru), jentera
const PERNIAGAAN_PARTI = [
  ["koperasi", "🏪", "Koperasi & kedai runcit parti", 100000, 0.18, 0.4, "ekonomi"],
  ["hartanah", "🏢", "Bangunan pejabat untuk disewa", 500000, 0.12, 0.15, "hartanah"],
  ["media", "📰", "Syarikat percetakan & media parti", 250000, 0.2, 0.5, "media", { manfaat: ["cetak", "media"] }],
  ["ladang", "🌴", "Ladang sawit / pertanian", 300000, 0.16, 0.35, "ekonomi"],
  ["dewan", "🏛️", "Dewan serbaguna untuk disewa", 150000, 0.14, 0.2, "hartanah"],
  ["bazar", "🛍️", "Kedai / bazar komuniti", 60000, 0.18, 0.35, "ekonomi", { sok: 0.01 }],
  ["portal", "🌐", "Portal berita parti", 120000, 0.12, 0.5, "media", { manfaat: ["media"] }],
  ["katering", "🍱", "Katering & acara", 80000, 0.2, 0.35, "khidmat", { manfaat: ["katering"] }],
  ["bas", "🚌", "Pengangkutan bas / van", 350000, 0.15, 0.3, "khidmat", { manfaat: ["angkut", "jentera"] }],
  ["latihan", "📖", "Pusat latihan / tuisyen", 120000, 0.16, 0.25, "komuniti", { manfaat: ["ahli"] }],
  ["video", "🎬", "Syarikat produksi video", 150000, 0.17, 0.45, "media", { manfaat: ["media"] }],
  ["buku", "📚", "Kedai buku & cenderamata parti", 50000, 0.15, 0.3, "ekonomi"],
  ["klinikK", "🏥", "Klinik komuniti", 300000, 0.1, 0.25, "komuniti", { sok: 0.03 }],
  ["taskaP", "🧸", "Taska / tadika", 120000, 0.15, 0.25, "komuniti", { sok: 0.01, manfaat: ["ahli"] }],
  ["umrah", "🕋", "Agensi umrah & haji", 200000, 0.18, 0.4, "khidmat"],
  ["kawalan", "💂", "Syarikat kawalan keselamatan", 250000, 0.2, 0.35, "khidmat", { kontrak: true }],
  ["itData", "💻", "Syarikat IT & data", 300000, 0.2, 0.5, "media", { manfaat: ["tinjauan"] }],
  ["merch", "👕", "Merchandise parti (baju, bendera)", 40000, 0.22, 0.35, "ekonomi", { manfaat: ["cetak"] }],
  ["tahfiz", "📿", "Pusat tahfiz / pengajian", 200000, 0.08, 0.2, "komuniti", { sok: 0.02, manfaat: ["ahli"] }],
  ["chalet", "🏕️", "Homestay / chalet", 280000, 0.15, 0.3, "hartanah"],
  ["dialisis", "🩸", "Pusat dialisis amal", 600000, 0.05, 0.2, "komuniti", { sok: 0.05 }],
  ["tumpang", "🛏️", "Rumah tumpangan pesakit", 200000, 0.04, 0.15, "komuniti", { sok: 0.03 }],
  ["wargaEmasP", "👵", "Pusat jagaan warga emas", 250000, 0.1, 0.25, "komuniti", { sok: 0.025 }],
  ["foodbank", "🥫", "Bank makanan (food bank)", 80000, 0.02, 0.1, "komuniti", { sok: 0.04 }],
  ["radio", "📻", "Radio internet parti", 70000, 0.1, 0.4, "media", { manfaat: ["media"] }],
  ["terbit", "📖", "Penerbitan buku & majalah", 100000, 0.14, 0.35, "media", { manfaat: ["cetak"] }],
  ["podcastP", "🎙️", "Studio podcast", 50000, 0.12, 0.4, "media", { manfaat: ["media"] }],
  ["iklan", "📣", "Agensi pengiklanan", 150000, 0.2, 0.45, "media", { manfaat: ["cetak", "medsos"] }],
  ["pasarTani", "🥕", "Pasar tani mingguan", 50000, 0.18, 0.3, "ekonomi", { sok: 0.01 }],
  ["bazarRamadan", "🌙", "Bazar Ramadan parti", 40000, 0.25, 0.4, "ekonomi", { sok: 0.01 }],
  ["minyakP", "⛽", "Stesen minyak", 1500000, 0.12, 0.15, "ekonomi"],
  ["serbaneka", "🏪", "Kedai serbaneka", 200000, 0.17, 0.3, "ekonomi"],
  ["bersih", "🧹", "Syarikat pembersihan & penyelenggaraan", 150000, 0.2, 0.35, "khidmat", { kontrak: true }],
  ["futsal", "⚽", "Pusat sukan & futsal", 180000, 0.15, 0.3, "khidmat", { manfaat: ["ahli"] }],
  ["pelanconganP", "🧳", "Agensi pelancongan domestik", 120000, 0.18, 0.4, "khidmat"],
  ["yatim", "🏠", "Rumah anak yatim", 500000, 0.01, 0.1, "komuniti", { sok: 0.07 }],
  ["pemulihan", "🩺", "Pusat pemulihan dadah komuniti", 350000, 0.03, 0.2, "komuniti", { sok: 0.04 }],
  ["guamanP", "⚖️", "Klinik guaman percuma", 120000, 0.02, 0.15, "komuniti", { sok: 0.03 }],
  ["kerjaya", "💼", "Pusat khidmat kerjaya & pekerjaan", 100000, 0.05, 0.2, "komuniti", { sok: 0.02, manfaat: ["ahli"] }],
  ["inkubator", "🚀", "Inkubator usahawan muda", 250000, 0.12, 0.45, "ekonomi", { manfaat: ["ahli"] }],
  ["pasarRaya", "🛒", "Pasar raya mini", 400000, 0.16, 0.3, "ekonomi"],
  ["kafeP", "☕", "Restoran / kafe parti", 90000, 0.2, 0.4, "ekonomi", { manfaat: ["katering"] }],
  ["hidroP", "🥬", "Syarikat pertanian moden (hidroponik)", 200000, 0.18, 0.4, "ekonomi"],
  ["iksHalal", "🏭", "Kilang IKS (produk makanan halal)", 450000, 0.18, 0.35, "hartanah"],
  ["tinjauanP", "📊", "Syarikat tinjauan pendapat / kajian politik", 220000, 0.12, 0.4, "media", { manfaat: ["tinjauan"] }],
  ["medsosP", "📱", "Syarikat pengurusan media sosial", 100000, 0.18, 0.45, "media", { manfaat: ["medsos", "media"] }],
  ["filem", "🎞️", "Rumah produksi filem pendek & dokumentari", 250000, 0.14, 0.5, "media", { manfaat: ["media"] }],
  ["pembangunanP", "🏗️", "Syarikat hartanah & pembangunan kecil", 1200000, 0.18, 0.4, "hartanah", { kontrak: true }],
  ["lori", "🚛", "Syarikat pengangkutan barang (lori)", 400000, 0.18, 0.35, "khidmat", { manfaat: ["angkut", "jentera"] }],
  ["konvensyen", "🎪", "Pusat konvensyen & dewan besar", 2500000, 0.1, 0.25, "hartanah", { manfaat: ["katering"] }],
].map(([id, ikon, nama, modal, kadar, risiko, kat, x]) => ({ id, ikon, nama, modal, kadar, risiko, kat, ...(x || {}) }));

// Syarikat strategik (perkara 56): boleh dimiliki parti ATAU pemain; manfaat ikut pemilik
const SYARIKAT_STRATEGIK = [
  ["akhbar", "🗞️", "Akhbar", 400000, 0.12, 0.45, { manfaat: ["media"] }],
  ["agensiPR", "🎤", "Agensi perhubungan awam (PR)", 150000, 0.18, 0.4, { manfaat: ["media", "medsos"] }],
  ["analitikMedia", "📈", "Syarikat analitik data media", 200000, 0.18, 0.4, { manfaat: ["tinjauan", "medsos"] }],
  ["kajianPolitik", "🔎", "Syarikat kajian politik", 180000, 0.12, 0.35, { manfaat: ["tinjauan"] }],
  ["dataPengundi", "🗂️", "Syarikat data pengundi", 220000, 0.12, 0.35, { manfaat: ["tinjauan", "jentera"] }],
  ["strategiKempen", "♟️", "Perunding strategi kempen", 150000, 0.2, 0.4, { manfaat: ["tinjauan"] }],
  ["perundingDasar", "📑", "Perunding dasar", 120000, 0.18, 0.3, { manfaat: ["dasar"] }],
  ["pemikir", "🧠", "Pusat pemikir (think tank)", 250000, 0.06, 0.2, { manfaat: ["dasar"] }],
  ["acara", "🎪", "Syarikat pengurusan acara", 100000, 0.2, 0.35, { manfaat: ["katering"] }],
  ["pentasPA", "🔊", "Sewa peralatan pentas & PA", 80000, 0.22, 0.3, { manfaat: ["cetak"] }],
  ["mikro", "💳", "Syarikat pembiayaan mikro (berlesen)", 500000, 0.16, 0.45, { manfaat: ["dana"] }],
  ["syktLabur", "🏦", "Syarikat pelaburan", 800000, 0.14, 0.4, { manfaat: ["dana"] }],
  ["urusDana", "💼", "Syarikat pengurusan dana", 600000, 0.13, 0.3, { manfaat: ["dana"] }],
  ["takafulS", "🤲", "Syarikat takaful", 900000, 0.12, 0.25, { manfaat: ["dana"] }],
  ["panggilan", "☎️", "Pusat panggilan", 120000, 0.16, 0.3, { manfaat: ["jentera"] }],
  ["lamanWeb", "🌐", "Syarikat pembangunan laman web", 80000, 0.22, 0.4, { manfaat: ["media"] }],
  ["siber", "🛡️", "Syarikat keselamatan siber", 250000, 0.2, 0.4, { manfaat: ["medsos"] }],
  ["sistemAhli", "👥", "Syarikat sistem pengurusan ahli", 150000, 0.16, 0.3, { manfaat: ["ahli"] }],
  ["kontraktorKecil", "🧰", "Kontraktor kecil", 300000, 0.22, 0.45, { kontrak: true }],
  ["kejuruteraan", "📐", "Perunding kejuruteraan", 350000, 0.2, 0.35, { kontrak: true }],
];
KAT_BISNES.strategik = "🏢 Syarikat Strategik"; KAT_BISNES_P.strategik = "🏢 Syarikat Strategik";
SYARIKAT_STRATEGIK.forEach(([id, ikon, nama, modal, kadar, risiko, x]) => {
  const o = { ikon, nama, modal, kadar, risiko, kat: "strategik", ...x };
  if (!PERNIAGAAN.some((P) => P.id === id)) PERNIAGAAN.push({ id, ...o });
  if (!PERNIAGAAN_PARTI.some((P) => P.id === id)) PERNIAGAAN_PARTI.push({ id, ...o });
});
const LABEL_MANFAAT = { media: "📰 respons berita lebih berkesan & tular", tinjauan: "📊 ramalan undi", cetak: "🖨️ kos program 15% murah", katering: "🍱 kos program 15% murah", angkut: "🚌 kos program 15% murah", medsos: "🛡️ kurangkan kesan berita buruk", ahli: "👥 ahli baru", jentera: "🚩 jentera", dana: "💰 dana masuk stabil (risiko rendah)", dasar: "📑 idea dasar & manifesto (XP Dasar)" };

// ---------- Data & kebenaran ----------
function bisnesParti() { return (S.bisnesParti ??= {}); }
function laburPartiData() { return (S.laburParti ??= {}); }
const isBendahari = () => [S.pj, S.pjNegeri, S.pjPusat].some((p) => p && p.jaw === "bendahari");
function bolehUrusParti() { return adaTabungParti() && (isKetua() || isBendahari()); }
function migrasiNiaga() {
  if (S._niagaV === 1) return;
  S._niagaV = 1;
  const L = S.labur || {}, B = bisnesParti();
  Object.entries(L).forEach(([id, n]) => { if (n > 0 && PERNIAGAAN_PARTI.some((P) => P.id === id) && !B[id]) B[id] = { tahap: Math.min(3, n), mula: S.minggu, untung: 0, urus: -99, unit: typeof unitTabung === "function" ? unitTabung() : "induk" }; });
  S.labur = {};
}
// adaManfaat("media") → milik parti atau peribadi; siapa: "parti" | "saya"
function adaManfaat(tag, siapa) {
  const p = siapa !== "saya" && Object.keys(bisnesParti()).some((id) => PERNIAGAAN_PARTI.find((P) => P.id === id)?.manfaat?.includes(tag));
  const s = siapa !== "parti" && Object.keys(S.bisnes || {}).some((id) => PERNIAGAAN.find((P) => P.id === id)?.manfaat?.includes(tag));
  return p || s;
}

// ---------- Perniagaan parti: tindakan ----------
const kosNaikP = (P, t) => Math.round(P.modal * (t === 1 ? 0.8 : 1.5));
function bukaBisnesParti(id) {
  const P = PERNIAGAAN_PARTI.find((x) => x.id === id), B = bisnesParti(); if (!P || B[id]) return;
  if (!bolehUrusParti()) return toast("Hanya Ketua peringkat atau Bendahari boleh mengurus perniagaan parti.");
  if (!bayar(P.modal, $("#src-niagaP")?.value || "parti")) return render();
  B[id] = { tahap: 1, mula: S.minggu, untung: 0, urus: -99, unit: unitTabung() };
  xp("perniagaan", 15); xp("ekonomi", 6);
  log(`${P.ikon} Parti membuka ${P.nama} (modal ${RM(P.modal)}). Untung masuk ${namaUnit(unitTabung())} setiap minggu.`, "baik");
  simpan(); render();
}
function naikBisnesParti(id) {
  const P = PERNIAGAAN_PARTI.find((x) => x.id === id), b = bisnesParti()[id]; if (!b || b.tahap >= 3) return;
  if (!bolehUrusParti()) return toast("Hanya Ketua peringkat atau Bendahari boleh mengurus perniagaan parti.");
  if (!bayar(kosNaikP(P, b.tahap), $("#src-niagaP")?.value || "parti")) return render();
  b.tahap++; xp("perniagaan", 10); log(`${P.ikon} ${P.nama} (parti) dinaik taraf ke tahap ${b.tahap}.`, "baik"); simpan(); render();
}
function urusBisnesParti(id) {
  const b = bisnesParti()[id]; if (!b) return;
  if (!bolehUrusParti()) return toast("Hanya Ketua peringkat atau Bendahari boleh mengurus perniagaan parti.");
  if (b.urus === S.minggu) return toast("Sudah diurus minggu ini.");
  b.urus = S.minggu; xp("perniagaan", 5); toast("Untung minggu depan naik 25%."); simpan(); render();
}
function jualBisnesParti(id) {
  const P = PERNIAGAAN_PARTI.find((x) => x.id === id), b = bisnesParti()[id]; if (!b) return;
  if (!bolehUrusParti()) return toast("Hanya Ketua peringkat atau Bendahari boleh menjual perniagaan parti.");
  const nilai = Math.round((P.modal + (b.tahap > 1 ? kosNaikP(P, 1) : 0) + (b.tahap > 2 ? kosNaikP(P, 2) : 0)) * rnd(0.75, 1.15));
  delete bisnesParti()[id]; masukDana(nilai, `jualan ${P.nama}`);
  log(`${P.ikon} ${P.nama} milik parti dijual pada ${RM(nilai)}.`); simpan(); render();
}
function untungBisnesParti(id, anggar) {
  const P = PERNIAGAAN_PARTI.find((x) => x.id === id), b = bisnesParti()[id]; if (!P || !b) return 0;
  let u = (P.modal * P.kadar / 52) * NAIK_TARAF[b.tahap] * naik("perniagaan", 0.03);
  if (P.kontrak && (kerajaanNegeri() || kerajaanPusatKita())) u *= 1.5;
  if (!anggar) { u *= 1 + rnd(-P.risiko, P.risiko) * (P.manfaat?.includes("dana") ? 0.4 : 1); if (b.urus === S.minggu - 1) u *= 1.25; }
  return u;
}

// ---------- Pelaburan parti: tindakan ----------
function laburInstParti(id) {
  const P = PELABURAN_INST_PARTI.find((x) => x.id === id); if (!P) return;
  if (!bolehUrusParti()) return toast("Hanya Ketua peringkat atau Bendahari boleh melabur dana parti.");
  const amt = Math.round(+$("#lp-" + id)?.value || 0); if (amt < 10000) return toast("Minimum RM10,000.");
  if (!bayar(amt, $("#src-niagaP")?.value || "parti")) return render();
  const x = (laburPartiData()[id] ??= { modal: 0, nilai: 0, unit: unitTabung() });
  x.modal += amt; x.nilai += amt; xp("ekonomi", 4);
  log(`${P.ikon} Parti melabur ${RM(amt)} dalam ${P.nama}.`, "baik"); simpan(); render();
}
function jualInstParti(id) {
  const P = PELABURAN_INST_PARTI.find((x) => x.id === id), x = laburPartiData()[id]; if (!x) return;
  if (!bolehUrusParti()) return toast("Hanya Ketua peringkat atau Bendahari boleh menjual pelaburan parti.");
  const amt = Math.round(x.nilai); delete laburPartiData()[id];
  masukDana(amt, `jualan pelaburan ${P.nama}`); log(`${P.ikon} Pelaburan parti ${P.nama} dijual: ${RM(amt)}.`); simpan(); render();
}

// ---------- Mingguan ----------
function niagaPartiMingguan() {
  const B = bisnesParti(), L = laburPartiData(); let jum = 0;
  Object.keys(B).forEach((id) => {
    const P = PERNIAGAAN_PARTI.find((x) => x.id === id); if (!P) return;
    const u = untungBisnesParti(id); B[id].untung += u; jum += u;
    const g = NAIK_TARAF[B[id].tahap];
    if (P.sok) kesanSemua(P.sok * g);
    if (P.manfaat?.includes("ahli") && Math.random() < 0.15 * g && typeof ahliBaru === "function") ahliBaru(rint(1, 3));
    if (P.manfaat?.includes("jentera") && Math.random() < 0.03 * g && S.jentera < 10) S.jentera++;
    if (P.manfaat?.includes("media")) S.viral = clamp(S.viral + 0.1 * g, -50, 50);
    if (P.manfaat?.includes("dasar")) xp("analisisDasar", 2);
    // Kontrak kerajaan → risiko isu integriti
    if (P.kontrak && (kerajaanNegeri() || kerajaanPusatKita())) {
      S.sprm += lvl("integriti") >= 10 ? 0 : lvl("integriti") >= 5 ? 0.08 : 0.2;
      if (Math.random() < 0.01) { _vir(-2); log(`📰 Media mempersoal ${P.nama} milik parti yang mendapat kontrak kerajaan. Isu konflik kepentingan!`, "buruk"); }
    }
    if (Math.random() < 0.008 * P.risiko) { const r = Math.round(P.modal * rnd(0.05, 0.15)); jum -= r; log(`⚠️ ${P.nama} (parti): kerugian luar jangka ${RM(r)}.`, "buruk"); }
  });
  Object.entries(L).forEach(([id, x]) => {
    const P = PELABURAN_INST_PARTI.find((p) => p.id === id); if (!P) return;
    const gauss = (Math.random() + Math.random() + Math.random() - 1.5) * 2;
    x.nilai = Math.max(0, x.nilai * (1 + P.drift / 52 + P.vol * gauss));
    jum += x.nilai * P.div / 52;
    if (P.k) P.k(x.nilai);
  });
  return Math.round(jum);
}
function anggarPulanganParti() {
  return Math.round(Object.keys(bisnesParti()).reduce((a, id) => a + untungBisnesParti(id, true), 0) + Object.entries(laburPartiData()).reduce((a, [id, x]) => a + x.nilai * (PELABURAN_INST_PARTI.find((p) => p.id === id)?.div || 0) / 52, 0));
}
// Manfaat peribadi (item 56): media promosi diri, pengangkutan jentera sendiri
function manfaatPeribadiMingguan() {
  if (adaManfaat("media", "saya")) S.viral = clamp(S.viral + 0.15, -50, 50);
  if ((adaManfaat("angkut", "saya") || adaManfaat("jentera", "saya")) && Math.random() < 0.02 && S.jentera < 10) S.jentera++;
  if (adaManfaat("dasar", "saya")) xp("analisisDasar", 2);
}

// ---------- Cangkuk ----------
{
  // Pulangan parti kini datang dari perniagaan & pelaburan parti
  pulanganMingguan = function pulanganMingguan__niaga() { return niagaPartiMingguan(); };
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__niaga(...a) { if (S) migrasiNiaga(); const r = _ms.apply(this, a); if (S) manfaatPeribadiMingguan(); return r; };
  // Program parti lebih murah jika parti ada percetakan / katering / pengangkutan; dana bencana → misi banjir 30% murah
  const diskaun = (P) => { let d = 1; if (["cetak", "katering", "angkut"].some((t) => adaManfaat(t, "parti"))) d *= 0.85; if (P.id === "banjir" && laburPartiData().bencanaP) d *= 0.7; return d; };
  const _jp = jalanProgram;
  jalanProgram = function jalanProgram__niaga(id) { const P = PROGRAM_PARTI.find((x) => x.id === id); if (!P) return; const k = P.kos; P.kos = Math.round(k * diskaun(P)); try { return _jp.apply(this, arguments); } finally { P.kos = k; } };
  const _sp = semuaProgram;
  semuaProgram = function semuaProgram__niaga() { const asal = PROGRAM_PARTI.map((P) => P.kos); PROGRAM_PARTI.forEach((P) => { P.kos = Math.round(P.kos * diskaun(P)); }); try { return _sp.apply(this, arguments); } finally { PROGRAM_PARTI.forEach((P, i) => { P.kos = asal[i]; }); } };
  // Media parti / peribadi: berita buruk kurang kesan
  if (typeof terapKesanBerita === "function") {
    const _tk = terapKesanBerita;
    terapKesanBerita = function terapKesanBerita__niaga(k, m = 1) { if (m < 0 && adaManfaat("medsos")) m *= 0.6; else if (m > 0 && adaManfaat("media")) m *= 1.15; return _tk.call(this, k, m); };
  }
}

// ---------- Paparan: cip kategori + item boleh lipat ----------
function cipKat(kunci, KAT, kira) {
  const kats = Object.keys(KAT);
  if (!kats.includes(SUBTAB[kunci])) SUBTAB[kunci] = kats[0];
  return `<div class="baris">${kats.map((k) => { const n = kira ? kira(k) : null; return `<button class="chip ${k === SUBTAB[kunci] ? "aktif" : ""} ${n === 0 ? "kosong" : ""}" onclick="SUBTAB['${kunci}']='${k}';render()">${KAT[k]}${n != null ? ` (${n})` : ""}</button>`; }).join("")}</div>`;
}
const risikoTeks = (r) => (r >= 0.5 ? "tinggi" : r >= 0.35 ? "sederhana" : "rendah");
const manfaatTeks = (P) => [...(P.manfaat || []).map((m) => LABEL_MANFAAT[m]), P.sok ? "🤝 sokongan naik setiap minggu" : "", P.kontrak ? "🏗️ kontrak kerajaan (untung tinggi bila berkuasa; risiko integriti)" : ""].filter(Boolean).join(" · ");

vPerniagaan = function vPerniagaan__niaga() {
  const B = bisnesData(), ada = Object.keys(B);
  const anggar = ada.reduce((a, id) => a + untungBisnes(id, true), 0);
  let h = `<section class="kad"><h3>💼 Milik Saya (${ada.length})</h3><p class="kecil">Untung (atau rugi) masuk ke duit sendiri setiap minggu. Anggaran <b>${RM(anggar)}</b> seminggu. "Urus" menambah 25% untung minggu depan. Manfaat perniagaan peribadi untuk anda sahaja.${(kerajaanNegeri() || kerajaanPusatKita()) ? " ⚠️ Kontrak kerajaan semasa parti berkuasa menaikkan risiko SPRM." : ""}</p>`;
  h += ada.length ? ada.map((id) => {
    const P = PERNIAGAAN.find((x) => x.id === id), b = B[id]; if (!P) return "";
    return `<details class="harta-i"><summary><span>${P.ikon} <b>${esc(P.nama)}</b> · T${b.tahap}</span><span class="kecil">~${RM(untungBisnes(id, true))}/mgg ▾</span></summary>
      <div class="kecil">Jumlah untung ${RM(b.untung)} · sejak ${tarikh(b.mula).teks}${manfaatTeks(P) ? ` · ${manfaatTeks(P)}` : ""}</div>
      <div class="baris"><button class="kecil" onclick="urusBisnes('${id}')" ${b.urus === S.minggu ? "disabled" : ""}>🛠️ Urus</button>${b.tahap < 3 ? `<button class="kecil" onclick="naikBisnes('${id}')">⬆️ Naik taraf ${RM(kosNaik(P, b.tahap))}</button>` : ""}<button class="kecil kedua" onclick="jualBisnes('${id}')">💰 Jual</button></div></details>`;
  }).join("") : `<p class="kecil">Belum ada perniagaan.</p>`;
  if (adaManfaat("tinjauan", "saya")) h += kadTinjauan("saya");
  h += `</section><section class="kad"><h3>🏗️ Buka Perniagaan Baru</h3><p class="kecil">${PERNIAGAAN.length} jenis · satu bagi setiap jenis; muncul semula selepas dijual.</p>${cipKat("_bk", KAT_BISNES, (k) => PERNIAGAAN.filter((P) => P.kat === k && !B[P.id]).length)}`;
  const senarai = PERNIAGAAN.filter((P) => P.kat === SUBTAB._bk && !B[P.id]);
  h += senarai.length ? senarai.map((P) => { const kunci = P.syarat && lvl(P.syarat[0]) < P.syarat[1];
    return `<details class="harta-i"><summary><span>${P.ikon} <b>${esc(P.nama)}</b>${kunci ? " 🔒" : ""}</span><span class="kecil"><b>${RM(P.modal)}</b> ▾</span></summary>
      <div class="kecil">~${Math.round(P.kadar * 100)}% setahun (≈ ${RM(Math.round(P.modal * P.kadar / 52))}/mgg) · risiko ${risikoTeks(P.risiko)}${P.kontrak ? " · untung ×1.6 jika parti berkuasa" : ""}${manfaatTeks(P) ? ` · ${manfaatTeks(P)}` : ""}${kunci ? ` · perlu ${P.syarat[0]} tahap ${P.syarat[1]}` : ""}</div>
      <div class="baris"><button class="kecil" ${kunci ? "disabled" : ""} onclick="bukaBisnes('${P.id}')">Buka</button></div></details>`; }).join("") : `<p class="kecil">Semua perniagaan dalam kategori ini sudah anda miliki.</p>`;
  return h + `</section>`;
};

vPelaburan = function vPelaburan__niaga() {
  const L = laburData(), nilai = Object.values(L).reduce((a, x) => a + x.nilai, 0), modal = Object.values(L).reduce((a, x) => a + x.modal, 0);
  const baris = (P, x) => { const kunci = P.syarat && lvl(P.syarat[0]) < P.syarat[1];
    return `<details class="harta-i"${x ? " open" : ""}><summary><span>${P.ikon} <b>${esc(P.nama)}</b>${kunci ? " 🔒" : ""}</span><span class="kecil">${x ? `<b>${RM(x.nilai)}</b> <span class="${x.nilai >= x.modal ? "hijau" : "merah"}">${x.nilai >= x.modal ? "+" : ""}${(((x.nilai - x.modal) / Math.max(1, x.modal)) * 100).toFixed(1)}%</span>` : ""} ▾</span></summary>
      <div class="kecil">${esc(P.teks)}${P.had ? ` · had ${RM(P.had)}` : ""}</div>
      ${kunci ? `<p class="kecil">🔒 Perlu ${P.syarat[0]} tahap ${P.syarat[1]}</p>` : `<div class="baris"><input id="lb-${P.id}" type="number" min="1000" step="1000" value="10000" style="width:110px"><button class="kecil" onclick="beliLabur('${P.id}')">Labur</button>${x ? `<button class="kecil kedua" onclick="jualLaburSaya('${P.id}')">Jual jumlah ini</button><button class="kecil kedua" onclick="jualLaburSaya('${P.id}',true)">Jual semua</button>` : ""}</div>`}</details>`; };
  const milik = PELABURAN.filter((P) => L[P.id]);
  return `<section class="kad"><h3>📈 Milik Saya</h3><p>Nilai semasa: <b>${RM(nilai)}</b> · modal ${RM(modal)} · <b class="${nilai >= modal ? "hijau" : "merah"}">${nilai >= modal ? "+" : ""}${RM(nilai - modal)}</b></p>
    <p class="kecil">Nilai berubah setiap minggu. Jual untuk tunaikan ke duit sendiri. Kemahiran Ekonomi & Pelaburan tahap 5/10 menaikkan pulangan.</p>
    ${milik.length ? milik.map((P) => baris(P, L[P.id])).join("") : `<p class="kecil">Belum ada pelaburan.</p>`}</section>
    <section class="kad"><h3>🧾 Instrumen Pelaburan (${PELABURAN.length})</h3>${cipKat("_lk", KAT_LABUR, (k) => PELABURAN.filter((P) => P.kat === k).length)}
    ${PELABURAN.filter((P) => P.kat === SUBTAB._lk && !L[P.id]).map((P) => baris(P, null)).join("") || `<p class="kecil">Semua instrumen dalam kategori ini sudah dilabur (lihat Milik Saya).</p>`}</section>`;
};

function kadTinjauan(siapa) {
  if (!DM.length) return "";
  const sok_ = (i) => { try { return sok(i); } catch (e) { return 50; } };
  const p = sokPurata(), ralat = siapa === "saya" ? 2 : 3;
  const lemah = DM.map((d, i) => ({ d, v: sok_(i) })).sort((a, b) => a.v - b.v).slice(0, 3);
  const ramal = p - ralat > 50 ? "cerah menang" : p + ralat < 45 ? "berisiko kalah" : "sengit";
  return `<div class="info-kerusi"><b>📊 Tinjauan ${siapa === "saya" ? "peribadi (rahsia, untuk anda sahaja)" : "parti (untuk pimpinan)"}</b><p class="kecil">Sokongan anggaran <b>${p.toFixed(1)}%</b> (±${ralat}%) · ramalan: <b>${ramal}</b> · DM paling lemah: ${lemah.map((x) => `${esc(x.d.nama)} ${x.v.toFixed(0)}%`).join(", ")}.</p></div>`;
}

function vNiagaParti() {
  migrasiNiaga();
  if (!adaTabungParti()) return `<section class="kad"><p class="kecil">Perniagaan & pelaburan parti hanya untuk pemegang tabung parti (Ketua peringkat / Presiden).</p></section>`;
  const B = bisnesParti(), L = laburPartiData(), boleh = bolehUrusParti();
  const anggarB = Object.keys(B).reduce((a, id) => a + untungBisnesParti(id, true), 0);
  const nilaiL = Object.values(L).reduce((a, x) => a + x.nilai, 0), divL = Object.entries(L).reduce((a, [id, x]) => a + x.nilai * (PELABURAN_INST_PARTI.find((p) => p.id === id)?.div || 0) / 52, 0);
  let h = `<section class="kad"><h3>📈 Pelaburan & Perniagaan Parti</h3><p class="kecil">Pulangan masuk <b>${esc(namaUnit(unitTabung()))}</b> setiap minggu. ${boleh ? "Anda boleh mengurus (Ketua peringkat / Bendahari)." : "🔒 Hanya Ketua peringkat atau Bendahari boleh membeli, mengurus atau menjual."} Manfaat perniagaan parti untuk parti (kempen, program, pertahan parti).</p>
    <div class="harta-ring"><div><span class="kecil">Untung perniagaan/mgg</span><b class="hijau">${RM(anggarB)}</b></div><div><span class="kecil">Nilai pelaburan</span><b>${RM(nilaiL)}</b></div><div><span class="kecil">Dividen/mgg</span><b class="hijau">${RM(divL)}</b></div><div><span class="kecil">Aset</span><b>${Object.keys(B).length} + ${Object.keys(L).length}</b></div></div>
    <div class="baris">Modal guna: ${pilihSumber("src-niagaP")}</div></section>`;
  h += subTab("niagaP", [
    ["milik", `🏢 Milik Parti (${Object.keys(B).length + Object.keys(L).length})`, () => {
      let x = `<section class="kad"><h3>🏪 Perniagaan Parti</h3>`;
      x += Object.keys(B).length ? Object.keys(B).map((id) => { const P = PERNIAGAAN_PARTI.find((p) => p.id === id), b = B[id]; if (!P) return "";
        return `<details class="harta-i"><summary><span>${P.ikon} <b>${esc(P.nama)}</b> · T${b.tahap}</span><span class="kecil">~${RM(untungBisnesParti(id, true))}/mgg ▾</span></summary>
          <div class="kecil">Jumlah untung ${RM(b.untung)}${manfaatTeks(P) ? ` · ${manfaatTeks(P)}` : ""}</div>
          ${boleh ? `<div class="baris"><button class="kecil" ${b.urus === S.minggu ? "disabled" : ""} onclick="urusBisnesParti('${id}')">🛠️ Urus</button>${b.tahap < 3 ? `<button class="kecil" onclick="naikBisnesParti('${id}')">⬆️ Naik taraf ${RM(kosNaikP(P, b.tahap))}</button>` : ""}<button class="kecil kedua" onclick="jualBisnesParti('${id}')">💰 Jual</button></div>` : ""}</details>`; }).join("") : `<p class="kecil">Belum ada perniagaan parti.</p>`;
      if (adaManfaat("tinjauan", "parti") && isKetua()) x += kadTinjauan("parti");
      x += `</section><section class="kad"><h3>💹 Pelaburan Parti</h3>`;
      x += Object.keys(L).length ? Object.entries(L).map(([id, v]) => { const P = PELABURAN_INST_PARTI.find((p) => p.id === id); if (!P) return "";
        return `<div class="baris-s"><span>${P.ikon} <b>${esc(P.nama)}</b><br><span class="kecil">Modal ${RM(v.modal)} · dividen ~${RM(v.nilai * P.div / 52)}/mgg</span></span><span><b>${RM(v.nilai)}</b>${boleh ? ` <button class="kecil kedua" onclick="jualInstParti('${id}')">Jual</button>` : ""}</span></div>`; }).join("") : `<p class="kecil">Belum ada pelaburan parti.</p>`;
      return x + `</section>`;
    }],
    ["bisnes", `🏪 Perniagaan (${PERNIAGAAN_PARTI.length})`, () => {
      return `<section class="kad">${cipKat("_bpk", KAT_BISNES_P, (k) => PERNIAGAAN_PARTI.filter((P) => P.kat === k && !B[P.id]).length)}
        ${PERNIAGAAN_PARTI.filter((P) => P.kat === SUBTAB._bpk && !B[P.id]).map((P) => `<details class="harta-i"><summary><span>${P.ikon} <b>${esc(P.nama)}</b></span><span class="kecil"><b>${RM(P.modal)}</b> ▾</span></summary>
          <div class="kecil">~${Math.round(P.kadar * 100)}% setahun (≈ ${RM(Math.round(P.modal * P.kadar / 52))}/mgg) · risiko ${risikoTeks(P.risiko)}${manfaatTeks(P) ? ` · ${manfaatTeks(P)}` : ""}</div>
          <div class="baris"><button class="kecil" ${boleh ? "" : "disabled"} onclick="bukaBisnesParti('${P.id}')">Buka</button></div></details>`).join("") || `<p class="kecil">Semua perniagaan dalam kategori ini sudah dimiliki parti.</p>`}</section>`;
    }, true],
    ["labur", `💹 Pelaburan (${PELABURAN_INST_PARTI.length})`, () => `<section class="kad">${cipKat("_lpk", KAT_LABUR_P, (k) => PELABURAN_INST_PARTI.filter((P) => P.kat === k).length)}
      ${PELABURAN_INST_PARTI.filter((P) => P.kat === SUBTAB._lpk).map((P) => { const v = L[P.id];
        return `<details class="harta-i"><summary><span>${P.ikon} <b>${esc(P.nama)}</b></span><span class="kecil">${v ? `<b>${RM(v.nilai)}</b> ` : ""}▾</span></summary><div class="kecil">${esc(P.teks)}</div>
          <div class="baris"><input id="lp-${P.id}" type="number" min="10000" step="10000" value="100000" style="width:120px"><button class="kecil" ${boleh ? "" : "disabled"} onclick="laburInstParti('${P.id}')">Labur</button>${v && boleh ? `<button class="kecil kedua" onclick="jualInstParti('${P.id}')">Jual semua</button>` : ""}</div></details>`; }).join("")}</section>`, true],
  ]);
  return h;
}
