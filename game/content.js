// ============================================================
// KANDUNGAN: aduan rakyat, isu semasa, bantuan musim, kemahiran,
// janji manifesto. Watak & nama orang dalam game ialah rekaan.
// ============================================================

// kat = kategori (sub-tab dalam tab Kemahiran), kesan = ringkasan kesan dalam game
const KATEGORI_KEMAHIRAN = [
  ["kepimpinan", "🧭 A. Kepimpinan"], ["komunikasi", "🎤 B. Komunikasi"], ["ilmuPolitik", "🏛️ C. Ilmu Politik & Kenegaraan"],
  ["dasar", "📑 D. Pentadbiran & Dasar Awam"], ["ekonomi", "💹 E. Ekonomi & Kewangan"], ["strategi", "♟️ F. Strategi Politik"],
  ["media", "📱 G. Media & Teknologi"], ["masyarakat", "🏘️ H. Memahami Masyarakat"], ["penyelidikan", "🔬 I. Penyelidikan & Pemikiran"],
  ["peribadi", "💪 J. Peribadi & Profesional"], ["program", "📋 K. Organisasi & Pengurusan Program"], ["khusus", "🕌 L. Bidang Khusus & Kemasyarakatan"],
]
const KEMAHIRAN = [
  { id: "pidato", kat: "komunikasi", nama: "Pengucapan Awam / Ceramah", kursus: "Kelas pidato & pengucapan awam", kesan: "Ceramah lebih berkesan, kutipan derma ceramah lebih besar, lobi majoriti parti sendiri" },
  { id: "media", kat: "media", nama: "Pengurusan Media Sosial", kursus: "Kursus media sosial & video", kesan: "Kempen media sosial lebih berkesan, peluang tular positif, aduan tular kurang merosakkan" },
  { id: "bahasa", kat: "khusus", nama: "Bahasa", kursus: "Kelas Mandarin / Tamil", kesan: "Kesan positif kepada pengundi Cina dan India lebih besar" },
  { id: "debat", kat: "komunikasi", nama: "Kemahiran Debat & Perbahasan", kursus: "Bengkel debat & perbahasan Dewan", kesan: "Perbahasan Dewan Negara lebih berjaya, kempen pemilihan parti lebih kuat" },
  { id: "krisis", kat: "komunikasi", nama: "Komunikasi Krisis", kursus: "Kursus komunikasi krisis", kesan: "Kesan buruk isu dan aduan tular dikurangkan" },
  { id: "penulisan", kat: "komunikasi", nama: "Penulisan Politik", kursus: "Bengkel penulisan ucapan & kenyataan media", kesan: "Kenyataan akhbar dan artikel mengekalkan liputan: tular naik setiap minggu (tahap 5 & 10)" },
  { id: "pr", kat: "media", nama: "Hubungan Media & Perhubungan Awam", kursus: "Kursus perhubungan awam & imej", kesan: "Imej awam terjaga: hubungan gabungan dan tular naik perlahan (tahap 5 & 10)" },
  { id: "visual", kat: "media", nama: "Reka Bentuk Grafik", kursus: "Kursus reka grafik, poster & suntingan video", kesan: "Bahan kempen & cenderamata parti: tabung parti bertambah setiap minggu (tahap 5 & 10)" },
  { id: "rangkaian", kat: "peribadi", nama: "Membina Jaringan & Lobi", kursus: "Program kepimpinan & jaringan", kesan: "Ziarah, rujukan agensi, kutipan dana, lobi jawatan dan GLC" },
  { id: "rundingan", kat: "komunikasi", nama: "Kemahiran Rundingan & Diplomasi", kursus: "Kursus rundingan strategik", kesan: "Peluang lobi sokongan majoriti dan jawatan GLC lebih tinggi" },
  { id: "kepimpinan", kat: "kepimpinan", nama: "Kepimpinan Organisasi", kursus: "Program kepimpinan parti", kesan: "Pengaruh daripada program parti dan ahli baru daripada kempen ahli bertambah" },
  { id: "strategi", kat: "strategi", nama: "Strategi Politik & Pilihan Raya", kursus: "Bengkel jentera pilihan raya", kesan: "Undi tambahan semasa menjadi calon" },
  { id: "data", kat: "media", nama: "Analisis Data (Data Analytics)", kursus: "Kursus analisis data pengundi", kesan: "Sasaran pengundi lebih tepat: undi tambahan semasa menjadi calon, kempen media lebih berkesan" },
  { id: "organisasi", kat: "strategi", nama: "Pengurusan Jentera Organisasi", kursus: "Kursus pengurusan cawangan & ranting", kesan: "Cawangan aktif: ahli baru setiap minggu (tahap 5 & 10)" },
  { id: "pengundi", kat: "strategi", nama: "Pengurusan Daftar Pengundi", kursus: "Kursus Unit Pengundi & semakan daftar", kesan: "Pengundi atas pagar dikenal pasti: sokongan semua DM naik sedikit (tahap 5 & 10)" },
  { id: "risikan", kat: "strategi", nama: "Risikan Politik", kursus: "Kursus analisis risikan & ancaman politik", kesan: "Tahu gerak lawan dan rakan: pengaruh dan hubungan gabungan naik (tahap 5 & 10)" },
  { id: "protokol", kat: "program", nama: "Pengurusan Protokol", kursus: "Kursus protokol rasmi & majlis istiadat", kesan: "Dihormati di majlis rasmi: pengaruh naik perlahan (tahap 5 & 10)" },
  { id: "pentadbiran", kat: "dasar", nama: "Pentadbiran Kerajaan", kursus: "Kursus pengurusan awam", kesan: "Kos aduan lebih rendah, pengurusan GLC" },
  { id: "ekonomi", kat: "ekonomi", nama: "Ekonomi Makro & Dasar", kursus: "Kursus ekonomi & dasar awam", kesan: "Pendapatan sampingan, cadangan belanjawan, pengurusan GLC" },
  { id: "undang", kat: "ilmuPolitik", nama: "Undang-undang Malaysia", kursus: "Kursus undang-undang & perlembagaan", kesan: "Risiko disiasat SPRM dan kos guaman lebih rendah" },
  { id: "integriti", kat: "kepimpinan", nama: "Kepimpinan Berintegriti (Etika)", kursus: "Kursus tadbir urus & integriti", kesan: "Risiko SPRM susut lebih cepat setiap minggu, integriti naik perlahan" },
  { id: "antarabangsa", kat: "ilmuPolitik", nama: "Hubungan Antarabangsa", kursus: "Program diplomasi & pelaburan asing", kesan: "Keputusan GLC berisiko (eksport, usahasama, ambil alih) kurang gagal" },
  { id: "kewangan", kat: "dasar", nama: "Pengurusan Kewangan Awam", kursus: "Kursus perakaunan kerajaan & audit", kesan: "Penjimatan perbelanjaan peribadi setiap minggu (tahap 5 & 10)" },
  { id: "teknologi", kat: "khusus", nama: "Teknologi & Kerajaan Digital", kursus: "Kursus transformasi digital sektor awam", kesan: "XP tambahan Media dan Analisis Data setiap minggu (tahap 5 & 10)" },
  { id: "alam", kat: "khusus", nama: "Alam Sekitar & Iklim", kursus: "Kursus dasar alam sekitar & pengurusan banjir", kesan: "Pengurusan banjir & kebersihan: sokongan semua DM naik sedikit (tahap 5 & 10)" },
  { id: "kesihatan", kat: "khusus", nama: "Dasar Kesihatan Awam", kursus: "Kursus kesihatan awam & klinik komuniti", kesan: "Klinik bergerak & saringan: sokongan semua DM naik sedikit (tahap 5 & 10)" },
  { id: "pendidikan", kat: "khusus", nama: "Dasar Pendidikan", kursus: "Kursus dasar pendidikan & tuisyen komuniti", kesan: "Kelas tuisyen rakyat: ahli baru dan XP kemahiran rawak (tahap 5 & 10)" },
  { id: "keselamatan", kat: "khusus", nama: "Keselamatan & Ketenteraman", kursus: "Kursus keselamatan awam & rondaan komuniti", kesan: "Risiko SPRM susut dan integriti naik perlahan (tahap 5 & 10)" },
  { id: "perancangan", kat: "khusus", nama: "Perancangan Bandar & Wilayah", kursus: "Kursus perancangan bandar & infrastruktur", kesan: "Projek lebih cekap: peruntukan wakil rakyat bertambah setiap minggu (tahap 5 & 10)" },
  { id: "pertanian", kat: "khusus", nama: "Pertanian & Keterjaminan Makanan", kursus: "Kursus agro-makanan & koperasi peladang", kesan: "Sokongan pengundi Melayu dan Bumiputera luar bandar naik (tahap 5 & 10)" },
  { id: "agama", kat: "khusus", nama: "Agama / Kemasyarakatan", kursus: "Pengajian pondok / kuliah", kesan: "Kesan positif kepada pengundi Melayu lebih besar" },
  { id: "kebajikan", kat: "masyarakat", nama: "Pengurusan Kebajikan Masyarakat", kursus: "Kursus kerja sosial komuniti", kesan: "Ziarah dan bantuan musim lebih berkesan" },
  { id: "belia", kat: "khusus", nama: "Mobilisasi Belia", kursus: "Program kepimpinan belia", kesan: "Kos memperkukuh jentera lebih murah, lebih ramai ahli baru" },
  { id: "budaya", kat: "khusus", nama: "Budaya & Masyarakat Pribumi", kursus: "Kursus adat & budaya Orang Asal / Bumiputera Sabah Sarawak", kesan: "Kesan positif kepada pengundi kaum lain (Orang Asal, Bumiputera Sabah & Sarawak) lebih besar" },
  { id: "dakwah", kat: "khusus", nama: "Dakwah & Tarbiyah", kursus: "Kursus dakwah & usrah", kesan: "Pengaruh dan sokongan pengundi Melayu naik (tahap 5 & 10)" },
  { id: "sukarelawan", kat: "program", nama: "Pengurusan Sukarelawan", kursus: "Kursus pengurusan sukarelawan & bantuan bencana", kesan: "Pasukan sukarelawan menguatkan jentera sekali-sekala (tahap 5 & 10)" },
  { id: "wanita", kat: "khusus", nama: "Pemerkasaan Wanita & Keluarga", kursus: "Kursus pemerkasaan wanita & keluarga", kesan: "Program keluarga: sokongan semua DM naik sedikit (tahap 5 & 10)" },
  { id: "luarBandar", kat: "khusus", nama: "Pembangunan Luar Bandar", kursus: "Kursus pembangunan kampung & JKKK", kesan: "Sokongan pengundi Melayu & Bumiputera luar bandar naik (tahap 5 & 10)" },
  { id: "pekerja", kat: "khusus", nama: "Hal Ehwal Pekerja & Kesatuan", kursus: "Kursus perhubungan perusahaan & kesatuan", kesan: "Sokongan pengundi Cina & India (pekerja bandar) naik (tahap 5 & 10)" },
  { id: "perniagaan", kat: "ekonomi", nama: "Keusahawanan", kursus: "Kursus usahawan & pengurusan perniagaan", kesan: "Pendapatan perniagaan sampingan mingguan naik" },
  { id: "dana", kat: "ekonomi", nama: "Pengurusan Dana (Fundraising)", kursus: "Bengkel kutipan dana politik", kesan: "Hasil makan malam amal, jualan barangan dan derma korporat lebih besar" },
  { id: "stamina", kat: "khusus", nama: "Kecergasan & Stamina", kursus: "Program kecergasan & pengurusan masa", kesan: "Ceramah dan ziarah berulang di DM sama dalam seminggu kurang merosot kesannya" },
  { id: "emosi", kat: "peribadi", nama: "Kecerdasan Emosi", kursus: "Kursus kecerdasan emosi & pengurusan konflik", kesan: "Tenang ketika krisis: hubungan gabungan dan integriti naik perlahan (tahap 5 & 10)" },
  { id: "masa", kat: "peribadi", nama: "Pengurusan Masa", kursus: "Kursus produktiviti & pengurusan jadual", kesan: "XP tambahan setiap minggu kepada kemahiran paling lemah (tahap 5 & 10)" },
  { id: "pelaburan", kat: "khusus", nama: "Pelaburan & Pasaran Modal", kursus: "Kursus pelaburan & pasaran modal", kesan: "Pulangan pelaburan peribadi lebih tinggi (tahap 5 & 10)" },
];

