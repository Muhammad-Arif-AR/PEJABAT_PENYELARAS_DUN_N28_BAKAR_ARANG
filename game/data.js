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
    unit: "Kawasan",
    sayap: [
      { id: "induk", nama: "PAS Kawasan", ketua: "Yang Dipertua Kawasan" },
      { id: "pemuda", nama: "Dewan Pemuda Kawasan", ketua: "Ketua Dewan Pemuda Kawasan", syarat: "pemuda" },
      { id: "muslimat", nama: "Dewan Muslimat Kawasan", ketua: "Ketua Dewan Muslimat Kawasan", syarat: "wanita" },
      { id: "ulama", nama: "Dewan Ulama Kawasan", ketua: "Ketua Dewan Ulama Kawasan", syarat: "ulama" },
    ],
  },
  UMNO: {
    unit: "Bahagian",
    sayap: [
      { id: "induk", nama: "UMNO Bahagian", ketua: "Ketua Bahagian" },
      { id: "pemuda", nama: "Pemuda UMNO Bahagian", ketua: "Ketua Pemuda Bahagian", syarat: "pemuda" },
      { id: "wanita", nama: "Wanita UMNO Bahagian", ketua: "Ketua Wanita Bahagian", syarat: "wanita" },
      { id: "puteri", nama: "Puteri UMNO Bahagian", ketua: "Ketua Puteri Bahagian", syarat: "puteri" },
    ],
  },
  PKR: {
    unit: "Cabang",
    sayap: [
      { id: "induk", nama: "PKR Cabang", ketua: "Ketua Cabang" },
      { id: "amk", nama: "AMK Cabang", ketua: "Ketua AMK Cabang", syarat: "pemuda" },
      { id: "wanita", nama: "Wanita Cabang", ketua: "Ketua Wanita Cabang", syarat: "wanita" },
    ],
  },
  UMUM: {
    unit: "Bahagian",
    sayap: [
      { id: "induk", nama: "Bahagian", ketua: "Ketua Bahagian" },
      { id: "pemuda", nama: "Pemuda Bahagian", ketua: "Ketua Pemuda Bahagian", syarat: "pemuda" },
      { id: "wanita", nama: "Wanita Bahagian", ketua: "Ketua Wanita Bahagian", syarat: "wanita" },
    ],
  },
};

// Jawatan dalam setiap sayap (elaun bulanan RM).
const JAWATAN_SAYAP = [
  { id: "ketua", nama: (s) => s.ketua, elaun: 3000 },
  { id: "timbalan", nama: (s) => "Timbalan " + s.ketua, elaun: 2500 },
  { id: "naib", nama: (s) => "Naib " + s.ketua, elaun: 2200 },
  { id: "ajk", nama: (s) => "AJK " + s.nama, elaun: 2000 },
];

// Jawatan peringkat Pusat yang boleh ditandingi (Presiden hanya melalui tubuh parti baru).
// min = pengaruh minimum untuk layak; susah = kesukaran menang.
const ELAUN_PRESIDEN = 20000;
const JAWATAN_PUSAT = [
  { id: "tpresiden", nama: "Timbalan Presiden", elaun: 10000, min: 60, susah: 45 },
  { id: "npresiden", nama: "Naib Presiden", elaun: 6000, min: 45, susah: 35 },
  { id: "ajkpusat", nama: "AJK Pusat", elaun: 3500, min: 30, susah: 20 },
];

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
