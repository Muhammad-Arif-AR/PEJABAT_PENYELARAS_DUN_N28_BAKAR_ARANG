// ============================================================
// DATA PARTI, GABUNGAN & NEGERI
// Data kerusi (Negeri → Parlimen → DUN) ada dalam data/index.js,
// dan Daerah Mengundi setiap negeri dalam data/dm/<negeri>.js.
// ============================================================

const DM_DATA = {}; // diisi oleh data/dm/<negeri>.js

// Model sokongan asas gabungan ikut kaum (anggaran permainan).
// Ia hanya digunakan untuk membezakan DM dalam satu kerusi; tahap
// sokongan kerusi dikalibrasi dengan keputusan pilihan raya terkini.
const BASE_SOKONGAN = {
  PH: { melayu: 26, cina: 86, india: 70, lain: 30 },
  PN: { melayu: 72, cina: 13, india: 28, lain: 15 },
  BN: { melayu: 45, cina: 20, india: 40, lain: 30 },
  GPS: { melayu: 70, cina: 35, india: 30, lain: 75 },
  GRS: { melayu: 40, cina: 30, india: 30, lain: 45 },
  WARISAN: { melayu: 40, cina: 30, india: 30, lain: 40 },
  BEBAS: { melayu: 5, cina: 5, india: 5, lain: 5 },
};
// Rakan pakatan: jika satu tidak bertanding, undi rakan digunakan.
const RAKAN = { PH: "BN", BN: "PH" };
const KERAJAAN_PUSAT = ["PH", "BN", "GPS", "GRS", "WARISAN"];

// Kerajaan negeri semasa & jangkaan pilihan raya seterusnya
// (minggu dari 4 Jan 2027). "pru" = serentak dengan PRU16 (sebelum Feb 2028).
// Sumber: Wikipedia — PRN Johor (11 Jul 2026), N. Sembilan (1 Ogo 2026),
// Melaka (14 Nov 2026), Sabah (29 Nov 2025); Sarawak mengundi 12 Dis 2026
// (keputusan belum diketahui semasa data dikumpul — dianggap GPS kekal).
const NEGERI_INFO = {
  "perlis": { kerajaan: ["PN"], pr: "pru" },
  "kedah": { kerajaan: ["PN"], pr: 88 },
  "kelantan": { kerajaan: ["PN"], pr: 87 },
  "terengganu": { kerajaan: ["PN"], pr: 88 },
  "pulau-pinang": { kerajaan: ["PH", "BN"], pr: 86 },
  "perak": { kerajaan: ["BN", "PH"], pr: "pru" },
  "pahang": { kerajaan: ["BN", "PH"], pr: "pru" },
  "selangor": { kerajaan: ["PH", "BN"], pr: 88 },
  "kuala-lumpur": { kerajaan: KERAJAAN_PUSAT, pr: "pru" },
  "putrajaya": { kerajaan: KERAJAAN_PUSAT, pr: "pru" },
  "labuan": { kerajaan: KERAJAAN_PUSAT, pr: "pru" },
  "negeri-sembilan": { kerajaan: ["BN"], pr: 240 },
  "melaka": { kerajaan: ["BN"], pr: 254 },
  "johor": { kerajaan: ["BN"], pr: 237 },
  "sabah": { kerajaan: ["GRS"], pr: 205 },
  "sarawak": { kerajaan: ["GPS"], pr: 256 },
};