// k = kategori, t = aduan, kos = [min,max] RM, kaum = kumpulan paling terkesan (opsyenal)
const ADUAN = [
  // Infrastruktur
  { k: "Infrastruktur", t: "Jalan berlubang di lorong utama, motosikal terjatuh", kos: [3000, 9000] },
  { k: "Infrastruktur", t: "Jalan kampung belum bertar, berdebu bila panas", kos: [8000, 20000] },
  { k: "Infrastruktur", t: "Jambatan kayu usang merentasi parit", kos: [10000, 25000] },
  { k: "Infrastruktur", t: "Lampu jalan rosak sebulan, kawasan gelap", kos: [1500, 4000] },
  { k: "Infrastruktur", t: "Papan tanda jalan hilang", kos: [500, 1500] },
  { k: "Infrastruktur", t: "Longkang tersumbat, air bertakung", kos: [1500, 5000] },
  { k: "Infrastruktur", t: "Banjir kilat setiap kali hujan lebat", kos: [10000, 30000] },
  { k: "Infrastruktur", t: "Bekalan air terputus 3 hari", kos: [2000, 6000] },
  { k: "Infrastruktur", t: "Air paip keruh dan berbau", kos: [2000, 5000] },
  { k: "Infrastruktur", t: "Tekanan air rendah di rumah tingkat atas", kos: [3000, 8000] },
  { k: "Infrastruktur", t: "Gangguan bekalan elektrik berulang", kos: [2000, 6000] },
  { k: "Infrastruktur", t: "Liputan internet sangat lemah", kos: [3000, 9000] },
  { k: "Infrastruktur", t: "Hentian bas usang, tiada bumbung", kos: [3000, 7000] },
  // Kebajikan
  { k: "Kebajikan", t: "Warga emas tinggal seorang perlukan bantuan JKM", kos: [800, 2500] },
  { k: "Kebajikan", t: "Ibu tunggal 4 anak perlukan bantuan bulanan", kos: [1000, 3000] },
  { k: "Kebajikan", t: "OKU perlukan kerusi roda baru", kos: [800, 2000] },
  { k: "Kebajikan", t: "Rumah usang hampir roboh", kos: [8000, 25000] },
  { k: "Kebajikan", t: "Permohonan rumah PPR tersangkut", kos: [500, 1500] },
  { k: "Kebajikan", t: "Anak tak mampu bayar yuran asrama", kos: [600, 1800] },
  { k: "Kebajikan", t: "Bantuan bil hospital pembedahan jantung", kos: [3000, 10000] },
  { k: "Kebajikan", t: "Pesakit dialisis perlukan tambang ke hospital", kos: [800, 2500] },
  { k: "Kebajikan", t: "Pesakit terlantar perlukan katil hospital", kos: [1500, 3500] },
  { k: "Kebajikan", t: "Bantuan zakat lambat diproses", kos: [300, 1000], kaum: "melayu" },
  { k: "Kebajikan", t: "Keluarga miskin perlukan bantuan pengebumian", kos: [1000, 3000] },
  // Ekonomi
  { k: "Ekonomi", t: "Graduan menganggur setahun minta bantuan kerja", kos: [500, 2000] },
  { k: "Ekonomi", t: "Peniaga kecil perlukan lesen berniaga", kos: [300, 1200] },
  { k: "Ekonomi", t: "Penjaja pasar malam dihalau PBT", kos: [500, 2000] },
  { k: "Ekonomi", t: "Peniaga perlukan modal mikro", kos: [2000, 6000] },
  { k: "Ekonomi", t: "Pesawah: baja subsidi lambat sampai", kos: [2000, 6000], kaum: "melayu" },
  { k: "Ekonomi", t: "Tali air sawah rosak", kos: [5000, 15000], kaum: "melayu" },
  { k: "Ekonomi", t: "Penoreh getah terjejas harga getah jatuh", kos: [2000, 5000], kaum: "melayu" },
  { k: "Ekonomi", t: "Kedai runcit terjejas harga barang naik", kos: [1000, 3000], kaum: "cina" },
  { k: "Ekonomi", t: "Pekerja kilang diberhentikan tanpa pampasan", kos: [1000, 4000], kaum: "india" },
  // Tanah & Perumahan
  { k: "Tanah", t: "Geran tanah tidak siap 10 tahun", kos: [1000, 4000] },
  { k: "Tanah", t: "Pertikaian tanah pusaka antara adik-beradik", kos: [500, 2000] },
  { k: "Tanah", t: "Pertikaian sempadan tanah dengan jiran", kos: [500, 1500] },
  { k: "Tanah", t: "Projek perumahan terbengkalai, pembeli terkandas", kos: [5000, 20000] },
  { k: "Tanah", t: "Setinggan diberi notis pengusiran", kos: [2000, 8000] },
  // Sosial & Keselamatan
  { k: "Keselamatan", t: "Mat rempit berlumba haram tiap malam", kos: [1000, 4000] },
  { k: "Keselamatan", t: "Penagih dadah berkeliaran di taman", kos: [2000, 6000] },
  { k: "Keselamatan", t: "Kes pecah rumah meningkat", kos: [2000, 6000] },
  { k: "Keselamatan", t: "Anjing liar menyerang kanak-kanak", kos: [1000, 3000] },
  { k: "Keselamatan", t: "Pembakaran terbuka, asap masuk rumah", kos: [500, 2000] },
  { k: "Keselamatan", t: "Bunyi bising kilang waktu malam", kos: [1000, 3000] },
  { k: "Keselamatan", t: "Pendatang asing tanpa izin tinggal beramai-ramai", kos: [1000, 3000] },
  // Pendidikan & Agama
  { k: "Pendidikan", t: "Sekolah sesak, kelas lebih 40 murid", kos: [5000, 15000] },
  { k: "Pendidikan", t: "SJK(C) perlukan dana baik pulih bangunan", kos: [5000, 15000], kaum: "cina" },
  { k: "Pendidikan", t: "SJK(T) kekurangan peralatan makmal komputer", kos: [4000, 12000], kaum: "india" },
  // Agama: Jabatan Agama Islam Negeri HANYA mengurus hal ehwal Islam. Urusan agama lain dirujuk ke unit hal ehwal bukan Islam,
  // dan peruntukan / dana hal ehwal agama Islam tidak boleh digunakan untuk rumah ibadat atau sambutan agama lain.
  { k: "Agama", t: "KAFA kekurangan peruntukan guru", kos: [2000, 6000], kaum: "melayu", islam: true },
  { k: "Agama", t: "Surau perlukan baik pulih bumbung", kos: [5000, 15000], kaum: "melayu", islam: true },
  { k: "Agama", t: "Tanah perkuburan Islam hampir penuh", kos: [8000, 20000], kaum: "melayu", islam: true },
  { k: "Agama", t: "Kuil perlukan sumbangan baik pulih", kos: [4000, 12000], kaum: "india", bukanIslam: true, agensiKhas: "Unit Hal Ehwal Bukan Islam (Pejabat Setiausaha Kerajaan Negeri)" },
  { k: "Agama", t: "Tokong perlukan sumbangan sambutan perayaan", kos: [2000, 6000], kaum: "cina", bukanIslam: true, agensiKhas: "Unit Hal Ehwal Bukan Islam (Pejabat Setiausaha Kerajaan Negeri)" },
  { k: "Agama", t: "Gereja perlukan baik pulih dewan serbaguna", kos: [3000, 10000], kaum: "lain", bukanIslam: true, agensiKhas: "Unit Hal Ehwal Bukan Islam (Pejabat Setiausaha Kerajaan Negeri)" },
  { k: "Agama", t: "Tanah perkuburan bukan Islam hampir penuh", kos: [8000, 20000], kaum: "cina", bukanIslam: true, agensiKhas: "Majlis Daerah & Unit Hal Ehwal Bukan Islam" },
  // Kesihatan & Alam Sekitar
  { k: "Kesihatan", t: "Klinik kesihatan sesak, menunggu 5 jam", kos: [3000, 10000] },
  { k: "Kesihatan", t: "Kes denggi meningkat, perlu fogging", kos: [1000, 3000] },
  { k: "Alam Sekitar", t: "Sampah tidak dikutip seminggu", kos: [1000, 3000] },
  { k: "Alam Sekitar", t: "Tapak pelupusan sampah haram", kos: [2000, 6000] },
  { k: "Alam Sekitar", t: "Sungai tercemar, bau busuk", kos: [3000, 10000] },
  { k: "Alam Sekitar", t: "Tebing sungai runtuh dekat rumah", kos: [10000, 30000] },
  // Pentadbiran
  { k: "Pentadbiran", t: "Permohonan IC anak tersangkut di JPN", kos: [200, 800] },
  { k: "Pentadbiran", t: "Sijil lahir lewat daftar", kos: [200, 800] },
  { k: "Pentadbiran", t: "Kad OKU tidak diproses", kos: [200, 600] },
  { k: "Pentadbiran", t: "Saman PBT dirasakan tidak adil", kos: [300, 1000] },
  { k: "Pentadbiran", t: "Cukai pintu naik mendadak", kos: [500, 2000] },
];

