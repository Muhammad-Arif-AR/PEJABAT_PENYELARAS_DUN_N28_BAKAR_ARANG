// ============================================================
// TETAPAN PEJABAT — ubah maklumat di sini sahaja.
// Semua teks bertanda [ISI] perlu diganti dengan maklumat sebenar.
// ============================================================
window.PEJABAT = {
  nama: "Pejabat Penyelaras DUN N28 Bakar Arang",
  singkatan: "N28 Bakar Arang",
  penyelaras: "[ISI] Nama Penyelaras",
  alamat: "[ISI] Alamat pejabat, Sungai Petani, Kedah",
  telefon: "[ISI] 04-000 0000",
  // Nombor WhatsApp format antarabangsa tanpa + atau sengkang, cth 60123456789
  whatsapp: "60000000000",
  emel: "[ISI] pejabat@contoh.my",
  facebook: "#",
  // Waktu operasi: 0=Ahad ... 6=Sabtu. null = tutup.
  waktu: {
    0: null,
    1: ["09:00", "17:00"],
    2: ["09:00", "17:00"],
    3: ["09:00", "17:00"],
    4: ["09:00", "17:00"],
    5: ["09:00", "12:30"],
    6: ["09:00", "13:00"]
  },
  // Slot temujanji (minit dari waktu buka)
  slotTemujanji: ["09:30", "10:30", "11:30", "14:30", "15:30"],
  // Kata laluan panel staf (PROTOTAIP SAHAJA — bukan keselamatan sebenar)
  kataLaluanStaf: "n28staf",
  kawasan: [
    "[ISI] Taman / Kampung 1",
    "[ISI] Taman / Kampung 2",
    "[ISI] Taman / Kampung 3",
    "Lain-lain"
  ],
  program: [
    { tarikh: "2026-12-20", tajuk: "Klinik Bergerak & Saringan Kesihatan", tempat: "[ISI] Dewan Orang Ramai" },
    { tarikh: "2027-01-04", tajuk: "Agihan Bantuan Persekolahan", tempat: "[ISI] Pejabat Penyelaras" },
    { tarikh: "2027-01-17", tajuk: "Gotong-royong Perdana Kawasan", tempat: "[ISI] Lokasi" }
  ],
  agensi: [
    { nama: "Majlis Perbandaran Sungai Petani (MPSPK)", untuk: "Sampah, longkang, lampu jalan, lesen" },
    { nama: "Jabatan Kebajikan Masyarakat (JKM)", untuk: "Bantuan kebajikan, OKU, warga emas" },
    { nama: "Pejabat Daerah Kuala Muda", untuk: "Tanah, bencana, hal ehwal daerah" },
    { nama: "Tenaga Nasional Berhad (TNB)", untuk: "Gangguan bekalan elektrik" },
    { nama: "Syarikat Air Darul Aman (SADA)", untuk: "Gangguan bekalan air" },
    { nama: "Jabatan Kerja Raya (JKR)", untuk: "Jalan raya, jambatan" },
    { nama: "Polis DiRaja Malaysia (PDRM)", untuk: "Keselamatan, jenayah — kecemasan 999" }
  ]
};