// Templat struktur jawatan parti peringkat Kawasan/Bahagian/Cabang.
const TEMPLAT = {
  PAS: {
    unit: "Kawasan", ketuaNegeri: "Pesuruhjaya {parti} {negeri}",
    sayap: [
      { id: "induk", nama: "PAS Kawasan", ketua: "Yang Dipertua Kawasan" },
      { id: "pemuda", nama: "Dewan Pemuda Kawasan", ketua: "Ketua Dewan Pemuda Kawasan", syarat: "pemuda" },
      { id: "muslimat", nama: "Dewan Muslimat Kawasan", ketua: "Ketua Dewan Muslimat Kawasan", syarat: "wanita" },
      { id: "ulama", nama: "Dewan Ulama Kawasan", ketua: "Ketua Dewan Ulama Kawasan", syarat: "ulama" },
      { id: "ameerah", nama: "Dewan Muslimat Muda (Ameerah) Kawasan", ketua: "Ketua Ameerah Kawasan", syarat: "puteri" },
      { id: "dhpp", nama: "Dewan Himpunan Pendukung PAS (DHPP) Kawasan", ketua: "Ketua DHPP Kawasan", syarat: "pendukung" },
    ],
  },
  UMNO: {
    unit: "Bahagian", ketuaNegeri: "Pengerusi Perhubungan {parti} {negeri}",
    sayap: [
      { id: "induk", nama: "UMNO Bahagian", ketua: "Ketua Bahagian" },
      { id: "pemuda", nama: "Pemuda UMNO Bahagian", ketua: "Ketua Pemuda Bahagian", syarat: "pemuda" },
      { id: "wanita", nama: "Wanita UMNO Bahagian", ketua: "Ketua Wanita Bahagian", syarat: "wanita" },
      { id: "puteri", nama: "Puteri UMNO Bahagian", ketua: "Ketua Puteri Bahagian", syarat: "puteri" },
    ],
  },
  PKR: {
    unit: "Cabang", ketuaNegeri: "Pengerusi Majlis Pimpinan {parti} {negeri}",
    sayap: [
      { id: "induk", nama: "PKR Cabang", ketua: "Ketua Cabang" },
      { id: "amk", nama: "AMK Cabang", ketua: "Ketua AMK Cabang", syarat: "pemuda" },
      { id: "wanita", nama: "Wanita Cabang", ketua: "Ketua Wanita Cabang", syarat: "wanita" },
    ],
  },
  UMUM: {
    unit: "Bahagian", ketuaNegeri: "Pengerusi {parti} {negeri}",
    sayap: [
      { id: "induk", nama: "Bahagian", ketua: "Ketua Bahagian" },
      { id: "pemuda", nama: "Pemuda Bahagian", ketua: "Ketua Pemuda Bahagian", syarat: "pemuda" },
      { id: "wanita", nama: "Wanita Bahagian", ketua: "Ketua Wanita Bahagian", syarat: "wanita" },
    ],
  },
};

// Jawatan dalam setiap sayap (elaun RM sebulan).
const GANDA_INDUK = 1.5; // elaun badan induk Kawasan = 1.5 kali kadar sayap
const JAWATAN_SAYAP = [
  { id: "ketua", nama: (s) => s.ketua, elaun: 7000 },
  { id: "timbalan", nama: (s) => "Timbalan " + s.ketua, elaun: 6500 },
  { id: "naib", nama: (s) => "Naib " + s.ketua, elaun: 6000 },
  { id: "ajk", nama: (s) => "AJK " + s.nama, elaun: 5000 },
];

// Peringkat Pusat: SEMUA jawatan dari Presiden ke bawah dipertandingkan (badan induk & setiap sayap).
// [elaun RM, pengaruh minimum untuk layak, kesukaran menang]
const PUSAT_INDUK = {
  ketua: { nama: "Presiden", elaun: 25000, min: 75, susah: 55 },
  timbalan: { nama: "Timbalan Presiden", elaun: 20000, min: 60, susah: 45 },
  naib: { nama: "Naib Presiden", elaun: 15000, min: 45, susah: 35 },
  ajk: { nama: "AJK Pusat", elaun: 9000, min: 30, susah: 20 },
};
const PUSAT_SAYAP = {
  ketua: { elaun: 12500, min: 50, susah: 38 },
  timbalan: { elaun: 10000, min: 40, susah: 30 },
  naib: { elaun: 8500, min: 35, susah: 25 },
  ajk: { elaun: 7000, min: 25, susah: 15 },
};

// Peringkat Negeri: badan induk dilantik, tetapi SAYAP peringkat Negeri dipertandingkan.
const NEGERI_SAYAP = {
  ketua: { elaun: 9000, min: 35, susah: 28 },
  timbalan: { elaun: 8000, min: 28, susah: 20 },
  naib: { elaun: 7000, min: 22, susah: 15 },
  ajk: { elaun: 6000, min: 15, susah: 8 },
};