// Isu semasa rawak. kesan = perubahan sokongan ikut kaum (mata), vir = viral,
// integ = integriti, wang = duit diterima (+) / dibelanja (-), kos = kos tindakan.
const ISU = [
  { k: "Ekonomi", t: "Harga ayam dan telur naik mendadak", p: [
    { t: "Agih bakul makanan di DM miskin", kos: 8000, kesan: { melayu: 3, cina: 2, india: 3 } },
    { t: "Kenyataan media salahkan kerajaan", kos: 0, kesan: { melayu: 1, cina: 0, india: 1 }, cond: "pembangkang" },
    { t: "Pertahan dasar kerajaan", kos: 0, kesan: { melayu: -2, cina: -1, india: -1 }, cond: "kerajaan" },
    { t: "Diam", kos: 0, kesan: { melayu: -1, cina: -1, india: -1 } } ] },
  { k: "Ekonomi", t: "Subsidi bersasar RON95 dilaksanakan", p: [
    { t: "Adakan klinik bantu rakyat daftar subsidi", kos: 3000, kesan: { melayu: 2, cina: 1, india: 2 }, xp: "pentadbiran" },
    { t: "Kritik pelaksanaan di media sosial", kos: 500, kesan: { melayu: 2, cina: 1, india: 1 }, vir: 5, xp: "media" },
    { t: "Diam", kos: 0, kesan: { melayu: -1, cina: 0, india: -1 } } ] },
  { k: "Ekonomi", t: "Kenaikan kadar SST diumumkan", p: [
    { t: "Forum ekonomi bersama peniaga", kos: 4000, kesan: { melayu: 1, cina: 3, india: 1 }, xp: "ekonomi" },
    { t: "Kenyataan media", kos: 0, kesan: { melayu: 1, cina: 1, india: 1 } } ] },
  { k: "Ekonomi", t: "Kilang elektronik di {kawasan} tutup, 800 diberhentikan", p: [
    { t: "Buka kaunter bantuan kerja", kos: 6000, kesan: { melayu: 3, cina: 2, india: 4 }, xp: "pentadbiran" },
    { t: "Lawat pekerja & beri sumbangan", kos: 10000, kesan: { melayu: 3, cina: 3, india: 5 } },
    { t: "Abaikan", kos: 0, kesan: { melayu: -2, cina: -2, india: -4 } } ] },
  { k: "Ekonomi", t: "Pelabur asing buka kilang baru di {negeri}", p: [
    { t: "Hantar senarai penganggur tempatan untuk diambil kerja", kos: 1000, kesan: { melayu: 2, cina: 2, india: 2 }, xp: "rangkaian" },
    { t: "Hantar ucapan tahniah sahaja", kos: 0, kesan: { melayu: 0, cina: 1, india: 0 } } ] },
  { k: "Ekonomi", t: "Harga padi jatuh, pesawah merungut", p: [
    { t: "Desak harga lantai padi dinaikkan", kos: 0, kesan: { melayu: 3, cina: 0, india: 0 }, xp: "ekonomi" },
    { t: "Sumbangan kepada persatuan peladang", kos: 5000, kesan: { melayu: 4, cina: 0, india: 0 } } ] },
  { k: "Ekonomi", t: "Kekurangan beras tempatan di pasar raya", p: [
    { t: "Jual beras murah di DM", kos: 7000, kesan: { melayu: 3, cina: 2, india: 3 } },
    { t: "Kenyataan media", kos: 0, kesan: { melayu: 1, cina: 0, india: 1 } } ] },
  { k: "Bencana", t: "Banjir monsun melanda {kawasan}", p: [
    { t: "Turun padang & buka PPS", kos: 12000, kesan: { melayu: 6, cina: 5, india: 6 }, xp: "pentadbiran" },
    { t: "Hantar bantuan melalui petugas", kos: 6000, kesan: { melayu: 3, cina: 3, india: 3 } },
    { t: "Hantar posting simpati di Facebook", kos: 0, kesan: { melayu: -2, cina: -2, india: -2 }, vir: -5 } ] },
  { k: "Bencana", t: "Kemarau, catuan air diumumkan", p: [
    { t: "Sewa lori tangki air", kos: 8000, kesan: { melayu: 4, cina: 4, india: 4 } },
    { t: "Kenyataan media desak syarikat air negeri", kos: 0, kesan: { melayu: 1, cina: 1, india: 1 } } ] },
  { k: "Bencana", t: "Ribut kuat, banyak pokok tumbang", p: [
    { t: "Gerakkan petugas gotong-royong", kos: 3000, kesan: { melayu: 3, cina: 2, india: 3 }, xp: "strategi" },
    { t: "Diam", kos: 0, kesan: { melayu: -1, cina: -1, india: -1 } } ] },
  { k: "Bencana", t: "Jerebu rentas sempadan, IPU tidak sihat", p: [
    { t: "Agih topeng muka percuma", kos: 3000, kesan: { melayu: 2, cina: 2, india: 2 } },
    { t: "Kenyataan media", kos: 0, kesan: { melayu: 0, cina: 1, india: 0 } } ] },
  { k: "Bencana", t: "Kes denggi melonjak di {kawasan}", p: [
    { t: "Gotong-royong cari & musnah aedes", kos: 2500, kesan: { melayu: 3, cina: 2, india: 3 } },
    { t: "Diam", kos: 0, kesan: { melayu: -1, cina: -1, india: -1 } } ] },
  { k: "Politik", t: "Seorang ADUN negeri lain lompat parti, PRK diadakan", p: [
    { t: "Pergi bantu kempen PRK", kos: 5000, kesan: { melayu: 0, cina: 0, india: 0 }, pengaruh: 6, xp: "strategi" },
    { t: "Tidak terlibat", kos: 0, kesan: { melayu: 0, cina: 0, india: 0 }, pengaruh: -2 } ] },
  { k: "Politik", t: "Krisis dalaman parti: puak berbalah di media", p: [
    { t: "Sokong pimpinan secara terbuka", kos: 0, kesan: { melayu: 0, cina: 0, india: 0 }, pengaruh: 5 },
    { t: "Kekal neutral", kos: 0, kesan: { melayu: 1, cina: 1, india: 1 }, pengaruh: -1 },
    { t: "Sertai puak penentang", kos: 0, kesan: { melayu: 0, cina: 0, india: 0 }, pengaruh: -6, vir: 6 } ] },
  { k: "Politik", t: "Isu peruntukan Persekutuan kepada {negeri} dipotong", p: [
    { t: "Pertahan hak negeri di ceramah", kos: 1000, kesan: { melayu: 3, cina: 1, india: 1 }, xp: "pidato" },
    { t: "Diam", kos: 0, kesan: { melayu: -1, cina: 0, india: 0 } } ] },
  { k: "Politik", t: "Isu bekalan air {negeri} dengan negeri jiran", p: [
    { t: "Kenyataan tegas pertahan {negeri}", kos: 0, kesan: { melayu: 3, cina: 2, india: 2 }, vir: 4 },
    { t: "Seru penyelesaian bersama", kos: 0, kesan: { melayu: 1, cina: 2, india: 1 } } ] },
  { k: "Skandal", t: "Pemimpin lawan disiasat SPRM", p: [
    { t: "Hentam di ceramah dan media sosial", kos: 500, kesan: { melayu: 2, cina: 2, india: 2 }, vir: 6, xp: "pidato" },
    { t: "Biar mahkamah tentukan", kos: 0, kesan: { melayu: 1, cina: 1, india: 1 }, integ: 2 } ] },
  { k: "Skandal", t: "Pemimpin parti sendiri didakwa rasuah", p: [
    { t: "Pertahan pemimpin", kos: 0, kesan: { melayu: -3, cina: -4, india: -3 }, pengaruh: 6 },
    { t: "Jauhkan diri, minta siasatan telus", kos: 0, kesan: { melayu: 2, cina: 3, india: 2 }, pengaruh: -5, integ: 3 } ] },
  { k: "Skandal", t: "Klip audio bocor mendakwa anda minta komisen", p: [
    { t: "Buat laporan polis & nafikan", kos: 2000, kesan: { melayu: -1, cina: -2, india: -1 }, xp: "media" },
    { t: "Saman fitnah penyebar", kos: 15000, kesan: { melayu: 1, cina: 0, india: 1 } },
    { t: "Diam", kos: 0, kesan: { melayu: -4, cina: -5, india: -4 }, vir: -8 } ] },
  { k: "Skandal", t: "Tauke projek tawar 'sumbangan' RM50,000", p: [
    { t: "Terima", kos: 0, wang: 50000, kesan: { melayu: 0, cina: 0, india: 0 }, integ: -20, sprm: 25 },
    { t: "Tolak dengan baik", kos: 0, kesan: { melayu: 0, cina: 0, india: 0 }, integ: 3 },
    { t: "Tolak & dedahkan kepada media", kos: 0, kesan: { melayu: 3, cina: 4, india: 3 }, vir: 8, integ: 5, pengaruh: -3 } ] },
  { k: "Sosial", t: "Isu kaum tular di TikTok, suasana tegang", p: [
    { t: "Anjurkan majlis muhibah", kos: 5000, kesan: { melayu: 2, cina: 4, india: 4 }, xp: "bahasa" },
    { t: "Kenyataan menenangkan", kos: 0, kesan: { melayu: 1, cina: 2, india: 2 } },
    { t: "Ambil kesempatan main sentimen", kos: 0, kesan: { melayu: 3, cina: -8, india: -6 }, vir: 8, integ: -5 } ] },
  { k: "Sosial", t: "Isu pengambilan UPU, pelajar cemerlang tak dapat tempat", p: [
    { t: "Bantu rayuan pelajar", kos: 1000, kesan: { melayu: 1, cina: 3, india: 3 }, xp: "pentadbiran" },
    { t: "Diam", kos: 0, kesan: { melayu: 0, cina: -2, india: -2 } } ] },
  { k: "Sosial", t: "Pasukan bola sepak {negeri} menang perlawanan besar", p: [
    { t: "Tumpang gembira, belanja makan peminat", kos: 3000, kesan: { melayu: 2, cina: 1, india: 1 }, vir: 4 },
    { t: "Posting tahniah", kos: 0, kesan: { melayu: 1, cina: 0, india: 0 } } ] },
  { k: "Sosial", t: "Influencer kontroversi buat kenyataan biadab", p: [
    { t: "Tegur secara berhemah", kos: 0, kesan: { melayu: 1, cina: 1, india: 1 }, xp: "media" },
    { t: "Abaikan", kos: 0, kesan: { melayu: 0, cina: 0, india: 0 } } ] },
  { k: "Pembangunan", t: "Projek lebuh raya baru diumumkan melalui {kawasan}", p: [
    { t: "Pastikan pampasan adil untuk penduduk", kos: 2000, kesan: { melayu: 2, cina: 2, india: 2 }, xp: "rangkaian" },
    { t: "Ambil kredit di media sosial", kos: 0, kesan: { melayu: 1, cina: 1, india: 1 }, vir: 3 } ] },
  { k: "Pembangunan", t: "Kontraktor projek dewan orang ramai lari", p: [
    { t: "Desak siasatan & cari kontraktor baru", kos: 2000, kesan: { melayu: 2, cina: 2, india: 2 } },
    { t: "Diam", kos: 0, kesan: { melayu: -2, cina: -2, india: -2 } } ] },
  { k: "Pembangunan", t: "Taman perindustrian baru di {negeri} buka 2,000 peluang kerja", p: [
    { t: "Anjurkan karnival kerjaya", kos: 5000, kesan: { melayu: 3, cina: 2, india: 3 }, xp: "rangkaian" },
    { t: "Kongsi maklumat di media sosial", kos: 0, kesan: { melayu: 1, cina: 1, india: 1 } } ] },
];

