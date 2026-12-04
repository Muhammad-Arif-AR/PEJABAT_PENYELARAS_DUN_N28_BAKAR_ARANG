// ============================================================
// DATA GEOGRAFI & PARTI
// ------------------------------------------------------------
// Nama dan kod DM: warta SPR P.U.(B) 157/2018 (melalui Wikipedia,
// "Sungai Petani (federal constituency)" & "Bakar Arang").
// Jumlah pemilih DUN (57,867), peratus kaum DUN (Melayu 47.6%,
// Cina 37.0%, India 14.7%) dan keputusan PRN 2023: sumber yang sama.
//
// PERHATIAN: bilangan pemilih dan peratus kaum bagi SETIAP DM di
// bawah ialah ANGGARAN untuk prototaip (dilaraskan supaya jumlah
// dan purata DUN sama dengan data sebenar). Gantikan dengan data
// rasmi SPR apabila ada.
// ============================================================

const GEO = {
  negeri: "Kedah",
  parlimen: { kod: "P.015", nama: "Sungai Petani", pemilih: 168847,
    duns: ["N.27 Pantai Merdeka", "N.28 Bakar Arang", "N.29 Sidam"] },
  dun: {
    kod: "N.28", nama: "Bakar Arang", pemilih: 57867,
    kaum: { melayu: 47.6, cina: 37.0, india: 14.7 },
    prn2023: { PH: 21889, PN: 18206, Lain: 138, keluar: 69.99 },
  },
  // [kod, nama DM, pusat mengundi, anggaran pemilih, %Melayu, %Cina, %India]
  dm: [
    ["015/28/01", "Taman Dahlia", "PUSBA", 3300, 62, 25, 13],
    ["015/28/02", "Jalan Pengkalan", "SMK Khir Johari", 3200, 45, 42, 13],
    ["015/28/03", "Kolam Air", "SK St. Theresa", 2900, 40, 45, 15],
    ["015/28/04", "Bandar", "SK Khir Johari", 2700, 25, 60, 15],
    ["015/28/05", "Simpang Tiga Pekan Lama", "Dewan Annasamy Pillai, Pekan Lama", 2800, 30, 40, 30],
    ["015/28/06", "Peteri", "SMK Convent Father Barre", 3000, 42, 44, 14],
    ["015/28/07", "Kampung Bahru", "SK Petani Jaya", 3400, 80, 10, 10],
    ["015/28/08", "Taman Sentosa", "SJK (C) Sin Kwang", 3100, 30, 58, 12],
    ["015/28/09", "Taman Delima", "SMK Tunku Ismail", 3300, 50, 36, 14],
    ["015/28/10", "Taman Intan", "SK Tunku Ismail", 3600, 52, 34, 14],
    ["015/28/11", "Bakar Arang", "SMK Bakar Arang", 3500, 55, 32, 13],
    ["015/28/12", "Taman Arked", "SK Bakar Arang", 3200, 48, 40, 12],
    ["015/28/13", "Taman Makmur", "SMK Che Tom", 3400, 58, 30, 12],
    ["015/28/14", "Sungai Pasir", "SK Sungai Pasir", 3300, 70, 15, 15],
    ["015/28/15", "Taman Nilam", "SK Taman Intan", 3100, 52, 35, 13],
    ["015/28/16", "Taman Sejati Indah", "SK Seri Gedong / SJK (T) Kalaimagal", 3367, 45, 30, 25],
    ["015/28/17", "Taman Sri Wang", "SK Taman Sri Wang", 3200, 45, 40, 15],
    ["015/28/18", "Taman Keladi", "SMJK Sin Min / SJK (T) Taman Keladi", 3500, 30, 45, 25],
  ],
};

// Sokongan asas gabungan ikut kaum (anggaran permainan; dikalibrasi
// supaya keputusan keseluruhan hampir sama dengan PRN 2023).
const BASE_SOKONGAN = {
  PH: { melayu: 26, cina: 86, india: 70 },
  PN: { melayu: 72, cina: 13, india: 28 },
  BN: { melayu: 26, cina: 86, india: 70 }, // BN bersama Kerajaan Perpaduan
  BEBAS: { melayu: 6, cina: 6, india: 6 },
};

// Templat struktur jawatan parti peringkat Kawasan/Bahagian/Cabang.
// elaun = elaun bulanan (RM) untuk jawatan peringkat Kawasan.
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

// Jawatan dalam setiap sayap (urutan & elaun bulanan RM).
const JAWATAN_SAYAP = [
  { id: "ketua", nama: (s) => s.ketua, elaun: 1500, bertanding: true },
  { id: "timbalan", nama: (s) => "Timbalan " + s.ketua, elaun: 900, bertanding: true },
  { id: "naib", nama: (s) => "Naib " + s.ketua, elaun: 600, bertanding: true },
  { id: "ajk", nama: (s) => "AJK " + s.nama, elaun: 300, bertanding: true },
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
];

// Status kerajaan semasa (permulaan game)
const KERAJAAN_AWAL = { negeri: "PN", pusat: ["PH", "BN"] };