// Jawatan LANTIKAN (tidak dipertandingkan, tidak dikira dalam had satu jawatan bertanding).
// Badan induk peringkat Negeri dilantik: Presiden lantik Ketua Negeri (Pesuruhjaya bagi PAS),
// Ketua Negeri lantik Timbalan, Setiausaha dan lain-lain. Jika jawatan bernama sudah penuh,
// yang lain hanya AJK Lantikan.
const LANTIKAN = {
  pusat: [
    { id: "su", nama: "Setiausaha Agung", elaun: 17500, min: 55 },
    { id: "bendahari", nama: "Bendahari Agung", elaun: 15000, min: 50 },
    { id: "pengarah", nama: "Pengarah Pilihan Raya Pusat", elaun: 15000, min: 50 },
    { id: "penerangan", nama: "Ketua Penerangan Pusat", elaun: 12500, min: 40 },
    { id: "ajk", nama: "AJK Lantikan Pusat", elaun: 8000, min: 35 },
  ],
  negeri: [
    { id: "ketua", nama: "{ketuaNegeri}", elaun: 15000, min: 60 },
    { id: "timbalan", nama: "Timbalan {ketuaNegeri}", elaun: 12500, min: 45 },
    { id: "su", nama: "Setiausaha {parti} {negeri}", elaun: 9500, min: 40 },
    { id: "bendahari", nama: "Bendahari {parti} {negeri}", elaun: 8500, min: 35 },
    { id: "pengarah", nama: "Pengarah Pilihan Raya {parti} {negeri}", elaun: 8500, min: 35 },
    { id: "penerangan", nama: "Ketua Penerangan {parti} {negeri}", elaun: 7500, min: 30 },
    { id: "ajk", nama: "AJK Lantikan {parti} {negeri}", elaun: 6500, min: 20 },
  ],
  kawasan: [
    { id: "su", nama: "Setiausaha {induk}", elaun: 7500, min: 25 },
    { id: "bendahari", nama: "Bendahari {induk}", elaun: 7000, min: 20 },
    { id: "pengarah", nama: "Pengarah Pilihan Raya {induk}", elaun: 7000, min: 20 },
    { id: "penerangan", nama: "Ketua Penerangan {induk}", elaun: 6500, min: 15 },
    { id: "ajk", nama: "AJK Lantikan {induk}", elaun: 5500, min: 0 },
  ],
};

const PARTI = [
  { id: "PAS", nama: "Parti Islam Se-Malaysia", gab: "PN", warna: "#0b7a3b", templat: "PAS" },
  { id: "BERSATU", nama: "Parti Pribumi Bersatu Malaysia", gab: "PN", warna: "#c8102e", templat: "UMUM" },
  { id: "GERAKAN", nama: "Parti Gerakan Rakyat Malaysia", gab: "PN", warna: "#d62828", templat: "UMUM" },
  { id: "PKR", nama: "Parti Keadilan Rakyat", gab: "PH", warna: "#1f5fbf", templat: "PKR" },
  { id: "DAP", nama: "Parti Tindakan Demokratik", gab: "PH", warna: "#d7282f", templat: "UMUM" },
  { id: "AMANAH", nama: "Parti Amanah Negara", gab: "PH", warna: "#f28c00", templat: "UMUM" },
  { id: "UMNO", nama: "Pertubuhan Kebangsaan Melayu Bersatu", gab: "BN", warna: "#c8102e", templat: "UMNO" },
  { id: "MCA", nama: "Persatuan Cina Malaysia", gab: "BN", warna: "#1b3f8b", templat: "UMUM" },
  { id: "MIC", nama: "Kongres India Malaysia", gab: "BN", warna: "#1b6e3b", templat: "UMUM" },
  { id: "PBB", nama: "Parti Pesaka Bumiputera Bersatu", gab: "GPS", warna: "#0f4c81", templat: "UMUM" },
  { id: "SUPP", nama: "Parti Rakyat Bersatu Sarawak", gab: "GPS", warna: "#e0a800", templat: "UMUM" },
  { id: "PRS", nama: "Parti Rakyat Sarawak", gab: "GPS", warna: "#2e7d32", templat: "UMUM" },
  { id: "PDP", nama: "Parti Demokratik Progresif", gab: "GPS", warna: "#6d4c41", templat: "UMUM" },
  { id: "GAGASAN", nama: "Parti Gagasan Rakyat Sabah", gab: "GRS", warna: "#4682b4", templat: "UMUM" },
  { id: "PBS", nama: "Parti Bersatu Sabah", gab: "GRS", warna: "#1565c0", templat: "UMUM" },
  { id: "WARISAN", nama: "Parti Warisan", gab: "WARISAN", warna: "#1e88e5", templat: "UMUM" },
];