// Bantuan musim ikut bulan (1-12). Bulan perayaan berubah setiap tahun;
// prototaip guna anggaran bulan.
const MUSIM = [
  { id: "cny", nama: "Tahun Baru Cina", bulan: 2, kaum: "cina", bukanIslam: true, barang: "Hamper CNY & angpau warga emas", seunit: 80 },
  { id: "thaipusam", nama: "Thaipusam", bulan: 2, kaum: "india", bukanIslam: true, barang: "Sumbangan air & makanan penganut", seunit: 30 },
  { id: "ramadan", nama: "Ramadan", bulan: 3, kaum: "melayu", barang: "Bubur lambuk & juadah berbuka", seunit: 20 },
  { id: "raya", nama: "Aidilfitri", bulan: 4, kaum: "melayu", barang: "Hamper Raya & duit raya", seunit: 80 },
  { id: "korban", nama: "Aidiladha", bulan: 6, kaum: "melayu", barang: "Agihan daging korban", seunit: 50 },
  { id: "merdeka", nama: "Hari Kebangsaan", bulan: 8, kaum: null, barang: "Program komuniti & sukan rakyat", seunit: 15 },
  { id: "deepavali", nama: "Deepavali", bulan: 10, kaum: "india", bukanIslam: true, barang: "Hamper Deepavali", seunit: 80 },
  { id: "banjir", nama: "Musim Banjir", bulan: 11, kaum: null, barang: "Bakul makanan & tilam mangsa banjir", seunit: 100 },
  { id: "kaamatan", nama: "Pesta Kaamatan", bulan: 5, kaum: "lain", barang: "Hamper Kaamatan & sumbangan komuniti", seunit: 70, negeri: ["sabah", "labuan"] },
  { id: "gawai", nama: "Hari Gawai", bulan: 6, kaum: "lain", barang: "Hamper Gawai & sumbangan rumah panjang", seunit: 70, negeri: ["sarawak"] },
  { id: "krismas", nama: "Krismas", bulan: 12, kaum: null, bukanIslam: true, barang: "Hamper Krismas", seunit: 70 },
  { id: "sekolah", nama: "Musim Persekolahan", bulan: 1, kaum: null, barang: "Beg & baju sekolah B40", seunit: 60 },
];

