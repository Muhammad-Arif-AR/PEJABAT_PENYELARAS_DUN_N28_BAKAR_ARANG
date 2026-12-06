// ============================================================
// FASA 3: TAB 📰 BERITA (ganti Log; sub-tab Berita & Log)
// - Seksyen: Utama, Nasional, Negeri, Politik & Gabungan, Kawasan, Ekonomi & GLC, Skandal, Bencana, Antarabangsa.
// - Media rekaan sahaja. Negara & organisasi antarabangsa ialah nama sebenar, tetapi pemimpin & peristiwa rekaan.
// - 200+ jenis berita; 4–8 sebulan-minggu (setiap minggu); ikut peristiwa game (~50%) + templat (~50%) + musim.
// - ⭐ jika melibatkan pemain. Disimpan 3 bulan. SEMUA berita boleh direspons (pilihan ikut jenis), respons
//   boleh membawa berita susulan (hingga 3 peringkat). Tamat 2 minggu; "diam" hanya dikira jika melibatkan pemain.
//   Hanya berita yang melibatkan pemain masuk senarai perkara penting. Berita boleh beri kesan walau tidak direspons.
// State: S.berita [{id, w, sek, jenis, tajuk, media, pemain, tahap, resp, tamat, kesan}]
// ============================================================
const SEKSYEN_BERITA = {
  utama: "🔥 Utama", nasional: "🇲🇾 Nasional", negeri: "🏛️ Negeri", politik: "🤝 Politik & Gabungan", kawasan: "📍 Kawasan",
  ekonomi: "💹 Ekonomi & GLC", skandal: "🕵️ Skandal", bencana: "🌊 Bencana", antarabangsa: "🌏 Antarabangsa",
};
const MEDIA_REKAAN = {
  umum: ["Warta Harian", "Berita Tanah Air", "Suara Rakyat Online", "Portal Lensa Nusa", "TV Nusantara", "Mingguan Mutiara", "Radio Gema FM", "Harian Bintang Timur", "Malar Daily", "Kancil News"],
  ekonomi: ["Pasaran Mingguan", "The Peninsular Business", "Warta Niaga"],
  antarabangsa: ["Laporan Serantau", "TV Nusantara (Dunia)", "Portal Lensa Global"],
  skandal: ["Portal Bongkar", "Suara Rakyat Online", "Mingguan Siasat"],
};
const NEGARA_BERITA = ["Singapura", "Indonesia", "Thailand", "Brunei", "Filipina", "Vietnam", "China", "Jepun", "Korea Selatan", "India", "Arab Saudi", "Turki", "Amerika Syarikat", "United Kingdom", "Australia", "Palestin", "Mesir", "Qatar", "Emiriah Arab Bersatu", "Pakistan", "Bangladesh", "Jerman", "Perancis", "Rusia", "New Zealand", "Iran", "Kemboja", "Myanmar"];
const ORG_BERITA = ["ASEAN", "PBB", "OIC", "APEC", "WHO", "Bank Dunia", "IMF", "Komanwel"];

