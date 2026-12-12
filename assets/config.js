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
  // PEJABAT POLITIK — ketua: true untuk ketua unit. kunci = kata kunci untuk
  // Pembantu Harian mencadangkan pegawai yang sesuai bagi sesuatu tugasan.
  staf: [
    { nama: "Imran", jawatan: "Ketua Setiausaha Sulit", unit: "Pejabat Ketua Setiausaha Sulit", ketua: true, tugas: "Urusan sulit, jadual dan agihan kerja", kunci: ["sulit", "agih kerja", "agihan"] },
    { nama: "Hana", jawatan: "Setiausaha Sulit", unit: "Pejabat Ketua Setiausaha Sulit", tugas: "Jadual harian, temu janji dan peringatan mesyuarat", kunci: ["jadual", "temujanji", "temu janji", "peringatan", "mesyuarat", "appointment"] },
    { nama: "Razif", jawatan: "Pegawai Protokol", unit: "Pejabat Ketua Setiausaha Sulit", tugas: "Jemputan, atur cara majlis dan senarai tetamu", kunci: ["jemputan", "protokol", "majlis", "atur cara", "aturcara", "tetamu", "vip"] },
    { nama: "Zahra", jawatan: "Setiausaha Politik", unit: "Setiausaha Politik", ketua: true, tugas: "Urusan parti, nasihat, strategi dan semakan risiko", kunci: ["parti", "strategi", "risiko", "nasihat"] },
    { nama: "Kamal", jawatan: "Pegawai Hubungan Parti dan Akar Umbi", unit: "Setiausaha Politik", tugas: "Hubungan cawangan, NGO dan komuniti", kunci: ["cawangan", "ngo", "komuniti", "akar umbi", "persatuan", "jkkk", "ketua kampung"] },
    { nama: "Sofea", jawatan: "Pegawai Analisis Politik", unit: "Setiausaha Politik", tugas: "Pantau isu, sentimen awam dan data pilihan raya", kunci: ["sentimen", "analisis", "pilihan raya", "pru", "pengundi", "undi", "pantau isu"] },
    { nama: "Nurin", jawatan: "Setiausaha Akhbar", unit: "Setiausaha Akhbar", ketua: true, tugas: "Kenyataan media, surat, kapsyen dan skrip video", kunci: ["kenyataan", "surat", "kapsyen", "caption", "skrip"] },
    { nama: "Syamil", jawatan: "Pegawai Perhubungan Media", unit: "Setiausaha Akhbar", tugas: "Draf untuk wartawan, sidang media dan pantauan berita", kunci: ["wartawan", "sidang media", "berita", "akhbar", "press"] },
    { nama: "Balqis", jawatan: "Penulis Ucapan", unit: "Setiausaha Akhbar", tugas: "Teks ucapan dan isi penting", kunci: ["ucapan", "teks ucapan", "isi penting", "speech"] },
    { nama: "Faris", jawatan: "Ketua Pegawai Khas", unit: "Pegawai Khas", ketua: true, tugas: "Selaras tugasan dan projek khas", kunci: ["projek khas", "selaras", "penyelarasan"] },
    { nama: "Zaki", jawatan: "Pegawai Khas Program", unit: "Pegawai Khas", tugas: "Program, lawatan dan turun padang", kunci: ["program", "lawatan", "turun padang", "ziarah", "gotong-royong", "gotong royong"] },
    { nama: "Mira", jawatan: "Pegawai Khas Aduan Rakyat", unit: "Pegawai Khas", tugas: "Rekod dan susul aduan rakyat", kunci: ["aduan", "susulan aduan", "pengadu", "n28-a-"] },
    { nama: "Yusuf", jawatan: "Pengarah Komunikasi Strategik", unit: "Komunikasi Strategik", ketua: true, tugas: "Strategi komunikasi, imej dan pelan menangani isu", kunci: ["komunikasi", "imej", "krisis", "pelan isu", "tangani isu", "isu viral"] },
    { nama: "Adam", jawatan: "Pegawai Media", unit: "Komunikasi Strategik", tugas: "Edit video, gambar, poster, banner dan risalah", kunci: ["video", "gambar", "poster", "banner", "bunting", "risalah", "grafik", "edit"] },
    { nama: "Anis", jawatan: "Pegawai Media Sosial", unit: "Komunikasi Strategik", tugas: "Kandungan dan jadual akaun politik", kunci: ["media sosial", "facebook", "fb", "tiktok", "instagram", "posting", "hantaran", "konten", "kandungan"] },
    { nama: "Harith", jawatan: "Pengarah Penyelidikan dan Dasar", unit: "Penyelidikan dan Dasar", ketua: true, tugas: "Selaras kajian dan cadangan dasar", kunci: ["kajian", "penyelidikan"] },
    { nama: "Fikri", jawatan: "Pegawai Penyelidik", unit: "Penyelidikan dan Dasar", tugas: "Kumpul data dan semak fakta", kunci: ["data", "fakta", "semak fakta", "statistik", "maklumat"] },
    { nama: "Luqman", jawatan: "Pegawai Dasar", unit: "Penyelidikan dan Dasar", tugas: "Cadangan dasar dan nota bahas", kunci: ["dasar", "bahas", "perbahasan", "usul", "persidangan dun", "soalan dun"] },
    { nama: "Salmah", jawatan: "Ketua Pentadbiran", unit: "Pentadbiran", ketua: true, tugas: "Operasi pejabat dan SOP", kunci: ["operasi", "sop", "pentadbiran"] },
    { nama: "Suraya", jawatan: "Pegawai Tadbir", unit: "Pentadbiran", tugas: "Fail, rekod surat dan minit mesyuarat", kunci: ["fail", "rekod surat", "minit", "surat masuk", "arkib"] },
    { nama: "Hadi", jawatan: "Pegawai Kewangan dan Logistik", unit: "Pentadbiran", tugas: "Rekod bajet dan senarai logistik", kunci: ["bajet", "kewangan", "logistik", "belanja", "tuntutan", "khemah", "kerusi", "peralatan"] }
  ],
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