// Janji manifesto calon (tempatan). bercanggah = parti yang tidak bersetuju.
const JANJI_CALON = [
  { t: "Selesaikan banjir kilat di {dm1} & {dm2}", kos: 300000, kaum: null },
  { t: "Pusat tuisyen percuma untuk anak B40", kos: 120000, kaum: null },
  { t: "Baik pulih semua surau di {kerusi}", kos: 200000, kaum: "melayu" },
  { t: "Dana tahunan untuk SJK(C) & SJK(T)", kos: 150000, kaum: null },
  { t: "Bazar & tapak niaga baru untuk penjaja", kos: 180000, kaum: null },
  { t: "Lampu jalan LED di semua taman", kos: 100000, kaum: null },
  { t: "Klinik bergerak setiap bulan", kos: 90000, kaum: null },
  { t: "Pusat hiburan & konsert tahunan", kos: 80000, kaum: null, bercanggah: ["PAS"] },
  { t: "Kuota perumahan mampu milik untuk anak muda tempatan", kos: 250000, kaum: null },
  { t: "Geran perniagaan kecil RM2,000 seorang", kos: 200000, kaum: null },
];

const JANJI_PARTI = {
  PN: ["{negeri} Sejahtera: bantuan tunai warga emas", "Jaminan hak air {negeri}", "Elaun guru KAFA dinaikkan"],
  PH: ["{negeri} Madani: pengangkutan awam percuma", "Pelan tebatan banjir menyeluruh", "Geran sekolah semua aliran"],
  GPS: ["Sarawak First: hak & autonomi Sarawak", "Pendidikan tinggi percuma anak Sarawak", "Jalan & air luar bandar"],
  GRS: ["Sabah Maju Jaya", "Hak 40% hasil Sabah", "Bekalan elektrik & air stabil"],
  WARISAN: ["Sabah untuk rakyat Sabah", "Pekerjaan untuk belia Sabah", "Tanah untuk rakyat"],
  BN: ["Pembangunan luar bandar", "Rumah mampu milik", "Bantuan pesawah"],
  BEBAS: [],
};

const NAMA_NPC = ["Haji Rosli", "Ustaz Kamal", "Cik Salmah", "Encik Lim", "Puan Devi", "Encik Raju",
  "Cikgu Azman", "Tuan Haji Zaki", "Encik Wong", "Puan Faridah", "Encik Hafiz", "Ustazah Nurul",
  "Encik Tan", "Encik Ganesan", "Dr. Aisyah", "Encik Fauzi"];