// ---------- 200+ jenis berita (templat). [seksyen, jenis, tajuk, kesan pasif?] ----------
// jenis: puji / kritik (melibatkan pemain), isu, bencana, ekonomi, antarabangsa, politik, skandal
const TB = [
  // --- Kawasan (melibatkan pemain) ---
  ["kawasan", "puji", "Penduduk {dm} puji {saya} kerana pantas selesaikan aduan longkang", { sok: 0.1 }],
  ["kawasan", "puji", "{saya} turun padang bantu warga emas di {dm}", { sok: 0.08 }],
  ["kawasan", "puji", "Program gotong-royong anjuran {saya} di {dm} mendapat sambutan", { sok: 0.08 }],
  ["kawasan", "puji", "Belia {kawasan} sambut baik kejohanan futsal tajaan {saya}", { sok: 0.06 }],
  ["kawasan", "puji", "Peniaga kecil {dm} terima bantuan modal melalui pejabat {saya}", { sok: 0.07 }],
  ["kawasan", "puji", "Ibu tunggal di {dm} terharu dibantu {saya}", { sok: 0.07 }],
  ["kawasan", "puji", "Surau dan rumah ibadat di {kawasan} terima sumbangan {saya}", { sok: 0.06 }],
  ["kawasan", "puji", "Pelajar cemerlang {kawasan} terima insentif daripada {saya}", { sok: 0.05 }],
  ["kawasan", "puji", "Netizen kagum {saya} jawab sendiri aduan di media sosial", { viral: 1 }],
  ["kawasan", "puji", "Klinik bergerak di {dm} hasil usaha {saya} bantu ratusan penduduk", { sok: 0.08 }],
  ["kawasan", "kritik", "Penduduk {dm} dakwa {saya} jarang turun padang", { sok: -0.08 }],
  ["kawasan", "kritik", "Jalan berlubang di {dm} tidak dibaiki berbulan-bulan, penduduk salahkan wakil", { sok: -0.08 }],
  ["kawasan", "kritik", "Aduan banjir kilat di {dm} didakwa tidak diendahkan pejabat {saya}", { sok: -0.08 }],
  ["kawasan", "kritik", "Peniaga pasar malam {kawasan} kecewa dengan janji {saya}", { sok: -0.06 }],
  ["kawasan", "kritik", "Video tular: penduduk {dm} luah rasa tidak puas hati terhadap {saya}", { viral: -1 }],
  ["kawasan", "kritik", "{lawan} dakwa peruntukan {kawasan} tidak sampai kepada rakyat", { sok: -0.05 }],
  ["kawasan", "kritik", "Lampu jalan rosak di {dm}: penduduk minta {saya} bertindak", { sok: -0.05 }],
  ["kawasan", "kritik", "Sampah tidak dikutip seminggu di {dm}, siapa bertanggungjawab?", { sok: -0.05 }],
  ["kawasan", "kritik", "Bekalan air terputus di {dm}, penduduk persoal tindakan wakil rakyat", { sok: -0.06 }],
  ["kawasan", "kritik", "Pemimpin {lawan} cabar {saya} berdebat tentang pembangunan {kawasan}", { viral: -0.5 }],
  ["kawasan", "isu", "Penduduk {dm} desak bina jejantas selepas kemalangan", {}],
  ["kawasan", "isu", "Harga sewa rumah di {kawasan} naik, golongan muda terhimpit", {}],
  ["kawasan", "isu", "Projek perumahan mampu milik di {kawasan} tertangguh", {}],
  ["kawasan", "isu", "Kes kecurian motosikal meningkat di {dm}", {}],
  ["kawasan", "isu", "Sekolah di {dm} kekurangan guru dan kelas", {}],
  ["kawasan", "isu", "Pasar awam {kawasan} usang, peniaga minta naik taraf", {}],
  ["kawasan", "isu", "Pengangkutan awam ke {dm} tidak mencukupi", {}],
  ["kawasan", "isu", "Banjir kilat berulang di {dm} selepas hujan lebat", {}],
  ["kawasan", "isu", "Anjing liar berkeliaran di {dm}, penduduk bimbang", {}],
  ["kawasan", "isu", "Kilang di pinggir {kawasan} didakwa cemarkan sungai", {}],
  // --- Negeri ---
  ["negeri", "isu", "Kerajaan Negeri {negeri} umum projek bekalan air baharu", {}],
  ["negeri", "isu", "Sidang DUN {negeri} hangat bahas isu tanah", {}],
  ["negeri", "isu", "Pembangkang {negeri} dakwa belanjawan negeri abaikan luar bandar", {}],
  ["negeri", "isu", "{mb} {negeri} lancar skim bantuan pendidikan", {}],
  ["negeri", "isu", "Harga tanah di {negeri} melonjak, rakyat tempatan terpinggir", {}],
  ["negeri", "isu", "Kerajaan {negeri} perkenal had laju baharu di jalan negeri", {}],
  ["negeri", "isu", "Pelancongan {negeri} catat rekod ketibaan tertinggi", {}],
  ["negeri", "isu", "Exco {negeri} diarah siasat projek lewat siap", {}],
  ["negeri", "isu", "Kerajaan {negeri} naikkan elaun ketua kampung", {}],
  ["negeri", "isu", "Kontroversi pembalakan di hutan simpan {negeri}", {}],
  ["negeri", "isu", "{negeri} terima pelaburan kilang baharu bernilai {jumlah}", {}],
  ["negeri", "isu", "Penduduk {negeri} bantah kenaikan cukai pintu", {}],
  ["negeri", "isu", "Kerajaan {negeri} gubal enakmen baharu kawal selia homestay", {}],
  ["negeri", "isu", "Laporan audit dedah kelemahan pengurusan agensi {negeri}", {}],
  ["negeri", "isu", "Projek lebuh raya negeri {negeri} dimulakan semula", {}],
  ["negeri", "kritik", "ADUN pembangkang {negeri} persoal prestasi {saya}", { peng: -0.3 }],
  ["negeri", "puji", "Usul {saya} dalam sidang DUN {negeri} dipuji rentas parti", { peng: 0.5 }],
  // --- Nasional ---
  ["nasional", "isu", "Kerajaan Persekutuan umum kenaikan gaji minimum", {}],
  ["nasional", "isu", "Subsidi bahan api disasarkan mulai bulan depan", {}],
  ["nasional", "isu", "Kementerian {kem} lancar pelan strategik lima tahun", {}],
  ["nasional", "isu", "Dewan Rakyat lulus pindaan undang-undang anti-lompat parti", {}],
  ["nasional", "isu", "Kos sara hidup kekal isu utama rakyat, kata tinjauan", {}],
  ["nasional", "isu", "Kerajaan perkenal skim perumahan belia", {}],
  ["nasional", "isu", "Polis lancar operasi besar-besaran banteras dadah", {}],
  ["nasional", "isu", "Kementerian {kem} diarah kaji semula yuran perkhidmatan", {}],
  ["nasional", "isu", "Pelajar universiti bantah kenaikan yuran asrama", {}],
  ["nasional", "isu", "Kerajaan umum cuti umum tambahan sempena sambutan nasional", {}],
  ["nasional", "isu", "Mahkamah putuskan kes berprofil tinggi minggu ini", {}],
  ["nasional", "isu", "Kerajaan lancar kempen keselamatan jalan raya", {}],
  ["nasional", "isu", "Isu bahasa kebangsaan di sektor swasta kembali hangat", {}],
  ["nasional", "isu", "Pekerja gig desak perlindungan sosial", {}],
  ["nasional", "isu", "Jumlah pengundi muda (Undi18) dijangka ubah landskap politik", {}],
  ["nasional", "isu", "Kerajaan kaji semula dasar pengambilan pekerja asing", {}],
  ["nasional", "isu", "Kes buli di sekolah: ibu bapa desak tindakan tegas", {}],
  ["nasional", "isu", "SPR umum pendaftaran pemilih automatik dikemas kini", {}],
  ["nasional", "isu", "Belanjawan Persekutuan beri tumpuan kepada kesihatan awam", {}],
  ["nasional", "isu", "Isu kekurangan doktor di hospital kerajaan", {}],
  ["nasional", "isu", "Kerajaan lancar dasar digital nasional baharu", {}],
  ["nasional", "isu", "Harga beras tempatan naik, kerajaan diminta campur tangan", {}],
  ["nasional", "isu", "Laporan: kadar pengangguran graduan menurun", {}],
  ["nasional", "isu", "Kerajaan tubuh jawatankuasa khas reformasi institusi", {}],
  ["nasional", "puji", "Kenyataan {saya} tentang kos sara hidup jadi tumpuan nasional", { peng: 0.5, viral: 1 }],
  ["nasional", "kritik", "Kenyataan {saya} dikecam pemimpin {lawan} di peringkat nasional", { viral: -1 }],
  // --- Politik & gabungan ---
  ["politik", "politik", "{parti} adakan mesyuarat tergempar bincang strategi pilihan raya", {}],
  ["politik", "politik", "{komp} mahu lebih banyak kerusi dalam {gab}", { hub: -0.5 }],
  ["politik", "politik", "Pemimpin {lawan} dakwa {gab} berpecah", {}],
  ["politik", "politik", "{gab} umum calon bersama untuk PRK", {}],
  ["politik", "politik", "Penganalisis: {gab} perlu tarik pengundi muda", {}],
  ["politik", "politik", "Pemimpin akar umbi {parti} gesa perpaduan menjelang pemilihan parti", {}],
  ["politik", "politik", "Ahli {lawan} lompat ke {parti} di {negeri}", { peng: 0.3 }],
  ["politik", "politik", "Ahli {parti} keluar parti, sertai {lawan}", { peng: -0.3 }],
  ["politik", "politik", "Tinjauan: sokongan kepada {gab} di {negeri} stabil", {}],
  ["politik", "politik", "Pemuda {parti} anjur himpunan besar di {negeri}", {}],
  ["politik", "politik", "Pakatan baharu antara gabungan dijangka diumum", {}],
  ["politik", "politik", "{komp} dan {parti} bertelingkah soal kerusi {kawasan}", { hub: -0.8 }],
  ["politik", "politik", "Pemimpin kanan {gab} nafi khabar angin perletakan jawatan", {}],
  ["politik", "politik", "Parti baharu didaftarkan, sasar pengundi atas pagar", {}],
  ["politik", "politik", "Presiden {lawan} umum manifesto awal", {}],
  ["politik", "politik", "Majlis Presiden {gab} capai kata sepakat isu agihan kerusi", { hub: 0.5 }],
  ["politik", "politik", "Ketua Pemuda {lawan} serang dasar {gab}", {}],
  ["politik", "politik", "Wanita {parti} lancar program kesedaran keselamatan keluarga", {}],
  ["politik", "politik", "Penganalisis: pertandingan tiga penjuru di {negeri} untungkan {lawan}", {}],
  ["politik", "politik", "{parti} kemuka cadangan reformasi pilihan raya", {}],
  ["politik", "puji", "{saya} disebut-sebut calon pemimpin masa depan {parti}", { peng: 1 }],
  ["politik", "kritik", "Sumber dalaman: ada pihak dalam {parti} tidak senang dengan {saya}", { peng: -0.5 }],
  ["politik", "kritik", "{komp} sindir {saya} dalam ceramah umum", { hub: -0.5 }],
  ["politik", "puji", "{komp} puji kerjasama {saya} dalam jentera {gab}", { hub: 0.5 }],
  // --- Ekonomi & GLC ---
  ["ekonomi", "ekonomi", "Ringgit mengukuh berbanding dolar AS", {}],
  ["ekonomi", "ekonomi", "Ringgit melemah, harga barang import dijangka naik", {}],
  ["ekonomi", "ekonomi", "Bursa ditutup tinggi didorong saham perbankan", {}],
  ["ekonomi", "ekonomi", "Inflasi bulan lalu naik sedikit, kata jabatan perangkaan", {}],
  ["ekonomi", "ekonomi", "{glc} catat keuntungan suku tahun lebih baik", {}],
  ["ekonomi", "ekonomi", "{glc} umum penstrukturan semula, pekerja bimbang", {}],
  ["ekonomi", "ekonomi", "Harga minyak sawit melonjak di pasaran dunia", {}],
  ["ekonomi", "ekonomi", "Harga getah jatuh, pekebun kecil terjejas", {}],
  ["ekonomi", "ekonomi", "Pelaburan langsung asing meningkat tahun ini", {}],
  ["ekonomi", "ekonomi", "Kadar faedah dikekalkan bank pusat", {}],
  ["ekonomi", "ekonomi", "Eksport elektrik & elektronik catat pertumbuhan", {}],
  ["ekonomi", "ekonomi", "PKS desak bantuan pinjaman mudah", {}],
  ["ekonomi", "ekonomi", "Harga ayam dan telur kembali naik", {}],
  ["ekonomi", "ekonomi", "Sektor pelancongan pulih sepenuhnya, kata kementerian", {}],
  ["ekonomi", "ekonomi", "{glc} dikritik kerana bonus besar pengurusan atasan", {}],
  ["ekonomi", "ekonomi", "Kerajaan umum dividen khas daripada GLC", {}],
  ["ekonomi", "ekonomi", "Projek hartanah terbengkalai di {negeri} akan dipulihkan", {}],
  ["ekonomi", "ekonomi", "Kos bahan binaan naik, kontraktor kecil terjejas", {}],
  ["ekonomi", "ekonomi", "Startup tempatan terima dana pelaburan besar", {}],
  ["ekonomi", "ekonomi", "Harga rumah di bandar utama mula stabil", {}],
  ["ekonomi", "ekonomi", "Pelabuhan utama catat rekod kontena", {}],
  ["ekonomi", "ekonomi", "Petani durian raih untung besar hasil eksport", {}],
  ["ekonomi", "ekonomi", "Nelayan pantai {negeri} terjejas cuaca buruk dan harga diesel", {}],
  ["ekonomi", "ekonomi", "Program usahawan belia {negeri} lahirkan 500 usahawan baharu", {}],
  // --- Skandal ---
  ["skandal", "skandal", "SPRM tahan pegawai kanan agensi kerana rasuah", {}],
  ["skandal", "skandal", "Pemimpin {lawan} disiasat salah guna kuasa", {}],
  ["skandal", "skandal", "Dokumen bocor dedah kontrak tanpa tender di {negeri}", {}],
  ["skandal", "skandal", "Bekas Exco {negeri} didakwa di mahkamah", {}],
  ["skandal", "skandal", "Audit dedah ketirisan dana yayasan negeri", {}],
  ["skandal", "skandal", "Pegawai GLC disiasat terima suapan", {}],
  ["skandal", "skandal", "Klip audio tular libatkan ahli politik {negeri}", {}],
  ["skandal", "skandal", "Penyelewengan bantuan banjir didedahkan", {}],
  ["skandal", "skandal", "Syarikat kroni dikaitkan projek lewat siap", {}],
  ["skandal", "skandal", "Ahli majlis PBT disiasat lesen perniagaan haram", {}],
  ["skandal", "kritik", "Portal dakwa ada pembiayaan meragukan dalam kempen {saya}", { integ: -1 }],
  ["skandal", "skandal", "Pemimpin {parti} dikaitkan kes salah laku, parti beri penjelasan", { peng: -0.3 }],
  // --- Bencana ---
  ["bencana", "bencana", "Banjir besar landa beberapa daerah di {negeri}, ribuan dipindahkan", { sok: -0.03 }],
  ["bencana", "bencana", "Tanah runtuh di kawasan tanah tinggi, jalan utama ditutup", {}],
  ["bencana", "bencana", "Ribut kencang rosakkan rumah di {dm}", { sok: -0.03 }],
  ["bencana", "bencana", "Jerebu teruk: indeks pencemaran udara tidak sihat di {negeri}", {}],
  ["bencana", "bencana", "Kebakaran besar musnahkan rumah kedai di {kawasan}", {}],
  ["bencana", "bencana", "Kemarau panjang: empangan {negeri} di paras kritikal", {}],
  ["bencana", "bencana", "Air pasang besar ancam penempatan pesisir pantai", {}],
  ["bencana", "bencana", "Wabak denggi meningkat di {dm}", { sok: -0.02 }],
  ["bencana", "bencana", "Kebakaran hutan dan tanah gambut di {negeri}", {}],
  ["bencana", "bencana", "Gegaran kecil dirasai di beberapa kawasan, tiada kemusnahan", {}],
  ["bencana", "bencana", "Ombak besar: nelayan diarah tidak turun ke laut", {}],
  ["bencana", "bencana", "Kepala air di kawasan rekreasi, mangsa dikhuatiri lemas", {}],
  // --- Antarabangsa (nama negara/organisasi sebenar; pemimpin & peristiwa rekaan) ---
  ["antarabangsa", "antarabangsa", "Malaysia dan {negara} meterai perjanjian perdagangan baharu", {}],
  ["antarabangsa", "antarabangsa", "Sidang {org} bincang krisis kemanusiaan serantau", {}],
  ["antarabangsa", "antarabangsa", "Rakyat Malaysia di {negara} selamat selepas bencana", {}],
  ["antarabangsa", "antarabangsa", "Ketegangan di Laut China Selatan: Wisma Putra pantau perkembangan", {}],
  ["antarabangsa", "antarabangsa", "Pelaburan baharu dari {negara} ke sektor teknologi Malaysia", {}],
  ["antarabangsa", "antarabangsa", "Malaysia hantar bantuan kemanusiaan ke {negara}", {}],
  ["antarabangsa", "antarabangsa", "{org} puji usaha Malaysia dalam pembangunan mampan", {}],
  ["antarabangsa", "antarabangsa", "Pertikaian perdagangan antara kuasa besar jejas eksport serantau", {}],
  ["antarabangsa", "antarabangsa", "Pelajar Malaysia di {negara} terkandas, kerajaan atur pemindahan", {}],
  ["antarabangsa", "antarabangsa", "Kunjungan rasmi Perdana Menteri ke {negara}", {}],
  ["antarabangsa", "antarabangsa", "Isu Palestin: rakyat Malaysia anjur himpunan solidariti", {}],
  ["antarabangsa", "antarabangsa", "{negara} longgarkan syarat visa untuk rakyat Malaysia", {}],
  ["antarabangsa", "antarabangsa", "Harga minyak dunia melonjak susulan konflik di Asia Barat", {}],
  ["antarabangsa", "antarabangsa", "Malaysia tuan rumah persidangan {org} tahun depan", {}],
  ["antarabangsa", "antarabangsa", "Pekerja asing dari {negara}: perjanjian baharu dimeterai", {}],
  ["antarabangsa", "antarabangsa", "Pemerdagangan manusia: Malaysia kekal di tahap pemantauan", {}],
  ["antarabangsa", "antarabangsa", "Kerjasama keselamatan sempadan dengan {negara} diperkukuh", {}],
  ["antarabangsa", "antarabangsa", "Wisma Putra panggil duta {negara} berhubung kenyataan kontroversi", {}],
];
// Variasi tambahan dijana (pastikan 200+ jenis): isu kawasan ikut bidang, ekonomi komoditi, antarabangsa ikut bidang
const _BIDANG_ISU = ["kesihatan", "pendidikan", "perumahan", "pengangkutan", "keselamatan", "alam sekitar", "belia & sukan", "kebajikan", "pertanian", "keagamaan"];
_BIDANG_ISU.forEach((b) => {
  TB.push(["kawasan", "isu", `Penduduk ${"{kawasan}"} bangkitkan isu ${b} dalam dialog bersama wakil rakyat`, {}]);
  TB.push(["negeri", "isu", `Kerajaan Negeri {negeri} umum inisiatif ${b} baharu`, {}]);
  TB.push(["nasional", "isu", `Pakar gesa kerajaan perkasa dasar ${b}`, {}]);
});
["koko", "lada", "nanas", "kelapa", "padi", "ikan", "udang", "kelapa sawit"].forEach((k) => TB.push(["ekonomi", "ekonomi", `Harga ${k} di pasaran tempatan berubah ketara`, {}]));
["pendidikan", "pertahanan", "kesihatan", "tenaga hijau", "ekonomi digital", "halal"].forEach((b) => TB.push(["antarabangsa", "antarabangsa", `Malaysia dan {negara} perluas kerjasama ${b}`, {}]));