// ---------- Kekuatan parti dalam gabungan (ANGGARAN) ----------
// kerusi: anggaran kerusi Dewan Rakyat; kaum: asas sokongan utama parti ("campur" = pelbagai kaum).
// Digunakan untuk menentukan Pengerusi gabungan di peringkat Pusat, Negeri dan Kawasan.
const KEKUATAN_PARTI = {
  PAS: { kerusi: 49, kaum: "melayu" }, BERSATU: { kerusi: 25, kaum: "melayu" }, GERAKAN: { kerusi: 1, kaum: "cina" },
  PKR: { kerusi: 31, kaum: "campur" }, DAP: { kerusi: 40, kaum: "cina" }, AMANAH: { kerusi: 8, kaum: "melayu" },
  UMNO: { kerusi: 26, kaum: "melayu" }, MCA: { kerusi: 2, kaum: "cina" }, MIC: { kerusi: 1, kaum: "india" },
  PBB: { kerusi: 14, kaum: "lain" }, SUPP: { kerusi: 2, kaum: "cina" }, PRS: { kerusi: 5, kaum: "lain" }, PDP: { kerusi: 2, kaum: "campur" },
  GAGASAN: { kerusi: 3, kaum: "campur" }, PBS: { kerusi: 1, kaum: "lain" }, WARISAN: { kerusi: 3, kaum: "campur" },
};
// Elaun bulanan Pengerusi gabungan
const ELAUN_GABUNGAN = { kawasan: 8000, negeri: 12000, pusat: 20000 };

// ---------- Gaji & elaun jawatan kerajaan (RM sebulan, dibayar PENUH sebulan sekali; ANGGARAN untuk game) ----------
// Semua gaji & elaun jawatan (kerajaan, parti, gabungan, GLC) masuk sepenuhnya sebulan sekali, pada awal bulan.
// Pengecualian: gaji pegawai peribadi dan potongan elaun ke tabung parti dikira sebulan sekali.
// Exco, MB, Menteri dan Timbalan Menteri ialah elaun TAMBAHAN di atas elaun ADUN / Ahli Parlimen / Senator.
const GAJI_KERAJAAN = { adun: 19000, mp: 30000, senator: 22500, exco: 11500, mb: 22500, menteri: 26500, tmenteri: 19000, tpm: 34000, pm: 41500, majlis: 5000 };
// Peruntukan / dana tahunan (RM). Baki yang tidak habis DIBAWA ke tahun depan, tetapi HANGUS apabila
// pilihan raya (PRU untuk Parlimen & kabinet, PRN untuk DUN & Exco). Selepas pilihan raya, peruntukan baru diberi.
// mp & adun: peruntukan kawasan wakil rakyat kerajaan. exco/mb: dana portfolio. menteri/tmenteri: dana kementerian.
// tpm/pm: peruntukan khas (di atas dana kementerian yang dipegang).
const PERUNTUKAN = { mp: 900000, adun: 650000, exco: 1250000, mb: 2750000, menteri: 1750000, tmenteri: 1250000, tpm: 3500000, pm: 9000000, majlis: 100000, mpPembangkang: 550000, adunPembangkang: 200000 };

// Kementerian Persekutuan. PM menentukan bilangan dan boleh menggabung atau memecahkannya.
// Ikut senarai kabinet (Disember 2026). PM boleh memecah atau menggabungkan kementerian.
const KEMENTERIAN = [
  "Kewangan", "Kewangan II", "Dalam Negeri", "Pertahanan", "Luar Negeri", "Pendidikan", "Pendidikan Tinggi", "Kesihatan",
  "Pengangkutan", "Kerja Raya", "Perumahan dan Kerajaan Tempatan", "Pembangunan Usahawan dan Koperasi", "Ekonomi",
  "Pelaburan, Perdagangan dan Industri", "Sumber Asli dan Kelestarian Alam", "Pertanian dan Keterjaminan Makanan",
  "Perladangan dan Komoditi", "Kemajuan Desa dan Wilayah", "Pembangunan Wanita, Keluarga dan Masyarakat", "Belia dan Sukan",
  "Pelancongan, Seni dan Budaya", "Komunikasi", "Digital", "Sains, Teknologi dan Inovasi", "Sumber Manusia",
  "Perdagangan Dalam Negeri dan Kos Sara Hidup", "Perpaduan Negara", "Peralihan Tenaga dan Transformasi Air",
  "di Jabatan Perdana Menteri (Undang-Undang dan Reformasi Institusi)", "di Jabatan Perdana Menteri (Hal Ehwal Agama)",
  "di Jabatan Perdana Menteri (Wilayah Persekutuan)", "di Jabatan Perdana Menteri (Sabah, Sarawak dan Tugas-tugas Khas)",
];