// ---------- Agensi untuk rujukan aduan ----------
// Permohonan rakyat: rakyat memohon bantuan kepada wakil rakyat / pemimpin. Boleh diluluskan (bayar), dirujuk ke agensi atau ditolak.
const PERMOHONAN = [
  { t: "Mohon bantuan khemah dan meja untuk berniaga di pasar malam", kos: [800, 2000], ag: "Majlis Daerah / TEKUN" },
  { t: "Mohon modal kecil untuk memulakan gerai makanan", kos: [2000, 5000], ag: "TEKUN Nasional" },
  { t: "Mohon bantuan mesin jahit untuk usaha jahitan di rumah", kos: [900, 1800], ag: "Jabatan Kebajikan Masyarakat (JKM)" },
  { t: "Mohon bantuan peti sejuk beku untuk jualan aiskrim dan frozen food", kos: [1200, 2500], ag: "TEKUN Nasional" },
  { t: "Mohon bantuan motosikal untuk kerja penghantaran makanan", kos: [3000, 5500], ag: "Jabatan Kebajikan Masyarakat (JKM)" },
  { t: "Mohon bantuan kewangan untuk kos rawatan dialisis", kos: [1500, 4000], ag: "Jabatan Kebajikan Masyarakat (JKM)", kaum: null },
  { t: "Mohon bantuan kewangan selepas suami meninggal dunia", kos: [1000, 3000], ag: "Jabatan Kebajikan Masyarakat (JKM)" },
  { t: "Mohon bantuan sewa rumah tertunggak 3 bulan", kos: [1200, 3000], ag: "Jabatan Kebajikan Masyarakat (JKM)" },
  { t: "Mohon kerusi roda dan katil hospital untuk ibu yang terlantar", kos: [1500, 3500], ag: "Jabatan Kebajikan Masyarakat (JKM)" },
  { t: "Mohon bantuan membaiki bumbung rumah yang bocor", kos: [2500, 8000], ag: "Pejabat Daerah (Program Bantuan Rumah)" },
  { t: "Mohon bantuan yuran dan kelengkapan anak masuk universiti", kos: [1500, 4000], ag: "MARA / Yayasan Negeri" },
  { t: "Mohon bantuan peralatan sekolah untuk 4 orang anak", kos: [500, 1500], ag: "Pejabat Pendidikan Daerah (PPD)" },
  { t: "Mohon tajaan jersi dan pengangkutan pasukan bola sepak belia", kos: [2000, 6000], ag: "Pejabat Belia dan Sukan Daerah" },
  { t: "Mohon sumbangan untuk program gotong-royong dan jamuan kampung", kos: [1000, 3000], ag: "Pejabat Daerah" },
  { t: "Mohon bantuan pengebumian untuk keluarga miskin", kos: [800, 2000], ag: "Jabatan Kebajikan Masyarakat (JKM)" },
  { t: "Mohon bantuan baja dan benih untuk kebun kecil", kos: [800, 2500], ag: "Jabatan Pertanian" },
  { t: "Mohon bantuan enjin bot dan pukat untuk nelayan", kos: [3000, 8000], ag: "Lembaga Kemajuan Ikan Malaysia (LKIM)" },
  { t: "Mohon surat sokongan untuk permohonan rumah mampu milik", kos: [200, 500], ag: "Pejabat Daerah" },
  { t: "Mohon bantuan troli dan payung untuk menjaja", kos: [600, 1500], ag: "Majlis Daerah / TEKUN" },
  { t: "Mohon bantuan komputer riba untuk anak belajar dalam talian", kos: [1500, 2800], ag: "Pejabat Pendidikan Daerah (PPD)" },
];
const AGENSI = {
  "Infrastruktur": "JKR / Majlis Daerah", "Bencana": "JPS & NADMA", "Ekonomi": "Pejabat Pertanian / TEKUN / MARA",
  "Kebajikan": "Jabatan Kebajikan Masyarakat (JKM)", "Keselamatan": "Balai Polis (PDRM)", "Kesihatan": "Pejabat Kesihatan Daerah",
  "Pembangunan": "Pejabat Daerah", "Pendidikan": "Pejabat Pendidikan Daerah (PPD)", "Pentadbiran": "Pejabat Daerah",
  "Tanah": "Pejabat Tanah & Galian", "Alam Sekitar": "Jabatan Alam Sekitar", "Agama": "Jabatan Agama Islam Negeri",
  "Sosial": "JKM & AADK", "Politik": "Pejabat Daerah", "Skandal": "Pejabat Daerah",
};
// Agensi untuk isu (pilihan "Rujuk agensi untuk tindakan"); null = tiada agensi sesuai
const AGENSI_ISU = { "Ekonomi": "KPDN & agensi ekonomi negeri", "Skandal": "SPRM", "Politik": null, "Bencana": "NADMA & JPS", "Keselamatan": "PDRM", "Kesihatan": "Kementerian Kesihatan (KKM)", "Alam Sekitar": "Jabatan Alam Sekitar (JAS)" };
const ALASAN_AGENSI = [
  "tiada peruntukan untuk tahun ini", "bukan bidang kuasa jabatan, dirujuk ke jabatan lain", "masih menunggu kelulusan ibu pejabat",
  "tapak terlibat ialah tanah persendirian", "kontraktor belum dilantik", "permohonan tidak lengkap, dokumen tambahan diperlukan",
];
const NOTA_SELESAI = [
  "tindakan telah diambil dan pengadu dimaklumkan", "pegawai turun padang dan masalah diselesaikan",
  "permohonan pengadu telah diluluskan", "bantuan telah disalurkan kepada pengadu",
];
const NOTA_SEPARA = [
  "tindakan sementara diambil, penyelesaian penuh perlu peruntukan tambahan", "sebahagian bantuan disalurkan, baki perlu disokong pihak lain",
  "kes disemak, tindakan penuh dijadualkan kemudian",
];

// ---------- Usul untuk Mesyuarat Agung ----------
// susah: kesukaran usul diluluskan perwakilan. kesan dikenakan jika usul lulus.
const USUL = [
  { t: "Mendesak kerajaan menaikkan harga lantai padi dan subsidi baja", susah: 5, kesan: { kaum: { melayu: 2 }, pengaruh: 2 } },
  { t: "Menuntut pembinaan hospital atau klinik kesihatan baharu di {kawasan}", susah: 10, kesan: { kaum: { melayu: 1.2, cina: 1.2, india: 1.2 }, pengaruh: 2 } },
  { t: "Menggesa kerajaan mengawal harga barang keperluan", susah: 5, kesan: { kaum: { melayu: 1, cina: 1, india: 1 }, pengaruh: 1.5 } },
  { t: "Menolak sebarang kerjasama dengan parti di luar gabungan", susah: 20, kesan: { pengaruh: 4, kaum: { cina: -0.8 } } },
  { t: "Pindaan perlembagaan parti: had dua penggal bagi jawatan Ketua", susah: 40, kesan: { pengaruh: 6, integ: 3 } },
  { t: "Memperkasa sayap Pemuda dengan peruntukan khas tahunan", susah: 15, kesan: { pengaruh: 3, ahli: 0.04 } },
  { t: "Menubuhkan biro bantuan guaman percuma untuk ahli dan rakyat", susah: 12, kesan: { integ: 2, kaum: { melayu: 0.6, cina: 0.6, india: 0.6 } } },
  { t: "Kempen pendaftaran pengundi baharu dan Undi18", susah: 8, kesan: { jentera: 1, pengaruh: 1.5 } },
  { t: "Mendesak akta anti-lompat parti diperketatkan", susah: 10, kesan: { integ: 2, pengaruh: 1.5 } },
  { t: "Mendesak audit tabung parti dibentangkan secara terbuka", susah: 32, kesan: { integ: 4, pengaruh: 2 } },
  { t: "Memperjuangkan hak tanah adat (NCR) dan tanah rizab", susah: 12, kesan: { kaum: { lain: 3, melayu: 0.8 } } },
  { t: "Menuntut lebih banyak peruntukan untuk sekolah vernakular dan tahfiz", susah: 18, kesan: { kaum: { cina: 1.5, melayu: 1 } } },
  { t: "Mempertahankan kedudukan Islam, Bahasa Melayu dan Raja-Raja Melayu", susah: 8, kesan: { kaum: { melayu: 2.2, cina: -0.6 } } },
  { t: "Menyatakan sokongan penuh kepada kepimpinan parti", susah: 0, kesan: { pengaruh: 2.5 } },
  { t: "Menggesa pembangunan semula pekan lama dan pasar awam di {kawasan}", susah: 10, kesan: { kaum: { melayu: 0.8, cina: 1.5, india: 0.8 } } },
];