// ---------- Respons ikut jenis ----------
// k: kesan (sok, peng, viral, integ, hub, kos), xp: kemahiran, sus: peluang berita susulan
const RESPON_BERITA = {
  puji: [["kongsi", "📣 Kongsi di media sosial", { viral: 1.5, peng: 0.3 }, "media"], ["turun", "🚶 Ucap terima kasih & turun padang (RM2,000)", { kos: 2000, sok: 0.12 }, "kebajikan"], ["rendah", "🙏 Kenyataan rendah diri", { integ: 0.5, peng: 0.2 }, "pidato"]],
  kritik: [["nafi", "🗣️ Nafi & jelaskan fakta", { viral: 0.5, peng: 0.2 }, "media", 0.5], ["maaf", "🙇 Mohon maaf & betulkan (RM3,000)", { kos: 3000, sok: 0.15, integ: 0.5 }, "krisis"], ["saman", "⚖️ Ancam tindakan undang-undang (RM5,000)", { kos: 5000, peng: 0.5, viral: -0.5 }, "undang", 0.6]],
  isu: [["sokong", "✊ Kenyataan bersama rakyat", { sok: 0.05, viral: 0.5 }, "pidato"], ["cadang", "💡 Cadang penyelesaian", { peng: 0.4 }, "analisisDasar"], ["kritik", "🎯 Kritik pihak bertanggungjawab", { viral: 1, peng: 0.2 }, "media", 0.4]],
  bencana: [["bantu", "🚑 Turun bantu mangsa (RM5,000)", { kos: 5000, sok: 0.2 }, "kebajikan"], ["tabung", "💰 Lancar tabung bantuan", { peng: 0.4, viral: 0.5 }, "dana"], ["simpati", "🕯️ Kenyataan simpati", { sok: 0.03 }, "pidato"]],
  ekonomi: [["ulas", "📊 Ulas kesan kepada rakyat", { peng: 0.3 }, "ekonomi"], ["inisiatif", "🧺 Cadang inisiatif kawasan (RM2,000)", { kos: 2000, sok: 0.08 }, "ekonomi"], ["kritik", "🎯 Kritik dasar ekonomi", { viral: 0.8 }, "media", 0.4]],
  antarabangsa: [["solidariti", "🤝 Kenyataan sokongan / solidariti", { peng: 0.3, viral: 0.5 }, "antarabangsa"], ["dasar", "🌐 Ulas dasar luar negara", { peng: 0.4 }, "antarabangsa"], ["kritik", "🎯 Kritik pendirian kerajaan", { viral: 0.8 }, "media", 0.4]],
  politik: [["pertahan", "🛡️ Pertahan parti / gabungan", { peng: 0.5, hub: 0.5 }, "pidato"], ["serang", "⚔️ Serang balas pihak lawan", { viral: 1, peng: 0.3 }, "media", 0.5], ["damai", "🕊️ Seru perpaduan", { hub: 1 }, "rundingan"]],
  skandal: [["siasat", "🔎 Desak siasatan telus", { integ: 0.8, peng: 0.2 }, "undang"], ["reform", "🏛️ Desak reformasi tadbir urus", { integ: 0.5, peng: 0.3 }, "analisisDasar"], ["eksploit", "📢 Eksploit isu untuk serang lawan", { viral: 1.5, integ: -0.5 }, "media", 0.5]],
};
// Set respons tambahan supaya pilihan sepadan dengan ISI berita (bukan jenis sahaja)
Object.assign(RESPON_BERITA, {
  pujiPimpin: [["rendah", "🙏 Kenyataan rendah diri", { integ: 0.5, peng: 0.2 }, "pidato"], ["kredit", "🤝 Kreditkan pasukan & parti", { peng: 0.4, hub: 0.5 }, "kepimpinan"], ["kongsi", "📣 Kongsi di media sosial", { viral: 1.5, peng: 0.2 }, "media"]],
  kritikKhidmat: [["turun", "🚶 Turun padang & selesaikan (RM3,000)", { kos: 3000, sok: 0.15 }, "kebajikan"], ["agensi", "📞 Desak PBT / agensi bertindak segera", { sok: 0.06, peng: 0.2 }, "rundingan"], ["jelas", "🗣️ Jelaskan tindakan yang sedang diambil", { viral: 0.5, peng: 0.2 }, "media", 0.5]],
  kritikDebat: [["terima", "🎤 Terima cabaran debat", { viral: 1.2, peng: 0.4 }, "debat", 0.5], ["fakta", "📊 Balas dengan fakta pembangunan", { peng: 0.3, sok: 0.03 }, "media"], ["tolak", "🙅 Tolak dengan baik: fokus bekerja", { integ: 0.4 }, "krisis"]],
  kritikDalam: [["jumpa", "🤝 Jumpa & selesaikan secara dalaman", { peng: 0.3, hub: 0.5 }, "rundingan"], ["setia", "🛡️ Tegaskan kesetiaan kepada parti", { peng: 0.4 }, "pidato"], ["balas", "🗣️ Balas secara terbuka", { viral: 1, hub: -0.5 }, "media", 0.5]],
  isuBaik: [["alu", "👏 Alu-alukan langkah ini", { peng: 0.3, sok: 0.03 }, "pidato"], ["manfaat", "📋 Pastikan rakyat kawasan dapat manfaat", { sok: 0.06 }, "analisisDasar"], ["pantau", "🔍 Sokong, tetapi minta pelaksanaan dipantau", { peng: 0.3, integ: 0.3 }, "analisisDasar"]],
  ekonomiBaik: [["ulas", "📊 Ulas manfaat kepada rakyat", { peng: 0.3 }, "ekonomi"], ["peluang", "🧺 Bantu rakyat kawasan rebut peluang (RM2,000)", { kos: 2000, sok: 0.08 }, "ekonomi"], ["kredit", "🏅 Kreditkan dasar kerajaan / gabungan", { peng: 0.3, hub: 0.3 }, "pidato"]],
  ekonomiBuruk: [["ulas", "📊 Ulas kesan kepada rakyat", { peng: 0.3 }, "ekonomi"], ["bantu", "🧺 Cadang bantuan untuk golongan terjejas (RM2,000)", { kos: 2000, sok: 0.08 }, "ekonomi"], ["kritik", "🎯 Kritik pengurusan ekonomi", { viral: 0.8 }, "media", 0.4]],
  politikKita: [["sokong", "👍 Sokong & sertai usaha ini", { peng: 0.4, hub: 0.3 }, "kepimpinan"], ["kongsi", "📣 Hebahkan di media sosial", { viral: 1 }, "media"], ["cadang", "💡 Beri cadangan strategi", { peng: 0.3 }, "strategi"]],
  politikTegang: [["damai", "🕊️ Seru perbincangan tertutup", { hub: 1 }, "rundingan"], ["pertahan", "🛡️ Pertahan kepentingan parti", { peng: 0.5, hub: -0.3 }, "pidato"], ["diam", "🤐 Serah kepada pucuk pimpinan", { integ: 0.2, hub: 0.3 }, "krisis"]],
  isuDasar: [["ulas", "📝 Ulas kesan kepada rakyat kawasan", { peng: 0.3 }, "analisisDasar"], ["cadang", "💡 Kemuka cadangan penambahbaikan", { peng: 0.4 }, "analisisDasar"], ["soal", "❓ Persoal butiran pelaksanaan", { viral: 0.6, peng: 0.2 }, "media", 0.4]],
  kritikPolitik: [["fakta", "📊 Jawab dengan rekod kerja", { peng: 0.3, sok: 0.03 }, "media"], ["balas", "⚔️ Balas serangan", { viral: 1, peng: 0.2 }, "debat", 0.5], ["abai", "🙂 Tidak layan, terus bekerja", { integ: 0.3 }, "emosi"]],
  politikNeutral: [["ulas", "🎙️ Beri ulasan politik", { peng: 0.3 }, "analisisPolitik"], ["yakin", "🛡️ Yakinkan penyokong gabungan kekal kukuh", { peng: 0.4, hub: 0.3 }, "pidato"], ["pantau", "👀 Pantau & kumpul maklumat", { peng: 0.2 }, "risikan"]],
  skandalLawan: [["siasat", "🔎 Desak siasatan telus", { integ: 0.8, peng: 0.2 }, "undang"], ["serang", "📢 Guna isu untuk serang lawan", { viral: 1.5, integ: -0.3 }, "media", 0.5], ["biar", "⚖️ Biar pihak berkuasa jalankan tugas", { integ: 0.5 }, "undang"]],
  skandalKita: [["telus", "🔎 Sokong siasatan telus", { integ: 0.8, peng: -0.1 }, "undang"], ["pertahan", "🛡️ Pertahan rakan parti", { peng: 0.4, integ: -0.5 }, "pidato", 0.5], ["jarak", "↔️ Jarakkan diri", { integ: 0.3 }, "krisis"]],
  bencanaAmaran: [["amaran", "📢 Sebar amaran & nasihat keselamatan", { sok: 0.04, viral: 0.5 }, "media"], ["siaga", "🧰 Gerakkan jentera bersiap siaga (RM2,000)", { kos: 2000, sok: 0.08 }, "kepimpinan"], ["desak", "🏛️ Desak agensi ambil langkah pencegahan", { peng: 0.3 }, "analisisDasar"]],
  antarabangsaBaik: [["alu", "👏 Alu-alukan perkembangan ini", { peng: 0.3 }, "antarabangsa"], ["peluang", "💼 Ulas peluang untuk rakyat & usahawan", { peng: 0.3, sok: 0.02 }, "ekonomi"], ["dasar", "🌐 Ulas dasar luar negara", { peng: 0.4 }, "antarabangsa"]],
  kritikSPR: [["akaun", "📑 Serah akaun belanja kempen kepada SPR", { integ: 0.8, peng: 0.2 }, "undang"], ["nafi", "🗣️ Nafi & perincikan perbelanjaan", { viral: 0.5, peng: 0.2 }, "media", 0.5], ["saman", "⚖️ Ancam saman fitnah (RM5,000)", { kos: 5000, peng: 0.4, viral: -0.3 }, "undang", 0.6]],
  // Susulan: lawan mempertikai respons awal — pilihan berbeza daripada respons asal
  susulKritik: [["bukti", "📑 Bentang bukti & dokumen sokongan", { integ: 0.4, peng: 0.3 }, "analisisDasar"], ["lapangan", "🎥 Bawa media lihat sendiri di lapangan (RM2,000)", { kos: 2000, sok: 0.06, viral: 0.5 }, "media"], ["tutup", "🤐 Tutup isu: tidak layan lagi", { integ: 0.2 }, "emosi"]],
  antarabangsaRakyat: [["prihatin", "🙏 Nyatakan keprihatinan & doa", { sok: 0.03 }, "pidato"], ["bantu", "📞 Bantu keluarga di kawasan hubungi Wisma Putra", { sok: 0.06, peng: 0.2 }, "kebajikan"], ["desak", "🏛️ Desak kerajaan percepat bantuan", { viral: 0.6, peng: 0.2 }, "media", 0.4]],
});
// Tentukan set respons ikut isi berita (templat asal digunakan jika ada supaya pihak {parti}/{lawan} jelas)
const RX_BAIK = /lancar|umum (?:projek|skim|inisiatif|dividen|kenaikan gaji)|naikkan elaun|perkenal skim|rekod|terima pelaburan|pelaburan (?:baharu|langsung)|meningkat tahun|menurun|mengukuh|tinggi didorong|keuntungan|pertumbuhan|pulih|untung|dana pelaburan|stabil|lahirkan|dipulihkan|dimulakan semula|kata sepakat|puji usaha|longgarkan|meterai|tuan rumah|perluas kerjasama|kunjungan rasmi|diperkukuh|hantar bantuan|bekalan air baharu|lulus pindaan|cuti umum|tubuh jawatankuasa|kempen keselamatan|pendaftaran pemilih/i;
function kunciRespon(b) {
  if (b.rk && RESPON_BERITA[b.rk]) return b.rk;
  const t = (b.tpl != null && TB[b.tpl] ? TB[b.tpl][2] : b.tajuk) || "", j = b.jenis;
  let k = j;
  if (j === "puji") k = (/disebut|usul|tumpuan nasional|puji kerjasama|dipuji|terima kasih/.test(t) || (b.tpl == null && b.sek !== "kawasan")) && !/{dm}|{kawasan}/.test(t) ? "pujiPimpin" : "puji";
  else if (j === "kritik") k = /had belanja|SPR/.test(t) ? "kritikSPR" : /berdebat|cabar/.test(t) ? "kritikDebat" : /sumber dalaman|tidak senang|{komp}|sindir/.test(t) ? "kritikDalam"
    : /longkang|jalan berlubang|banjir|lampu jalan|sampah|bekalan air|lambat|jarang turun|tidak diendahkan|kecewa dengan janji|tidak puas hati|lampu jalan|tidak dibaiki|terputus/i.test(t) ? "kritikKhidmat" : /persoal prestasi|dikecam|dakwa peruntukan/i.test(t) ? "kritikPolitik" : "kritik";
  else if (j === "isu") k = RX_BAIK.test(t) && !/bantah|desak|dakwa|kontroversi|tertangguh|terhimpit|kekurangan|dedah|kecurian/.test(t) ? "isuBaik" : /gubal|had laju|disasarkan|tumpuan kepada|kaji semula|ubah landskap|bahasa kebangsaan|putuskan|bahas|pakar gesa/i.test(t) ? "isuDasar" : "isu";
  else if (j === "ekonomi") k = /jatuh|melemah|naik|terjejas|bimbang|dikritik|desak|berubah/.test(t) && !/mengukuh|melonjak di pasaran dunia/.test(t) ? "ekonomiBuruk" : RX_BAIK.test(t) || /melonjak|rekod/.test(t) ? "ekonomiBaik" : "ekonomi";
  else if (j === "politik") k = /{lawan}.*(?:dakwa|serang|umum|untungkan)|dakwa .*berpecah|bersaing/.test(t) ? "politik" : /pakatan baharu|parti baharu didaftarkan|untungkan|penganalisis|manifesto/i.test(t) ? "politikNeutral" : /bertelingkah|mahu lebih banyak kerusi|keluar parti|nafi khabar/.test(t) ? "politikTegang" : /{parti}|{gab}|lompat ke {parti}/.test(t) ? "politikKita" : "politik";
  else if (j === "skandal") k = /{parti}/.test(t) ? "skandalKita" : /{lawan}/.test(t) ? "skandalLawan" : "skandal";
  else if (j === "bencana") k = /tiada kemusnahan|amaran|diarah tidak turun|ancam|paras kritikal|jerebu|indeks pencemaran|gambut|denggi/i.test(t) ? "bencanaAmaran" : "bencana";
  else if (j === "antarabangsa") k = /harga minyak|jejas eksport/i.test(t) ? "ekonomiBuruk" : /rakyat malaysia di|pelajar malaysia di|terkandas/i.test(t) ? "antarabangsaRakyat" : RX_BAIK.test(t) && !/ketegangan|pertikaian|panggil duta|melonjak susulan konflik|krisis/.test(t) ? "antarabangsaBaik" : "antarabangsa";
  b.rk = RESPON_BERITA[k] ? k : (RESPON_BERITA[j] ? j : "isu");
  return b.rk;
}
const DIAM_BERITA = { puji: { peng: -0.1 }, kritik: { sok: -0.12, peng: -0.4 }, default: { peng: -0.1 } };