// ---------- Agenda mesyuarat bulanan parti ----------
// kos dibayar dari duit sendiri; tabung = tambah/tolak tabung unit; kaum = kesan sokongan.
const AGENDA_PARTI = [
  { t: "Laporan kewangan: baki tabung semakin berkurangan", p: [
    { t: "Cadang kutipan derma khas dalam kalangan AJK", kesan: { tabung: 3000, pengaruh: 1 } },
    { t: "Potong belanja program bulan depan", kesan: { tabung: 2000, jentera: -1 } },
    { t: "Sumbang duit sendiri ke tabung", kos: 2000, kesan: { tabung: 2000, pengaruh: 3 } } ] },
  { t: "Petugas jentera di beberapa cawangan tidak aktif", p: [
    { t: "Adakan kursus jentera dan PACA", kos: 1500, kesan: { jentera: 1, pengaruh: 1 } },
    { t: "Gantikan ketua cawangan yang tidak aktif", kesan: { jentera: 1, pengaruh: -1, ahli: -15 } },
    { t: "Biarkan dahulu, tunggu dekat pilihan raya", kesan: { jentera: -1 } } ] },
  { t: "Pertikaian dua cawangan tentang sempadan kawasan operasi", p: [
    { t: "Jadi orang tengah, adakan sesi damai", kesan: { pengaruh: 2.5 } },
    { t: "Sokong cawangan yang lebih besar", kesan: { pengaruh: 1, ahli: -20 } },
    { t: "Rujuk kepada peringkat Negeri", kesan: { pengaruh: -1 } } ] },
  { t: "Isu disiplin: ahli mengkritik pimpinan secara terbuka di media sosial", p: [
    { t: "Ambil tindakan disiplin (gantung keahlian)", kesan: { integ: 1, ahli: -10, pengaruh: 1 } },
    { t: "Panggil dan nasihat secara tertutup", kesan: { pengaruh: 2 } },
    { t: "Abaikan sahaja", kesan: { pengaruh: -1.5 } } ] },
  { t: "Persiapan program rumah terbuka dan ziarah rakyat", p: [
    { t: "Anjurkan besar-besaran", kos: 3000, kesan: { kaum: { melayu: 1.2, cina: 1.2, india: 1.2 }, pengaruh: 1 } },
    { t: "Anjurkan sederhana guna tabung", kesan: { tabung: -1500, kaum: { melayu: 0.6, cina: 0.6, india: 0.6 } } },
    { t: "Tangguhkan program", kesan: { pengaruh: -1 } } ] },
  { t: "Strategi media sosial parti di kawasan lemah", p: [
    { t: "Lantik pasukan media sukarelawan muda", kesan: { viral: 4, ahli: 10 } },
    { t: "Upah agensi media", kos: 2500, kesan: { viral: 8 } },
    { t: "Fokus ceramah bersemuka sahaja", kesan: { pengaruh: 0.5 } } ] },
  { t: "Cadangan pendaftaran pengundi baharu di kawasan", p: [
    { t: "Buka kaunter bergerak setiap hujung minggu", kos: 1000, kesan: { jentera: 1, kaum: { melayu: 0.4, cina: 0.4, india: 0.4 } } },
    { t: "Serahkan kepada sayap Pemuda", kesan: { pengaruh: 1 } },
    { t: "Tidak perlu buat masa ini", kesan: {} } ] },
  { t: "Ahli merungut calon 'payung terjun' dari luar kawasan", p: [
    { t: "Sokong calon tempatan secara terbuka", kesan: { pengaruh: 2, ahli: 15 } },
    { t: "Ikut keputusan pimpinan atasan", kesan: { pengaruh: 1 } },
    { t: "Diam dan elak isu", kesan: { pengaruh: -1, ahli: -10 } } ] },
  { t: "Cadangan kerjasama dengan NGO dan persatuan tempatan", p: [
    { t: "Meterai kerjasama dan program bersama", kesan: { kaum: { melayu: 0.5, cina: 0.7, india: 0.7 }, pengaruh: 1 } },
    { t: "Hanya kerjasama dengan NGO sealiran", kesan: { kaum: { melayu: 0.6 } } },
    { t: "Tolak, risau disalah guna", kesan: {} } ] },
  { t: "Laporan kenaikan harga barang: perlukah kenyataan media?", p: [
    { t: "Keluarkan kenyataan keras mendesak kerajaan", kesan: { viral: 3, kaum: { melayu: 0.6, cina: 0.6, india: 0.6 } } },
    { t: "Agih kupon barang dapur kepada asnaf (guna tabung)", kesan: { tabung: -2000, kaum: { melayu: 1, cina: 0.5, india: 1 } } },
    { t: "Tunggu arahan pimpinan Pusat", kesan: {} } ] },
  { t: "Bilik gerakan parti perlu dibaik pulih", p: [
    { t: "Baik pulih guna tabung (RM4,000)", kesan: { tabung: -4000, jentera: 1 } },
    { t: "Gotong-royong ahli", kesan: { pengaruh: 1.5, ahli: 5 } },
    { t: "Sewa premis lain lebih murah", kesan: { tabung: 500 } } ] },
  { t: "Ahli baharu kurang dalam kalangan anak muda", p: [
    { t: "Anjur liga futsal dan e-sukan", kos: 2000, kesan: { ahli: 40, pengaruh: 1 } },
    { t: "Program usrah dan kuliah remaja", kesan: { ahli: 15 } },
    { t: "Biarkan sayap Pemuda uruskan", kesan: {} } ] },
];