// ---------- Penjanaan ----------
function isiTemplat(t) {
  const komp = typeof komponenLain === "function" && komponenLain().length ? pick(komponenLain()) : (gab() !== "BEBAS" ? gab() : "rakan gabungan");
  const glcN = Object.values(S.glc?.senarai || {}).map((g) => g.nama);
  const ganti = {
    saya: namaPenuh(), parti: adaParti() ? parti().id : "Bebas", gab: gab(), lawan: lawanUtama(), negeri: S.kerusi.nnama, kawasan: (S.kerusi.dnama || S.kerusi.pnama),
    dm: DM.length ? pick(DM).nama : (S.kerusi.dnama || S.kerusi.pnama), komp, negara: pick(NEGARA_BERITA), org: pick(ORG_BERITA), glc: glcN.length ? pick(glcN) : pick(["Petronas", "TNB", "Khazanah Nasional", "PNB"]),
    mb: typeof gelaranKetua === "function" ? gelaranKetua() : "Menteri Besar", kem: typeof KEMENTERIAN !== "undefined" ? pick(KEMENTERIAN) : "Kewangan", jumlah: `RM${rint(50, 900)} juta`,
  };
  return t.replace(/\{(\w+)\}/g, (m, k) => ganti[k] ?? m);
}
function mediaUntuk(sek) { return pick(MEDIA_REKAAN[sek] || MEDIA_REKAAN[sek === "nasional" ? "umum" : "umum"]); }
function beritaBaru(o) {
  S.berita ??= [];
  // Jenis daripada modul lain: "baik"/"buruk" dipeta ke jenis berita sebenar
  if (o.jenis === "baik") o = { ...o, jenis: o.pemain ? "puji" : "isu" };
  else if (o.jenis === "buruk") o = { ...o, jenis: o.pemain ? "kritik" : o.sek === "politik" ? "politik" : "isu" };
  // Elak berita sama berulang (cth. laporan had belanja setiap kali berbelanja)
  const sama = S.berita.find((x) => x.tajuk === o.tajuk && S.minggu - x.w < 3);
  if (sama) return sama;
  const b = { id: (S.nextId = (S.nextId || 1) + 1), w: S.minggu, tahap: 1, resp: null, tamat: S.minggu + 2, media: mediaUntuk(o.sek), ...o };
  if (o.kesan) terapKesanBerita(o.kesan, 1);
  S.berita.unshift(b); return b;
}
function terapKesanBerita(k, m = 1) {
  if (!k) return;
  if (k.sok) kesanSemua(k.sok * m);
  if (k.peng) tambahPengaruh(k.peng * m);
  if (k.viral) S.viral = clamp(S.viral + k.viral * m, -50, 50);
  if (k.integ) S.integ = clamp(S.integ + k.integ * m, 0, 100);
  if (k.hub && typeof ubahHub === "function") ubahHub(k.hub * m);
}
// Berita daripada peristiwa sebenar minggu lepas (~50%)
function beritaPeristiwa() {
  const L = [], w = S.minggu - 1;
  const logW = S.log.filter((l) => l.w === w);
  // Log penting → berita
  logW.filter((l) => /penting/.test(l.jenis || "")).slice(0, 3).forEach((l) => {
    const t = l.t.replace(/^[^\wÀ-ɏ]+/u, "").replace(/\s*Lihat tab[^.]*\.?/g, "").replace(/\s*\([^)]*tab[^)]*\)/g, "").slice(0, 140);
    const pemain = /\b(anda|Anda)\b/.test(l.t);
    const sek = /gabungan|komponen|Majlis Presiden|usul/i.test(l.t) ? "politik" : /GLC|Yayasan|dividen/i.test(l.t) ? "ekonomi" : /SPRM|rasuah|siasat/i.test(l.t) ? "skandal" : /aduan|DM|kawasan/i.test(l.t) ? "kawasan" : /DUN|negeri|Exco/i.test(l.t) ? "negeri" : "nasional";
    L.push({ sek, jenis: pemain ? (/buruk/.test(l.jenis) ? "kritik" : "puji") : sek === "politik" ? "politik" : sek === "ekonomi" ? "ekonomi" : sek === "skandal" ? "skandal" : "isu", tajuk: pemain ? t.replace(/\bAnda\b/g, namaPenuh()).replace(/\banda\b/g, namaPenuh()) : t, pemain });
  });
  // Perubahan sokongan
  const lepas = S._sokBerita ?? sokPurata(), kini = sokPurata(); S._sokBerita = kini;
  if (Math.abs(kini - lepas) >= 0.6) L.push({ sek: "kawasan", jenis: kini > lepas ? "puji" : "kritik", pemain: true, tajuk: kini > lepas ? `Tinjauan: sokongan kepada ${namaPenuh()} di ${(S.kerusi.dnama || S.kerusi.pnama)} meningkat` : `Tinjauan: sokongan kepada ${namaPenuh()} di ${(S.kerusi.dnama || S.kerusi.pnama)} merosot` });
  // Aduan tular
  (S.aduan || []).filter((a) => a.tular && !a._berita).slice(0, 1).forEach((a) => { a._berita = 1; L.push({ sek: "kawasan", jenis: "kritik", pemain: true, tajuk: `Aduan tular di ${DM[a.dm]?.nama || (S.kerusi.dnama || S.kerusi.pnama)}: penduduk dakwa ${namaPenuh()} lambat bertindak`, kesan: { sok: -0.05 } }); });
  // Kritik / berbaik komponen
  (S.respKomp || []).filter((r) => r.w === w).forEach((r) => L.push({ sek: "politik", jenis: r.jenis === "kritik" ? "kritik" : "politik", pemain: r.jenis === "kritik", tajuk: r.jenis === "kritik" ? `${r.c} kritik ${parti().id}: ${r.sebab}` : `${r.c} dilihat mesra dengan ${r.p}, keretakan dalam ${gab()}?` }));
  // Pilihan raya hampir
  const lagi = S.prn - S.minggu;
  if (lagi > 0 && lagi <= 10 && Math.random() < 0.5) L.push({ sek: "politik", jenis: "politik", tajuk: `${lagi} minggu ke ${jenisKerusi() === "parlimen" ? "PRU" : "PRN"}: ${gab()} dan ${lawanUtama()} bersaing sengit di ${S.kerusi.nnama}` });
  // Musim: banjir (Nov–Jan), perayaan
  const t = tarikh();
  if ([11, 12, 1].includes(t.bulan) && Math.random() < 0.35) L.push({ sek: "bencana", jenis: "bencana", tajuk: `Monsun timur laut: amaran banjir dikeluarkan untuk ${S.kerusi.nnama}`, kesan: { sok: -0.02 } });
  if (typeof musimSemasa === "function") musimSemasa().slice(0, 1).forEach((m) => { if (Math.random() < 0.4) L.push({ sek: "nasional", jenis: "isu", tajuk: `Rakyat bersiap sambut ${m.nama}; harga barang keperluan dipantau` }); });
  // SPRM
  if ((S.sprm || 0) > 30 && Math.random() < 0.3) L.push({ sek: "skandal", jenis: "kritik", pemain: true, tajuk: `Portal dakwa SPRM sedang meneliti urusan berkaitan ${namaPenuh()}`, kesan: { integ: -0.5 } });
  return L;
}
function beritaMingguan() {
  if (!S?.kerusi) return;
  S.berita = (S.berita || []).filter((b) => S.minggu - b.w < 13);
  // Tamat tempoh: diam dikira hanya jika melibatkan pemain
  S.berita.forEach((b) => {
    if (!b.resp && S.minggu > b.tamat) {
      b.resp = "diam";
      if (b.pemain) { terapKesanBerita(DIAM_BERITA[b.jenis] || DIAM_BERITA.default, b.induk ? 0.5 : 1); log(`🗞️ Anda tidak memberi respons kepada berita "${b.tajuk.slice(0, 60)}…".`); }
    }
  });
  const sasar = rint(4, 8), ev = beritaPeristiwa().slice(0, Math.ceil(sasar / 2) + 1), baru = [...ev];
  const guna = new Set(S.berita.filter((b) => S.minggu - b.w < 8).map((b) => b.tpl));
  let cuba = 0;
  while (baru.length < sasar && cuba++ < 40) {
    const i = rint(0, TB.length - 1); if (guna.has(i)) continue; guna.add(i);
    const [sek, jenis, tajuk, kesan] = TB[i];
    const pemain = jenis === "puji" || jenis === "kritik";
    if (pemain && baru.filter((b) => b.pemain).length >= 2) continue;
    baru.push({ sek, jenis, tajuk: isiTemplat(tajuk), kesan, pemain, tpl: i });
  }
  // Berita utama: yang paling besar (melibatkan pemain atau bencana/skandal)
  const utama = baru.find((b) => b.pemain) || baru.find((b) => ["bencana", "skandal"].includes(b.sek));
  if (utama) utama.utama = true;
  baru.forEach((b) => beritaBaru(b));
}
function responBerita(id, pil) {
  const b = (S.berita || []).find((x) => x.id === id); if (!b || b.resp) return;
  const R = RESPON_BERITA[kunciRespon(b)].find((x) => x[0] === pil); if (!R) return;
  const [kod, nama, k, skill, risiko] = R;
  if (k.kos && !bayar(k.kos, $("#src-berita")?.value || "sendiri")) return render();
  // Peluang berjaya ikut kemahiran; respons berisiko boleh memakan diri
  const pel = clamp(0.55 + (lvl(skill) - 1) * 0.05 + (S.pengaruh - 40) / 400, 0.2, 0.95);
  const ok = !risiko || Math.random() < pel;
  terapKesanBerita(k, (ok ? 1 : -0.8) * (b.pemain ? 1 : 0.6));
  xp(skill, 4);
  b.resp = kod; b.respNama = nama; b.ok = ok;
  log(`🗞️ Respons kepada "${b.tajuk.slice(0, 60)}…": ${nama}${ok ? "" : " — memakan diri"}.`, ok ? "baik" : "buruk");
  beritaSusulan(b, ok, nama);
  simpan(); render();
}

// Berita susulan: merujuk berita ASAL (bukan tajuk susulan bersarang) dan respons yang dipilih.
// - Respons diterima baik → laporan maklum balas positif (tiada respons diperlukan; kesan kecil terus).
// - Lawan mempertikai → hanya bagi berita kritik/isu, atau jika respons memakan diri; pilihan respons berbeza.
function beritaSusulan(b, ok, nama) {
  if (b.tahap >= 3 || b.susulPuji) return;
  const akar = b.akar || b.tajuk, pendek = akar.length > 60 ? akar.slice(0, 58).replace(/\s+\S*$/, "") + "…" : akar;
  const asalBaik = ["puji"].includes(b.jenisAkar || b.jenis);
  const pertikai = !ok || (!asalBaik && Math.random() < 0.35);
  if (Math.random() > (pertikai ? 0.6 : b.pemain ? 0.4 : 0.25)) return;
  const asas = { sek: b.sek, pemain: true, tahap: b.tahap + 1, induk: b.id, akar, jenisAkar: b.jenisAkar || b.jenis };
  const tindak = nama.replace(/^[^\p{L}]+/u, "").replace(/\s*\(RM[^)]*\)/, "").toLowerCase();
  if (pertikai) {
    beritaBaru({ ...asas, jenis: "kritik", rk: "susulKritik", tamat: S.minggu + 1,
      tajuk: asalBaik ? `${lawanUtama()} sindir ${namaPenuh()}: "${pendek}" sekadar gimik politik` : !ok ? `Langkah ${namaPenuh()} (${tindak}) berhubung "${pendek}" dikritik hebat` : `${lawanUtama()} pertikai penjelasan ${namaPenuh()} tentang "${pendek}"` });
  } else {
    const k = asalBaik ? { peng: 0.2 } : { peng: 0.2, sok: 0.03 };
    const s2 = beritaBaru({ ...asas, jenis: "puji", susulPuji: true, kesan: k,
      tajuk: asalBaik ? `Penganalisis: ${namaPenuh()} wajar dipuji selepas "${pendek}"` : `Rakyat sambut baik langkah ${namaPenuh()} (${tindak}) berhubung "${pendek}"` });
    if (s2 && !s2.resp) { s2.resp = "tiada"; s2.respNama = "Maklum balas positif — tiada respons diperlukan"; }
  }
}