// ---------- Kemahiran tambahan (senarai kemahiran politik A–K) ----------
// Kelebihan pasif dijana ikut jenis (lihat JENIS_KELEBIHAN dalam peribadi.js)
const TEKS_JENIS = {
  pengaruh: "pengaruh naik perlahan", dm: "sokongan semua DM naik sedikit", lemah: "sokongan DM paling lemah naik",
  hub: "hubungan gabungan naik", jentera: "jentera bertambah sekali-sekala", xpLemah: "XP tambahan kepada kemahiran paling lemah",
  viral: "tular naik", viralPulih: "tular negatif dipulihkan", integ: "integriti naik perlahan", sprm: "risiko SPRM susut",
  peruntukan: "peruntukan wakil rakyat bertambah", ahli: "ahli baru setiap minggu", wang: "pendapatan/penjimatan peribadi",
  dana: "tabung parti bertambah", bukanMelayu: "sokongan pengundi bukan Melayu naik",
};
const KEMAHIRAN_A_K = [
  ["keputusan", "kepimpinan", "Membuat Keputusan", "Kursus membuat keputusan strategik", "pengaruh"],
  ["pemikiranStrategik", "kepimpinan", "Pemikiran Strategik", "Bengkel pemikiran strategik", "lemah"],
  ["konflik", "kepimpinan", "Pengurusan Konflik", "Kursus pengurusan konflik organisasi", "hub"],
  ["urusManusia", "kepimpinan", "Pengurusan Manusia", "Kursus pengurusan manusia", "jentera"],
  ["delegasi", "kepimpinan", "Delegasi Tugas", "Bengkel delegasi & pemerkasaan pasukan", "xpLemah"],
  ["interpersonal", "komunikasi", "Komunikasi Interpersonal", "Kursus komunikasi interpersonal", "dm"],
  ["dengar", "komunikasi", "Kemahiran Mendengar (Active Listening)", "Bengkel mendengar aktif", "dm"],
  ["retorik", "komunikasi", "Retorik & Seni Berhujah", "Kelas retorik & seni berhujah", "viral"],
  ["teoriPolitik", "ilmuPolitik", "Teori Politik", "Kursus teori politik", "pengaruh"],
  ["demokrasi", "ilmuPolitik", "Sistem Demokrasi", "Kursus sistem demokrasi & pilihan raya", "integ"],
  ["sistemMalaysia", "ilmuPolitik", "Sistem Pemerintahan Malaysia", "Kursus sistem pemerintahan Malaysia", "pengaruh"],
  ["perlembagaan", "ilmuPolitik", "Perlembagaan Persekutuan", "Kursus Perlembagaan Persekutuan", "sprm"],
  ["parlimen", "ilmuPolitik", "Sistem Parlimen & DUN", "Kursus amalan Parlimen & Dewan Undangan Negeri", "peruntukan"],
  ["persekutuan", "ilmuPolitik", "Hubungan Persekutuan & Negeri", "Kursus hubungan Persekutuan-Negeri", "peruntukan"],
  ["geopolitik", "ilmuPolitik", "Geopolitik", "Kursus geopolitik serantau", "pengaruh"],
  ["diplomasi", "ilmuPolitik", "Diplomasi", "Program diplomasi", "hub"],
  ["analisisDasar", "dasar", "Analisis Dasar Awam", "Kursus analisis dasar awam", "pengaruh"],
  ["belanjawan", "dasar", "Pengurusan Belanjawan", "Kursus pengurusan belanjawan", "peruntukan"],
  ["projek", "dasar", "Pengurusan Projek", "Kursus pengurusan projek (PMP)", "dm"],
  ["sumberManusia", "dasar", "Pengurusan Sumber Manusia", "Kursus pengurusan sumber manusia", "jentera"],
  ["urusOrganisasi", "dasar", "Pengurusan Organisasi", "Kursus pengurusan organisasi", "ahli"],
  ["prestasi", "dasar", "Pemantauan Prestasi (KPI)", "Kursus pemantauan prestasi & KPI", "integ"],
  ["mikro", "ekonomi", "Ekonomi Mikro", "Kursus ekonomi mikro", "wang"],
  ["literasi", "ekonomi", "Literasi Kewangan", "Kursus literasi kewangan", "wang"],
  ["bajetNegara", "ekonomi", "Analisis Belanjawan Negara", "Kursus analisis belanjawan negara", "pengaruh"],
  ["kosManfaat", "ekonomi", "Analisis Kos & Manfaat", "Kursus analisis kos-manfaat", "peruntukan"],
  ["analisisPolitik", "strategi", "Analisis Politik", "Kursus analisis politik", "lemah"],
  ["penyelidikanPolitik", "strategi", "Penyelidikan Politik", "Kursus penyelidikan politik", "lemah"],
  ["pemegangTaruh", "strategi", "Pengurusan Pemegang Taruh", "Kursus pengurusan pemegang taruh", "hub"],
  ["kempen", "strategi", "Pengurusan Kempen", "Bengkel pengurusan kempen", "dm"],
  ["urusKrisis", "strategi", "Pengurusan Krisis", "Kursus pengurusan krisis", "sprm"],
  ["risiko", "strategi", "Penilaian Risiko", "Kursus penilaian risiko", "sprm"],
  ["perancanganStrategik", "strategi", "Perancangan Strategik", "Bengkel perancangan strategik", "jentera"],
  ["swot", "strategi", "Analisis SWOT", "Bengkel analisis SWOT", "lemah"],
  ["kandungan", "media", "Penciptaan Kandungan", "Kursus penciptaan kandungan digital", "viral"],
  ["video", "media", "Penghasilan Video", "Kursus penghasilan & suntingan video", "viral"],
  ["ai", "media", "Kecerdasan Buatan (AI)", "Kursus aplikasi AI dalam politik", "xpLemah"],
  ["reputasi", "media", "Pengurusan Reputasi Digital", "Kursus pengurusan reputasi digital", "viralPulih"],
  ["semakFakta", "media", "Semakan Fakta (Fact Checking)", "Kursus semakan fakta", "viralPulih"],
  ["kenyataan", "media", "Penulisan Kenyataan Media", "Bengkel penulisan kenyataan media", "viral"],
  ["sosiologi", "masyarakat", "Sosiologi", "Kursus sosiologi", "dm"],
  ["psikologi", "masyarakat", "Psikologi Sosial", "Kursus psikologi sosial", "dm"],
  ["demografi", "masyarakat", "Demografi", "Kursus analisis demografi", "bukanMelayu"],
  ["kajianMasyarakat", "masyarakat", "Kajian Masyarakat", "Kursus kajian masyarakat", "lemah"],
  ["aduanRakyat", "masyarakat", "Pengurusan Aduan Rakyat", "Kursus pengurusan aduan rakyat", "dm"],
  ["komuniti", "masyarakat", "Penglibatan Komuniti", "Kursus penglibatan komuniti", "ahli"],
  ["selesaiMasalah", "masyarakat", "Penyelesaian Masalah", "Bengkel penyelesaian masalah", "dm"],
  ["mediasi", "masyarakat", "Mediasi & Pendamaian", "Kursus mediasi & pendamaian", "hub"],
  ["keperluan", "masyarakat", "Analisis Keperluan Rakyat", "Kursus analisis keperluan rakyat", "lemah"],
  ["kritis", "penyelidikan", "Pemikiran Kritis", "Kursus pemikiran kritis", "xpLemah"],
  ["analitikal", "penyelidikan", "Pemikiran Analitikal", "Kursus pemikiran analitikal", "xpLemah"],
  ["penyelidikan", "penyelidikan", "Kemahiran Penyelidikan", "Kursus kaedah penyelidikan", "pengaruh"],
  ["kumpulData", "penyelidikan", "Pengumpulan Data", "Kursus pengumpulan data lapangan", "lemah"],
  ["statistik", "penyelidikan", "Analisis Statistik", "Kursus analisis statistik", "lemah"],
  ["laporan", "penyelidikan", "Penulisan Laporan", "Bengkel penulisan laporan", "pengaruh"],
  ["masalahKompleks", "penyelidikan", "Penyelesaian Masalah Kompleks", "Bengkel penyelesaian masalah kompleks", "xpLemah"],
  ["nilaiMaklumat", "penyelidikan", "Penilaian Maklumat & Sumber", "Kursus penilaian maklumat", "viralPulih"],
  ["sistematik", "penyelidikan", "Pemikiran Sistematik (Systems Thinking)", "Kursus pemikiran sistem", "xpLemah"],
  ["hujahFakta", "penyelidikan", "Pembinaan Hujah Berasaskan Fakta", "Bengkel hujah berasaskan fakta", "viral"],
  ["urusEmosi", "peribadi", "Pengurusan Emosi", "Kursus pengurusan emosi", "integ"],
  ["tekanan", "peribadi", "Pengurusan Tekanan", "Kursus pengurusan tekanan", "xpLemah"],
  ["disiplin", "peribadi", "Disiplin Diri", "Program disiplin diri", "xpLemah"],
  ["ketahanan", "peribadi", "Ketahanan Mental (Resilience)", "Program ketahanan mental", "viralPulih"],
  ["suai", "peribadi", "Kebolehsuaian (Adaptability)", "Bengkel kebolehsuaian", "xpLemah"],
  ["amanah", "peribadi", "Integriti & Amanah", "Kursus integriti & amanah", "integ"],
  ["yakin", "peribadi", "Keyakinan Diri", "Program keyakinan diri", "pengaruh"],
  ["urusMesyuarat", "program", "Pengurusan Mesyuarat", "Kursus pengurusan mesyuarat", "pengaruh"],
  ["minit", "program", "Penyediaan Minit Mesyuarat", "Kursus penyediaan minit", "integ"],
  ["acara", "program", "Pengurusan Acara (Event)", "Kursus pengurusan acara", "ahli"],
  ["dokumentasi", "program", "Pengurusan Dokumentasi", "Kursus pengurusan dokumentasi", "sprm"],
  ["kertasKerja", "program", "Penyediaan Kertas Kerja", "Bengkel penyediaan kertas kerja", "dana"],
  ["laporanProgram", "program", "Penyediaan Laporan Program", "Bengkel laporan program", "pengaruh"],
  ["logistik", "program", "Pengurusan Logistik", "Kursus pengurusan logistik", "jentera"],
  ["penilaianProgram", "program", "Penilaian Keberkesanan Program", "Kursus penilaian program", "dm"],
];
KEMAHIRAN_A_K.forEach(([id, kat, nama, kursus, jenis]) => KEMAHIRAN.push({ id, kat, nama, kursus, jenis, kesan: `Kelebihan pasif (tahap 5 & 10): ${TEKS_JENIS[jenis]}; naik melalui kursus, latihan & pengajian` }));