// ---------- Paparan ----------
function kadBerita(b, buka) {
  const R = RESPON_BERITA[kunciRespon(b)], aktif = !b.resp && S.minggu <= b.tamat;
  const susul = b.induk ? `<span class="lencana">susulan ${b.tahap}/3</span> ` : "";
  return `<div class="berita ${b.pemain ? "saya" : ""} ${b.utama ? "utama" : ""}">
    <div class="kecil">${b.pemain ? "⭐ " : ""}${esc(SEKSYEN_BERITA[b.sek] || b.sek)} · ${esc(b.media)} · ${tarikh(b.w).teks}</div>
    <b>${susul}${esc(b.tajuk)}</b>
    ${b.resp ? `<p class="kecil ${b.ok === false ? "merah" : b.resp === "diam" ? "" : "hijau"}">${b.resp === "diam" ? "🙊 Tiada respons" : b.resp === "tiada" ? `ℹ️ ${esc(b.respNama)}` : `✅ ${esc(b.respNama || b.resp)}${b.ok === false ? " (memakan diri)" : ""}`}</p>`
      : aktif ? `<details ${buka || b.pemain ? "open" : ""}><summary class="kecil">💬 Respons${b.pemain ? ` (sebelum ${tarikh(b.tamat).teks}; diam dikira)` : " (pilihan)"}</summary><div class="dana-grid">${R.map(([k, n, ks]) => `<button onclick="responBerita(${b.id},'${k}')">${n}<br><span class="kecil">${esc(teksKesanB(ks))}</span></button>`).join("")}</div></details>` : `<p class="kecil">⌛ Tempoh respons tamat</p>`}
  </div>`;
}
function teksKesanB(k) {
  const L = [];
  if (k.sok) L.push(`sokongan ${k.sok > 0 ? "+" : ""}${k.sok}`); if (k.peng) L.push(`pengaruh ${k.peng > 0 ? "+" : ""}${k.peng}`);
  if (k.viral) L.push(`tular ${k.viral > 0 ? "+" : ""}${k.viral}`); if (k.integ) L.push(`integriti ${k.integ > 0 ? "+" : ""}${k.integ}`);
  if (k.hub) L.push(`hubungan gabungan +${k.hub}`);
  return L.join(" · ");
}
function vBeritaSenarai() {
  const B = S.berita || [], sek = S.beritaSek || "semua";
  const tunggu = B.filter((b) => b.pemain && !b.resp && S.minggu <= b.tamat).length;
  const bil = (s) => B.filter((b) => b.sek === s).length;
  let h = `<section class="kad"><h3>🗞️ Berita</h3><p class="kecil">Media rekaan. ⭐ = melibatkan anda. Semua berita boleh direspons; berita ⭐ perlu respons dalam 2 minggu (diam dikira). Disimpan 3 bulan.${tunggu ? ` <b class="merah">${tunggu} berita ⭐ menunggu respons.</b>` : ""}</p>
    <div class="chips"><button class="chip ${sek === "semua" ? "pilih" : ""}" onclick="S.beritaSek='semua';render()">Semua (${B.length})</button><button class="chip ${sek === "saya" ? "pilih" : ""}" onclick="S.beritaSek='saya';render()">⭐ Saya (${B.filter((b) => b.pemain).length})</button>${Object.entries(SEKSYEN_BERITA).map(([k, n]) => `<button class="chip ${sek === k ? "pilih" : ""} ${bil(k) ? "" : "kosong"}" onclick="S.beritaSek='${k}';render()">${n} (${bil(k)})</button>`).join("")}</div>
    <div class="baris">Dana respons: ${pilihSumber("src-berita")}</div></section>`;
  const L = B.filter((b) => sek === "semua" || (sek === "saya" ? b.pemain : b.sek === sek));
  if (!L.length) return h + `<section class="kad"><p class="kecil">Tiada berita dalam seksyen ini. Berita baharu keluar setiap minggu.</p></section>`;
  const kump = {}; L.forEach((b) => (kump[b.w] ??= []).push(b));
  Object.entries(kump).sort((a, b) => b[0] - a[0]).slice(0, 13).forEach(([w, X]) => {
    h += `<section class="kad"><h4>📅 Minggu ${+w + 1} · ${tarikh(+w).teks}</h4>${X.sort((a, b) => (b.utama ? 1 : 0) - (a.utama ? 1 : 0)).map((b) => kadBerita(b)).join("")}</section>`;
  });
  return h;
}
function vBerita() { return subTab("berita", [["berita", "🗞️ Berita", vBeritaSenarai, true], ["log", "📜 Log", vLog, true]]); }
{
  const _pp = perkaraPenting;
  perkaraPenting = function () {
    const L = _pp.apply(this, arguments);
    if (S) (S.berita || []).filter((b) => b.pemain && !b.resp && S.minggu <= b.tamat).slice(0, 3).forEach((b) => L.push({ t: `🗞️ Berita ⭐: "${b.tajuk.slice(0, 60)}${b.tajuk.length > 60 ? "…" : ""}" — beri respons`, go: "TAB='berita';SUBTAB['berita']='berita';S.beritaSek='saya';" }));
    return L;
  };
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function () {
    const r = _ms.apply(this, arguments);
    try { beritaMingguan(); } catch (e) { console.error(e); }
    return r;
  };
}
