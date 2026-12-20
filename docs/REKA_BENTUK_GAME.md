# Reka Bentuk Game "Kerusi: Jalan ke Putrajaya" (Versi 5)

> Dokumen ini ialah senarai features yang dipersetujui. Ia dikemas kini mengikut maklum balas pemilik projek.
> Ringkasan semua peraturan yang telah disahkan ada di **Bahagian 12**.

---

## 1. Data Sebenar: DM, DUN, Parlimen, Negeri & Parti

**Peraturan:** nama Daerah Mengundi (DM), DUN, Parlimen, Negeri dan Parti **mesti sama dengan yang sebenar**.

- **Hierarki geografi:** Negeri → Parlimen → DUN → DM. Contoh: Kedah → P.015 Sungai Petani → N.28 Bakar Arang → DM-DM di bawahnya.
- **Sumber data:** ikut warta persempadanan SPR yang terkini, termasuk kod (P.xxx / N.xx / DM xxx/xx/xx) dan nama rasmi.
  - Senarai penuh DM untuk setiap DUN perlu diambil daripada sumber rasmi SPR sebelum dimasukkan. Jangan teka nama DM.
- **Data setiap DM:** bilangan pemilih, peratus kaum, kategori umur, bandar/separa bandar/luar bandar, sektor pekerjaan utama dan keputusan PRU/PRN lepas (jika ada) sebagai sokongan asas.
- **Fail data berasingan** (contoh `data/kedah.json`) supaya negeri lain mudah ditambah kemudian.
- **Parti sebenar** guna nama dan struktur jawatan parti masing-masing, contohnya:
  - PAS: Cawangan → Kawasan → Negeri → Pusat, dengan sayap Pemuda, Muslimat, Ulama dan lain-lain.
  - UMNO: Cawangan → Bahagian → Negeri → Pusat, dengan Pemuda, Wanita dan Puteri.
  - PKR: Ranting → Cabang → Negeri → Pusat, dengan AMK dan Wanita.
  - DAP, Bersatu, Amanah, MCA, MIC, Gerakan dan lain-lain ikut struktur masing-masing.
- **Watak ahli politik (NPC)** ialah watak rekaan. Nama tokoh sebenar tidak digunakan.

### 1.1 Tubuh Parti Baru
- Pemain boleh **menubuhkan parti baru** dengan syarat:
  - Yuran pendaftaran dan kos permohonan kepada **Pendaftar Pertubuhan (RoS)**.
  - Bilangan minimum ahli pengasas. Permohonan mengambil masa beberapa minggu dan boleh **diluluskan atau ditolak**.
- Pemain menetapkan **nama, singkatan, logo, warna, ideologi** (contoh Islamik, nasionalis Melayu, multikaum, reformis, sosialis, tempatan/negeri) dan **nama jawatan**. Pemain boleh guna templat struktur PAS, UMNO atau PKR, atau buat struktur sendiri.
- Parti baru bermula dengan ahli dan jentera yang sedikit, jadi pemain kena buka cawangan satu demi satu.
- Pemain boleh **memohon masuk gabungan** (PN, PH, BN, GPS, GRS) atau menubuhkan **gabungan baru**.
- Ahli parti lain boleh dipujuk melompat ke parti pemain. Undang-undang **anti-lompat parti** dilaksanakan: wakil rakyat yang keluar parti akan kehilangan kerusi dan pilihan raya kecil (PRK) diadakan.

---

## 2. Masa & Wang

**Peraturan:** tiada had masa atau tenaga. **Selagi ada duit, pemain boleh buat apa sahaja.**

- Tiada mata aksi (AP) dan tiada had jam sehari.
- **Duit** menjadi satu-satunya kekangan. Setiap aktiviti ada kos (ceramah, program, bantuan, iklan, latihan dan lain-lain).
- Kalendar bergerak apabila pemain tekan **"Minggu Seterusnya"**. Ia mencetuskan isu rawak, aduan baru, gaji/elaun dan tarikh pilihan raya.
- **Sumber pendapatan:**
  - Gaji dan elaun ADUN, Ahli Parlimen, Exco, MB atau Menteri.
  - Elaun jawatan parti (lihat Bahagian 6).
  - Derma penyokong, kutipan majlis makan malam dan kutipan ceramah.
  - Peruntukan kawasan. Wang ini hanya boleh digunakan untuk projek rakyat, bukan untuk poket sendiri.
  - Bisnes atau pekerjaan sampingan.
  - Sumbangan "tauke" yang berisiko dan boleh disiasat SPRM.
- **Muflis:** jika duit habis, pemain tidak boleh buat aktiviti berbayar. Pemain yang diisytiharkan bankrap **hilang kelayakan bertanding**.

---

## 3. Kerjaya & Jawatan Kerajaan

| Jawatan | Boleh dipegang serentak dengan |
|---|---|
| ADUN | Ahli Parlimen, Exco **atau** MB (negeri), jawatan parti |
| Ahli Parlimen | ADUN, Menteri/Timbalan Menteri **atau** jawatan negeri |
| Exco Negeri | ADUN, Ahli Parlimen. **Tidak boleh** Menteri/Timbalan Menteri |
| Menteri Besar | ADUN, Ahli Parlimen. **Tidak boleh** Menteri/Timbalan Menteri |
| Menteri / Timbalan Menteri | Ahli Parlimen, ADUN. **Tidak boleh** Exco/MB |

**Peraturan utama:**
1. **ADUN dan Ahli Parlimen boleh dipegang serentak**, jadi pemain boleh bertanding dua kerusi.
2. **Jawatan negeri (Exco/MB) tidak boleh digabung dengan jawatan persekutuan (Menteri/Timbalan Menteri).** Pemain kena **pilih sama ada jaga negeri atau persekutuan**.
   - Jika ditawarkan jawatan Menteri semasa menjadi Exco atau MB, pemain kena **letak jawatan negeri dahulu**, atau tolak tawaran itu.
3. **Laluan kerjaya:** Ahli biasa → Penyelaras DUN → Calon → ADUN/Ahli Parlimen → Exco/Timbalan Menteri → MB/Menteri → (Timbalan) Perdana Menteri.
4. **Pelantikan** MB, Exco dan Menteri bergantung pada kemenangan gabungan, kedudukan dalam parti, kemahiran dan hubungan dengan pemimpin.

### 3.1 Pembentukan Kabinet Persekutuan (oleh PM)
- **PM menentukan bilangan kementerian dan kerusi Menteri** yang dikehendaki. Tiada bilangan tetap.
- **PM boleh pecahkan atau gabungkan kementerian.**
  - Contoh gabung: Kementerian Pendidikan + Kementerian Pengajian Tinggi menjadi **Kementerian Pendidikan** sahaja.
  - Contoh pecah: Kementerian Pendidikan dipecah kepada **Kementerian Pendidikan** dan **Kementerian Pengajian Tinggi**.
  - PM juga boleh menamakan semula kementerian atau mewujudkan kementerian baru.
- **PM boleh memegang lebih dari satu jawatan Menteri**, contohnya PM + Menteri Kewangan + Menteri Pelaburan.
- PM melantik Menteri dan Timbalan Menteri, sambil menjaga **keseimbangan parti gabungan, negeri dan kaum**. Rakan gabungan yang kurang kerusi kabinet boleh merajuk atau mengugut keluar gabungan.
- **Kesan saiz kabinet:**
  - Kabinet besar: lebih mudah memuaskan rakan gabungan, tetapi **kos gaji lebih tinggi** dan dikritik sebagai "kabinet gemuk".
  - Kabinet kecil: dipuji jimat, tetapi setiap Menteri memegang beban yang lebih besar dan rakan gabungan mungkin tidak puas hati.
- Rombakan kabinet boleh dibuat bila-bila masa oleh PM.

### 3.2 Pembentukan Majlis Mesyuarat Kerajaan Negeri (oleh MB)
- **Had Exco: maksimum 10 orang, tidak termasuk MB** (✅ disahkan).
- Portfolio negeri mengikut bidang yang sama seperti kementerian Persekutuan (contohnya pendidikan, agama, pertanian, perumahan, kesihatan, belia & sukan, pelancongan, infrastruktur dan lain-lain). Bilangannya **boleh mencecah sekitar 30 portfolio**.
- Oleh kerana Exco hanya 10, **setiap Exco wajib memegang lebih dari satu portfolio**.
- **MB juga wajib memegang lebih dari satu portfolio**, biasanya portfolio utama seperti kewangan, tanah dan pelaburan.
- MB menentukan senarai portfolio (boleh pecah, gabung atau namakan semula) dan **mengagihkan semua portfolio** antara dirinya dan Exco.
  - **Semua portfolio mesti ada pemegang.** Sistem tidak membenarkan portfolio dibiarkan kosong.
- **Kesan agihan:**
  - Exco yang pegang terlalu banyak portfolio bekerja lebih perlahan. Aduan dalam portfolio itu lambat selesai.
  - Portfolio penting yang diberi kepada Exco yang lemah dalam kemahiran berkaitan menurunkan prestasi kerajaan negeri.

---

## 4. Kemahiran (Boleh Dilatih)

| Kemahiran | Kesan |
|---|---|
| Pidato / Ceramah | Kesan ceramah dan debat |
| Rangkaian / Lobi | Peluang dilantik, rundingan kerusi, sokongan perwakilan parti |
| Pentadbiran | Kelajuan dan kos selesai aduan, prestasi jabatan semasa memegang jawatan |
| Media & Digital | Kesan posting, peluang viral positif, kawalan krisis |
| Agama / Kemasyarakatan | Sokongan surau, masjid, NGO dan komuniti |
| Ekonomi / Dasar | Kualiti dasar, keupayaan menangani isu ekonomi |
| Bahasa | Sokongan kumpulan kaum lain (BM, Inggeris, Mandarin, Tamil, loghat utara) |
| Strategi Pilihan Raya | Kecekapan jentera dan ramalan undi |

**✅ Disahkan: 22 kemahiran dalam 5 kategori.** Setiap kategori ialah sub-tab di bawah tab Kemahiran, ditambah sub-tab Ringkasan:

| Kategori | Kemahiran | Kesan dalam game |
|---|---|---|
| 🎤 Komunikasi | Pidato / Ceramah | Ceramah, kutipan derma ceramah, lobi majoriti parti sendiri |
| | Media & Digital | Kempen media sosial, peluang tular positif |
| | Bahasa | Kesan positif kepada pengundi Cina dan India |
| | **Debat & Perbahasan** (baru) | Perbahasan Dewan Negara, kempen pemilihan parti |
| | **Pengurusan Krisis** (baru) | Kurangkan kesan buruk isu dan aduan tular |
| 🤝 Politik & Lobi | Rangkaian / Lobi | Ziarah, rujukan agensi, kutipan dana, lobi |
| | **Rundingan & Diplomasi** (baru) | Peluang lobi sokongan majoriti dan jawatan GLC |
| | **Kepimpinan Organisasi** (baru) | Pengaruh daripada program parti, ahli baru |
| | Strategi Pilihan Raya | Undi tambahan semasa menjadi calon |
| | **Analisis Data & Tinjauan** (baru) | Undi tambahan sebagai calon, kempen media lebih berkesan |
| 📑 Pentadbiran & Dasar | Pentadbiran | Kos aduan, pengurusan GLC |
| | Ekonomi / Dasar | Pendapatan sampingan, belanjawan, GLC |
| | **Undang-undang & Perlembagaan** (baru) | Risiko siasatan SPRM dan kos guaman lebih rendah |
| | **Etika & Integriti** (baru) | Risiko SPRM susut lebih cepat, integriti naik perlahan |
| | **Hubungan Antarabangsa** (baru) | Keputusan GLC berisiko kurang gagal |
| 🏘️ Kemasyarakatan | Agama / Kemasyarakatan | Kesan positif kepada pengundi Melayu |
| | **Khidmat & Kebajikan** (baru) | Ziarah dan bantuan musim lebih berkesan |
| | **Mobilisasi Belia** (baru) | Jentera lebih murah, lebih ramai ahli baru |
| | **Budaya & Masyarakat Pribumi** (baru) | Kesan positif kepada Orang Asal dan Bumiputera Sabah & Sarawak |
| 💼 Peribadi & Kewangan | **Keusahawanan** (baru) | Pendapatan perniagaan sampingan mingguan |
| | **Kutipan Dana** (baru) | Hasil makan malam amal, jualan barangan, derma korporat |
| | **Kecergasan & Stamina** (baru) | Ceramah / ziarah berulang di DM sama kurang merosot |

**Cara melatih:**
- **Bayar kursus**: kelas pidato, kursus media, program kepimpinan, pengajian pondok/kuliah, kelas bahasa.
- **Latihan melalui amalan**: setiap ceramah, debat atau aduan yang selesai memberi XP kepada kemahiran berkaitan.
- **Mentor**: berguru dengan pemimpin veteran. Ini berkesan, tetapi pemain berhutang budi kepada mentor itu.
- **Pengajian lanjut** (contohnya Sarjana atau PhD) mahal tetapi memberi bonus kekal.
- Setiap kemahiran ada tahap 1 hingga 10, dan tahap yang lebih tinggi memerlukan latihan yang lebih mahal.

---

## 5. Aduan Rakyat & Isu Semasa Rawak

### 5.1 Jenis Aduan Rakyat
**Infrastruktur**
- Jalan berlubang, jalan kampung tidak bertar, jambatan usang
- Lampu jalan rosak, papan tanda hilang
- Longkang tersumbat, parit tidak diselenggara, banjir kilat
- Bekalan air terputus atau air keruh, tekanan air rendah
- Gangguan bekalan elektrik
- Liputan internet atau telefon lemah
- Hentian bas usang, tiada pengangkutan awam

**Kebajikan**
- Bantuan JKM (warga emas, OKU, ibu tunggal)
- Bantuan bencana selepas banjir atau ribut
- Rumah usang atau rumah roboh, permohonan rumah mampu milik/PPR
- Bantuan persekolahan, yuran asrama, baju sekolah
- Bantuan bil hospital, dialisis, ubat
- Pesakit terlantar yang memerlukan kerusi roda atau katil hospital
- Bantuan zakat yang lambat diproses
- Bantuan pengebumian atau khairat kematian

**Ekonomi & Pekerjaan**
- Anak muda menganggur, graduan tiada kerja
- Peniaga kecil perlukan lesen, tapak berniaga atau modal
- Penjaja dihalau PBT
- Pesawah: harga padi rendah, baja/subsidi lambat, tali air rosak
- Penoreh getah: harga getah jatuh
- Nelayan: harga minyak, kawasan tangkapan
- Penternak: penyakit ternakan, padang ragut

**Tanah & Perumahan**
- Geran tanah tidak siap, tanah pusaka bertindih
- Pertikaian sempadan tanah
- Projek perumahan terbengkalai
- Pengusiran setinggan

**Sosial & Keselamatan**
- Lumba haram dan mat rempit
- Dadah di kawasan kampung
- Kecurian, pecah rumah, rompakan
- Anjing liar atau monyet mengganggu
- Pembakaran terbuka, jerebu
- Bunyi bising dari kilang atau hiburan
- Masalah pendatang asing tanpa izin

**Pendidikan & Agama**
- Sekolah sesak, kekurangan guru
- Tadika atau KAFA kekurangan peruntukan
- Surau atau masjid perlukan baik pulih
- Tanah perkuburan penuh

**Kesihatan & Alam Sekitar**
- Klinik kesihatan sesak, tiada doktor
- Wabak denggi, kawasan pembiakan aedes
- Sampah tidak dikutip, tapak pelupusan haram
- Pencemaran sungai, bau kilang
- Hakisan tebing sungai

**Pentadbiran**
- Permohonan IC atau sijil lahir tersangkut
- Kad OKU tidak diproses
- Saman PBT yang dirasakan tidak adil
- Cukai pintu atau cukai tanah naik

> Setiap aduan ada **tahap keutamaan**, **kos**, **tempoh selesai**, **DM terlibat** dan **risiko tular** jika diabaikan.

### 5.1.1 Rujuk Aduan kepada Agensi
- Setiap jenis aduan dirujuk kepada agensi berkaitan, contohnya Infrastruktur → JKR / Majlis Daerah, Kebajikan → JKM, Tanah → Pejabat Tanah & Galian, Keselamatan → PDRM.
- Maklum balas diterima selepas 2 minggu dalam tetingkap **📬 Maklum Balas Agensi**, dengan tiga kemungkinan:
  - ✅ **Selesai:** aduan ditutup dan sokongan DM naik.
  - 🟡 **Selesai sebahagian:** baki kos dikurangkan separuh dan tempoh sebelum tular dilanjutkan 2 minggu.
  - ❌ **Tidak dapat diselesaikan**, dengan alasan (contohnya tiada peruntukan atau bukan bidang kuasa). Pemain boleh selesaikan sendiri atau **desak agensi** sekali (RM500) untuk peluang lebih tinggi.
- Peluang berjaya bergantung pada kemahiran Rangkaian dan sama ada pemain ADUN kerajaan.
- **Dana tambahan (✅ disahkan):** jika agensi hanya selesai sebahagian, atau gagal kerana kekurangan peruntukan, agensi menyatakan jumlah dana tambahan yang diperlukan. Pemain boleh memilih untuk memberi dana itu (duit sendiri, dana parti atau peruntukan); agensi kemudian menyelesaikan aduan sepenuhnya dalam 1 minggu. Pemain juga masih boleh selesaikan sendiri atau desak agensi.
- **Urusan agama (✅ disahkan):** Jabatan Agama Islam Negeri **hanya mengurus hal ehwal Islam** (contohnya KAFA, surau, tanah perkuburan Islam). Aduan berkaitan agama lain (kuil, tokong, gereja, tanah perkuburan bukan Islam) dirujuk kepada Unit Hal Ehwal Bukan Islam di Pejabat Setiausaha Kerajaan Negeri. **Peruntukan hal ehwal agama Islam** (Exco Hal Ehwal Agama Islam, Menteri di JPM Hal Ehwal Agama, kategori agama dalam Belanjawan Negeri) hanya untuk urusan Islam: tidak boleh digunakan untuk membina atau membaiki rumah ibadat bukan Islam atau untuk sambutan Tahun Baru Cina, Thaipusam, Deepavali dan Krismas. Pemain perlu guna duit sendiri, dana parti atau peruntukan lain untuk urusan itu.
- **Rekod Rujukan Agensi** dipaparkan dalam tab Aduan dan tab DM.

### 5.2 Isu Semasa Rawak

**Rujuk agensi untuk tindakan (✅ disahkan):** selain belanja duit sendiri, kenyataan media atau diam, setiap isu (kecuali isu politik) ada pilihan merujuk kepada agensi berkaitan, contohnya Ekonomi → KPDN, Skandal → SPRM, Bencana → NADMA & JPS, Keselamatan → PDRM. Tiada kos; maklum balas dalam 1–3 minggu. Jika agensi bertindak, sokongan naik hampir sama seperti pilihan terbaik isu itu; jika tidak, rakyat sedikit kecewa. Peluang naik dengan kemahiran Rangkaian, status parti kerajaan dan Pegawai Pusat Khidmat.

**Ekonomi**
- Harga barang naik (ayam, telur, minyak masak, beras)
- Subsidi bersasar: minyak RON95 atau diesel
- Kenaikan SST atau cukai baru
- Ringgit jatuh, kadar OPR naik
- Kilang besar tutup, pekerja diberhentikan
- Pelabur asing masuk dan membuka peluang kerja
- Harga padi, getah atau sawit naik/turun
- Kekurangan beras tempatan

**Bencana**
- Banjir monsun (sangat kerap di Kedah)
- Kemarau, empangan surut, catuan air
- Ribut, pokok tumbang, tanah runtuh
- Jerebu rentas sempadan
- Wabak penyakit (denggi, HFMD, wabak baru)

**Politik**
- Pembubaran Parlimen atau DUN mengejut
- Usul undi tidak percaya
- Wakil rakyat lompat parti, lalu PRK
- Pakatan pecah atau gabungan baru terbentuk
- Pemimpin besar meninggal dunia atau bersara
- Krisis dalaman parti: tuntutan letak jawatan, puak berbalah
- Isu hubungan Persekutuan–Negeri: peruntukan, royalti dan hak negeri
- Isu air antara Kedah dan negeri jiran

**Skandal & Undang-undang**
- Pemimpin lawan disiasat SPRM
- Pemimpin parti sendiri tersangkut kes, dan pemain kena pilih untuk pertahan atau jauhkan diri
- Audio atau video bocor tular
- Laporan Ketua Audit Negara mendedahkan ketirisan

**Sosial & Agama**
- Isu kaum atau agama tular di media sosial
- Isu pendidikan: PPSMI, sekolah vernakular, UPU
- Isu Sukan SEA atau bola sepak negeri (Kedah FC)
- Isu artis atau influencer kontroversi
- Isu kewarganegaraan atau pendatang

**Pembangunan**
- Projek mega diumumkan, contohnya lapangan terbang atau lebuh raya
- Projek tergendala, kontraktor lari
- Pembinaan rumah mampu milik
- Projek perindustrian (contohnya Kulim Hi-Tech) membawa pekerjaan

**Musim & Kalendar**
- Ramadan & Aidilfitri, Aidiladha (korban), Tahun Baru Cina, Deepavali, Thaipusam, Krismas
- Maulidur Rasul, Hari Kebangsaan, Hari Malaysia
- Musim cuti sekolah, SPM dan UPU
- Belanjawan Negara dan Belanjawan Negeri dibentangkan
- Musim menanam dan menuai padi

> Setiap isu memberi **pilihan respons** (contohnya kenyataan media, turun padang, salurkan bantuan, diam, atau salahkan pihak lawan). Setiap pilihan ada kesan berbeza ikut kumpulan pengundi.

---

## 6. Pemilihan Parti & Jawatan Dalam Parti

### 6.1 Kitaran Pemilihan
- **Pemilihan parti diadakan setiap 2 tahun** di peringkat Kawasan, Negeri (sayap sahaja) dan Pusat.
- **Peringkat Pusat:** semua jawatan dari **Presiden ke bawah dipertandingkan**, termasuk Timbalan Presiden, Naib Presiden, AJK Pusat dan semua jawatan sayap Pusat (✅ disahkan).
- **Peringkat Negeri: sayap dipertandingkan, badan induk dilantik** (✅ disahkan):
  - Ketua, Timbalan, Naib dan AJK setiap sayap Negeri (contohnya Dewan Pemuda Negeri) dipilih melalui pemilihan. Ketua sayap Negeri ialah ex-officio dalam Badan Perhubungan Negeri.
  - Presiden melantik Ketua Negeri (Pesuruhjaya bagi PAS, Pengerusi Perhubungan bagi UMNO, Pengerusi Majlis Pimpinan bagi PKR).
  - Ketua Negeri melantik Timbalan, Setiausaha, Bendahari, Pengarah Pilihan Raya dan lain-lain.
- Perwakilan peringkat bawah mengundi untuk peringkat atas, contohnya perwakilan kawasan mengundi di muktamar.
- Kempen dalam parti: lobi perwakilan, jamuan, sokongan puak, dan sokongan ulama atau pemimpin veteran.
- Penyandang jawatan Pusat yang tidak menghantar borang dianggap mempertahankan jawatannya. Presiden pengasas parti baru mendapat kelebihan.
- Semua jawatan lantikan tamat setiap kali pemilihan. Pimpinan baru melantik semula.

### 6.2 Struktur Jawatan (Contoh: PAS)
| Peringkat | Dipertandingkan | Dilantik |
|---|---|---|
| Pusat | Presiden, Timbalan Presiden, Naib Presiden, AJK Pusat; Ketua, Timbalan, Naib dan AJK setiap Dewan Pusat | Oleh Presiden: Setiausaha Agung, Bendahari Agung, Pengarah Pilihan Raya Pusat, Ketua Penerangan Pusat, AJK Lantikan Pusat |
| Negeri | Ketua, Timbalan, Naib dan AJK setiap Dewan Negeri (Pemuda, Muslimat, Ulama) | Badan induk sahaja. Oleh Presiden: Pesuruhjaya PAS Negeri. Oleh Pesuruhjaya: Timbalan Pesuruhjaya, Setiausaha, Bendahari, Pengarah Pilihan Raya, Ketua Penerangan, AJK Lantikan |
| Kawasan | Yang Dipertua, Timbalan, Naib, AJK; Ketua, Timbalan, Naib dan AJK setiap Dewan Kawasan | Oleh Yang Dipertua: Setiausaha, Bendahari, Pengarah Pilihan Raya, Ketua Penerangan, AJK Lantikan |

- Setiap jawatan lantikan ada nama jawatan sendiri. **Selepas jawatan bernama penuh, yang lain hanya AJK Lantikan** (✅ disahkan).
- Jawatan lantikan tidak dikira dalam had satu jawatan bertanding. Pemain boleh memegang satu lantikan bagi setiap peringkat.
- Apabila pemain menjadi Ketua (Presiden, Ketua Negeri atau Yang Dipertua Kawasan), pemain sendiri melantik barisan pimpinan di peringkatnya.
- Ketua Negeri dan Ketua sayap Pusat boleh guna tabung unit masing-masing secara terus (ikut 6.3.1).

> Parti lain guna nama jawatan masing-masing, contohnya UMNO "Ketua Bahagian" dan PKR "Ketua Cabang". Parti yang ditubuhkan pemain guna templat yang dipilih.

### 6.3 Gaji / Elaun Jawatan Parti
- **Gaji asas minimum RM20,000 seminggu** (dibayar penuh setiap minggu) untuk semua pemain, walaupun tiada jawatan.
- **Setiap jawatan ada elaun mingguan tambahan** ikut kedudukan, di atas gaji asas.
  - Elaun tambahan minimum **RM2,500**: Kawasan: AJK RM2,500, Naib RM2,750, Timbalan RM3,125, Ketua RM3,750 untuk sayap; badan induk **×2.0** (✅ disahkan): AJK RM5,000, Naib RM5,500, Timbalan RM6,250, Ketua RM7,500; AJK lantikan RM2,500.
  - Kawasan (lantikan): AJK Lantikan RM2,500, Ketua Penerangan RM2,750, Bendahari RM3,000, Pengarah Pilihan Raya RM3,000, Setiausaha RM3,250.
  - Sayap Negeri (bertanding): AJK RM2,750, Naib RM3,125, Timbalan RM3,500, Ketua RM4,375.
  - Negeri (lantikan): AJK Lantikan RM3,125, Ketua Penerangan RM3,750, Bendahari RM4,375, Pengarah Pilihan Raya RM4,375, Setiausaha RM5,000, Timbalan Ketua Negeri RM5,625, **Ketua Negeri (Pesuruhjaya) RM8,750**.
  - Pusat (bertanding): AJK Pusat RM4,375, Naib Presiden RM7,500, **Timbalan Presiden RM12,500**, **Presiden RM25,000**. Sayap Pusat: AJK RM3,500, Naib RM4,000, Timbalan RM4,750, Ketua RM6,250.
  - Pusat (lantikan): AJK Lantikan RM3,750, Ketua Penerangan RM5,625, Bendahari Agung RM7,500, Pengarah Pilihan Raya RM7,500, Setiausaha Agung RM10,000.
  - Syarat pengaruh minimum untuk bertanding di Pusat: AJK Pusat 30, Naib Presiden 45, Timbalan Presiden 60, Presiden 75. Jawatan yang lebih tinggi menerima elaun yang lebih besar.
  - Contoh: AJK Kawasan < Naib < Timbalan < Ketua/YDP Kawasan < jawatan peringkat Negeri < jawatan peringkat Pusat.
- Jika pemain memegang jawatan di beberapa peringkat, contohnya Kawasan dan Negeri, **elaun setiap jawatan diterima**.
- Elaun dibayar daripada tabung parti. Jika tabung parti kosong, elaun boleh lewat atau dipotong.

### 6.3.1 Penggunaan Dana Parti
- **Pemegang jawatan Ketua boleh guna dana parti terus tanpa memohon.** Jawatan paling rendah yang layak ialah **Ketua di peringkat Kawasan**:
  - Yang Dipertua Kawasan (badan induk)
  - Ketua Dewan Pemuda Kawasan
  - Ketua Dewan Muslimat Kawasan
  - Ketua Dewan Ulama Kawasan
  - Semua jawatan Ketua di peringkat lebih tinggi (Negeri dan Pusat) juga layak.
  - Untuk parti lain, jawatan Ketua peringkat Bahagian atau Cabang adalah setara.
- **Ahli atau pemegang jawatan lain** (contohnya AJK, Naib, Timbalan, atau Ketua Cawangan) **perlu memohon dahulu**. Permohonan diluluskan atau ditolak oleh Ketua berkenaan, bergantung pada baki tabung dan hubungan pemain dengan Ketua.
- Ketua hanya boleh guna **tabung unit yang dipimpinnya** (✅ disahkan). Contohnya, Ketua Pemuda Kawasan guna tabung Pemuda Kawasan, bukan tabung badan induk Kawasan.
- Untuk guna tabung unit lain (contohnya tabung induk atau tabung Negeri), Ketua juga **perlu memohon** kepada Ketua unit tersebut.
- Penggunaan dana direkod. Penyalahgunaan dana boleh mencetuskan **audit dalaman, tindakan disiplin atau digugurkan dalam pemilihan parti**.

### 6.3.2 Mengumpul Dana Parti
Semua kutipan masuk ke tabung unit pemain (unit yang dipimpin, atau badan induk Kawasan). Setiap kutipan menaikkan pengaruh pemain dalam parti.

| Cara | Kos | Had | Hasil |
|---|---|---|---|
| Yuran ahli | – | Automatik setiap minggu | ~RM0.25 seorang ahli; 60% badan induk, 40% dibahagi kepada sayap. Bilangan ahli naik atau turun ikut sokongan |
| Kempen ahli baru | RM1,000 | – | Tambah ahli (lebih ramai jika sokongan tinggi) |
| Majlis makan malam amal | RM6,000 | Sekali setiap 8 minggu | Jualan meja (RM1,000 semeja) ikut sokongan dan kemahiran Rangkaian |
| Jual barangan parti | RM3,000 | Sekali setiap 4 minggu | Jualan baju, bendera dan cenderamata |
| Lobi derma korporat | RM2,000 | Sekali setiap 8 minggu; perlu Rangkaian tahap 3 | Derma syarikat yang diisytihar dan sah; ×1.5 jika parti dalam kerajaan |
| Kutipan derma ceramah | – | Boleh dihidupkan atau dimatikan | Derma kecil setiap kali berceramah |
| Sumbangan peribadi | Ikut jumlah | – | Duit sendiri masuk tabung, menaikkan pengaruh |
| Potongan elaun wakil rakyat | 0/5/10/20% elaun | Bulanan, untuk ADUN | Masuk tabung, menaikkan pengaruh |

- Modal untuk makan malam dan barangan boleh diambil daripada duit sendiri atau tabung parti (ikut 6.3.1).
- "Sumbangan" tauke yang meragukan (dalam isu semasa) tetap berisiko siasatan SPRM; derma korporat di sini adalah sah.

### 6.4 Peraturan Had Jawatan (PENTING)
1. **Satu jawatan bertanding sahaja bagi setiap peringkat.** Ini termasuk semua sayap (Induk, Pemuda, Muslimat dan lain-lain) pada peringkat yang sama.
   - Contoh: jika bertanding **Ketua Pemuda Kawasan**, pemain **tidak boleh** bertanding AJK, Naib atau Timbalan Ketua Pemuda Kawasan.
   - Contoh: jika memegang **Timbalan Ketua Pemuda Kawasan**, pemain **tidak boleh bertanding Yang Dipertua Kawasan** atau mana-mana jawatan bertanding lain di peringkat Kawasan.
2. **Jawatan lantikan dikecualikan.** Pemain yang memegang jawatan bertanding masih **boleh dilantik AJK Kawasan** di peringkat yang sama.
   - Contoh: Timbalan Ketua Pemuda Kawasan boleh dilantik sebagai AJK PAS Kawasan.
3. **Ahli ex-officio:** Ketua sayap (Ketua Pemuda, Ketua Muslimat dan Ketua Dewan Ulama) **secara automatik menganggotai mesyuarat harian/AJK badan induk** di peringkat yang sama. Mereka tidak perlu dilantik sebagai AJK.
4. **Peringkat berbeza dibenarkan.** Pemain boleh memegang satu jawatan di Kawasan, satu di Negeri dan satu di Pusat serentak, contohnya Ketua Pemuda Kawasan + AJK Pemuda Negeri.
5. Sistem akan **menyekat borang pencalonan** yang melanggar peraturan ini dan memaparkan sebabnya.

### 6.4.1 Mesyuarat Bulanan
- Setiap bulan ada mesyuarat parti dengan satu agenda isu parti, contohnya tabung berkurangan, jentera tidak aktif, pertikaian cawangan, isu disiplin, media sosial, pendaftaran pengundi, calon "payung terjun".
- Pemain memilih satu keputusan. Setiap pilihan ada kesan pada pengaruh, jentera, ahli, tabung, sokongan atau integriti.
- Jika pemain Ketua, pemain menjadi pengerusi mesyuarat dan kesannya 1.5 kali ganda.
- Tidak hadir: pengaruh −1.

### 6.4.2 Mesyuarat Agung dan Usul
- Mesyuarat Agung diadakan **setiap tahun**. Pada tahun pemilihan, ia diadakan serentak dengan pemilihan parti.
- Pemain boleh **mengemukakan 1 atau 2 usul** dalam tempoh 4 minggu sebelum mesyuarat, contohnya mendesak harga lantai padi dinaikkan, had dua penggal untuk Ketua, atau audit tabung terbuka.
- Peluang usul lulus bergantung pada pengaruh, kemahiran Pidato, lobi perwakilan (RM1,500 setiap kali) dan kesukaran usul. Ketua mendapat kelebihan.
- Usul yang lulus memberi kesan (sokongan kaum, pengaruh, integriti, jentera atau ahli). Jika pengaruh 50 ke atas, usul dibawa ke Muktamar peringkat Pusat.
- Usul yang ditolak mengurangkan pengaruh.

### 6.4.3 Gabungan Parti
- Pengerusi gabungan di peringkat **Kawasan, Negeri dan Pusat**: secara asal jatuh kepada calon **parti terkuat** (✅ disahkan).
- Kekuatan ialah anggaran daripada kerusi Parlimen parti dan padanan kaum pengundi di kawasan atau negeri itu. Di kawasan sendiri, bilangan ahli parti pemain turut dikira.
- Pengerusi **tidak semestinya** dari parti terkuat (✅ disahkan): calon parti biasa boleh menjadi Pengerusi dengan syarat mendapat **sokongan majoriti** (lebih 50% kekuatan) parti komponen. Lihat 6.4.9.
- Calon setiap parti untuk jawatan Pengerusi gabungan **tidak semestinya Ketua** (✅ disahkan):
  - Peringkat Kawasan: dicalonkan oleh pimpinan parti Negeri.
  - Peringkat Negeri dan Pusat: dicalonkan oleh pimpinan Pusat.
  - Peluang dicalonkan bergantung pada pengaruh, kemahiran Rangkaian, jawatan Ketua, jawatan lain di peringkat itu atau lebih tinggi, dan status wakil rakyat.
  - Jika tidak dicalonkan, pemain boleh **melobi untuk dicalonkan** (RM2,000) sekali setiap penggal.
- Elaun Pengerusi gabungan: Kawasan RM2,000, Negeri RM4,000, Pusat RM8,000. Pengerusi gabungan Kawasan juga lebih mudah dipilih sebagai calon.

### 6.4.4 Ahli Majlis (Pihak Berkuasa Tempatan)
- Ahli Majlis Daerah / Perbandaran dilantik oleh Kerajaan Negeri **setiap 2 tahun** daripada calon parti kerajaan. Bagi Wilayah Persekutuan, oleh Kerajaan Persekutuan.
- Syarat: parti pemain dalam kerajaan negeri, dan pemain bukan ADUN, Ahli Parlimen atau Exco.
- Peluang dilantik bergantung pada pengaruh, jawatan parti, kemahiran Rangkaian dan jentera. Penyandang lebih berpeluang dilantik semula.
- Jika tidak dilantik, pemain boleh melobi untuk mengisi kekosongan (RM1,500) sekali setiap penggal.
- Faedah:
  - Elaun RM2,000 seminggu.
  - Aduan berkaitan PBT (Infrastruktur, Alam Sekitar, Pembangunan, Pentadbiran) yang dirujuk mendapat maklum balas dalam 1 minggu dengan peluang berjaya lebih tinggi.
  - Boleh membawa aduan PBT ke **Mesyuarat Penuh Majlis** tanpa had setiap minggu untuk diselesaikan tanpa kos (aduan yang ditangguhkan boleh dibawa semula minggu berikutnya).
  - **Peruntukan Ahli Majlis RM50,000 setahun** (✅ disahkan), boleh digunakan untuk semua perbelanjaan. Baki dibawa ke tahun depan, hangus apabila penggal tamat.
- Lantikan tamat jika parti pemain hilang kuasa kerajaan negeri atau pemain menjadi wakil rakyat.

### 6.4.5 Senator (Dewan Negara)
- Dua laluan:
  - **Dipilih DUN** (2 kerusi bagi setiap negeri): parti pemain perlu dalam kerajaan negeri.
  - **Dilantik Yang di-Pertuan Agong atas nasihat Perdana Menteri**: parti pemain perlu dalam Kerajaan Persekutuan.
- Penggal 3 tahun, **maksimum 2 penggal**, umur minimum 30 tahun.
- Tidak boleh serentak menjadi ADUN atau Ahli Parlimen. Jika menang pilihan raya, jawatan Senator dilepaskan.
- Kekosongan disemak setiap 6 bulan. Peluang dipilih bergantung pada pengaruh, kemahiran Rangkaian dan Ekonomi, jawatan parti di peringkat Negeri atau Pusat, Pengerusi gabungan, dan sama ada pemain pernah bertanding tetapi kalah.
- Pemain boleh melobi kerusi Senator (RM5,000) sekali bagi setiap kekosongan.
- Faedah: elaun anggaran RM11,000 seminggu, pengaruh +5 apabila dilantik, dan berbahas di Dewan Negara sebulan sekali (pengaruh, liputan media dan sokongan).

### 6.4.6 Menteri dan Timbalan Menteri
- Dilantik Perdana Menteri daripada **Ahli Parlimen atau Senator** parti Kerajaan Persekutuan.
- **Exco atau MB tidak boleh menjadi Menteri.** Jika menerima tawaran, jawatan negeri dilepaskan (pilih negeri atau persekutuan).
- Bila tawaran berlaku:
  - Selepas menang PRU sebagai Ahli Parlimen kerajaan (pembentukan kabinet).
  - Selepas dilantik Senator Persekutuan (laluan "pintu belakang" ke kabinet).
  - Rombakan kabinet setiap tahun: Timbalan Menteri boleh dinaikkan pangkat, dan Menteri yang bermasalah integriti boleh digugurkan.
  - Lobi PM (RM8,000) sekali sebelum setiap rombakan.
- PM menentukan kementerian dan boleh menggabungkan dua kementerian di bawah seorang Menteri.
- Faedah: elaun tambahan, dana kementerian tahunan (Menteri RM1 juta setiap kementerian, Timbalan Menteri RM600,000) yang boleh digunakan untuk semua perbelanjaan, dan lawatan kerja serta pengumuman projek sebulan sekali.
- **Perdana Menteri:** mana-mana Ahli Parlimen yang mendapat **sokongan majoriti Dewan Rakyat** (112/222), tidak semestinya Presiden parti (contohnya parti mengangkat teknokrat). Peruntukan khas RM5 juta setahun. Lihat 6.4.9.
- **Timbalan Perdana Menteri:** **dilantik terus oleh Perdana Menteri** (✅ disahkan), tanpa perlu sokongan majoriti. Tidak semestinya Presiden; pemimpin kanan (Presiden, Timbalan Presiden, Pengerusi gabungan Pusat), berpengaruh dan Menteri sedia ada lebih berpeluang. Boleh dilantik semasa pembentukan kabinet atau rombakan. Peruntukan khas RM2 juta setahun.
- Jawatan tamat jika parti hilang Kerajaan Persekutuan, atau pemain bukan lagi Ahli Parlimen atau Senator.

### 6.4.6.1 Menteri Kewangan dan Belanjawan Persekutuan (✅ disahkan)
- Menteri Kewangan dilantik PM seperti Menteri lain, tetapi memerlukan kemahiran Ekonomi (tahap 4 ke atas lebih berpeluang). PM boleh **memegang sendiri** portfolio Kewangan. TPM juga boleh memegangnya.
- **Menteri Kewangan II** dan **Timbalan Menteri Kewangan** membantu: setiap tahun boleh mencadangkan satu keutamaan (+10% kepada kategori itu).
- Belanjawan disediakan dan dibentang pada **September–Oktober** setiap tahun:
  - Perbelanjaan tetap: emolumen RM95b, pencen RM35b, bayaran hutang (~4.5% daripada hutang).
  - 11 kategori pilihan (50%–160% daripada asas): Pendidikan 70, Kesihatan 42, Keselamatan 25, Infrastruktur 30, Subsidi 25, Bantuan tunai 15, Luar bandar 8, Pelaburan/PKS 8, Perumahan 3, Belia 2, Alam sekitar 3 (RM bilion).
  - Cukai (slider, ✅ disahkan): SST 1–15% (asal 8%), cukai syarikat 1–35% (asal 24%), cukai individu tertinggi 1–40% (asal 30%). Hasil asas ~17% KDNK. Kenaikan melebihi kadar asal semakin kurang menambah hasil (pengelakan cukai); penurunan cukai menggembirakan rakyat tetapi menambah defisit.
  - Paparan langsung: jumlah belanjawan, hasil, defisit (% KDNK), jangkaan pertumbuhan dan inflasi, reaksi rakyat dan kesan ikut kaum.
- **Dividen GLC Persekutuan** (✅ disahkan): GLC wajib membayar **30% hingga 70%** daripada keuntungan (asal 40%). Keuntungan GLC ~4% KDNK (~RM80b), naik turun ikut pertumbuhan. Dividen tinggi menambah hasil tetapi GLC kurang melabur semula, jadi pertumbuhan ekonomi perlahan.
- Diundi di Dewan Rakyat: belanjawan yang tidak popular atau defisit melebihi 6% boleh **ditolak** oleh penyokong kerajaan sendiri; Menteri perlu meminda dan membentang semula.
- Kesan selepas lulus: KDNK, pertumbuhan, inflasi, hutang dan **penarafan kredit** (turun jika defisit > 6% atau hutang > 70% KDNK). Sokongan berubah ikut kaum, pengaruh naik.
- Jika Menteri Kewangan tidak membentang sebelum November, belanjawan sementara diluluskan dan pengaruh jatuh. Jika pemain bukan Menteri Kewangan, Menteri Kewangan NPC membentang pada November.
- Senarai 32 kementerian ikut struktur kabinet terkini, termasuk Kewangan II, Peralihan Tenaga dan Transformasi Air, dan Menteri di JPM (Undang-Undang dan Reformasi Institusi; Hal Ehwal Agama; Wilayah Persekutuan; Sabah, Sarawak dan Tugas-tugas Khas).

### 6.4.6.2 Belanjawan Negeri oleh MB (✅ disahkan)
- MB / Ketua Menteri / Premier menyediakan dan membentang Belanjawan Negeri pada **September–Oktober** setiap tahun; diundi di DUN.
- Saiz belanjawan anggaran (RM juta): Perlis 400, Melaka 800, N. Sembilan 900, P. Pinang 1,000, Kelantan 1,300, Kedah 1,400, Perak 1,400, Pahang 1,500, Terengganu 1,800, Johor 1,900, Selangor 2,500, Sabah 6,000, Sarawak 12,000. Belanjawan berkembang ikut pertumbuhan ekonomi negeri.
- Perbelanjaan tetap: emolumen & pentadbiran 40%. Pilihan (50%–160% daripada asas): infrastruktur 14%, kebajikan 8%, pendidikan & agama 9%, perumahan 5%, pertanian & luar bandar 6%, pelancongan 3%, usahawan & belia 4%, air & alam sekitar 6%, **peruntukan ADUN & dana Exco 5%**.
- Hasil: cukai tanah & premium (slider 50–200%), eksploitasi sumber asli seperti balak, pasir dan lombong (slider 0–200%), geran Persekutuan, dan pelaburan negeri.
  - Geran Persekutuan dikurangkan 30% jika kerajaan negeri bukan sekutu Kerajaan Persekutuan.
  - Eksploitasi sumber asli melebihi 130% menambah hasil tetapi rakyat marah (banjir, pencemaran), integriti jatuh dan risiko SPRM naik.
- **Dividen GLC negeri** (✅ disahkan): GLC negeri wajib membayar **30% hingga 70%** daripada keuntungan (asal 40%). Keuntungan GLC negeri ~15% daripada saiz belanjawan. Dividen tinggi menambah hasil tetapi memperlahankan pertumbuhan negeri.
- Defisit diambil daripada **rizab negeri** (permulaan 50% daripada saiz belanjawan); rizab negatif bermakna negeri berhutang dan rakyat tidak puas hati.
- Peruntukan "ADUN & dana Exco" menentukan **peruntukan ADUN kerajaan dan dana Exco/MB tahun berikutnya** (×0.5 hingga ×1.6).
- Kesan: sokongan ikut kaum, pengaruh, pertumbuhan dan kepuasan rakyat negeri. Belanjawan tidak popular boleh ditolak DUN; jika MB tidak membentang sebelum November, belanjawan sementara diluluskan dan pengaruh jatuh. Jika pemain bukan MB, MB NPC membentang pada November.
- Exco masih boleh menghantar cadangan portfolio pada Oktober.

### 6.4.6.3 GLC: Pengerusi, Pengarah Urusan, CEO dan ALP (✅ disahkan)
- GLC Persekutuan (15, contohnya Petronas, Khazanah, PNB, TNB, TM, FELDA, Tabung Haji) dan GLC negeri (5 setiap negeri, nama generik: Perbadanan Kemajuan Negeri, Kumpulan Pelaburan, Syarikat Air, Perbadanan Pembangunan Pertanian, Yayasan).
- Pengerusi, Pengarah Urusan dan CEO dilantik **PM** (GLC Persekutuan) atau **MB** (GLC negeri) daripada mana-mana ahli parti kerajaan, tidak kira jawatan parti, termasuk Ahli Parlimen dan ADUN. Seorang hanya boleh memegang satu jawatan Pengerusi / Pengarah Urusan / CEO; Pengerusi tidak boleh mempengerusikan lebih daripada satu GLC.
- **ALP (Ahli Lembaga Pengarah):** maksimum 20 orang setiap GLC; seorang boleh menjadi ALP di seberapa banyak GLC.
- **PM, MB, Menteri, Timbalan Menteri dan Exco hanya boleh menjadi ALP.** Jika pemegang jawatan Pengerusi / Pengarah Urusan / CEO dilantik ke jawatan eksekutif kerajaan, jawatan itu ditukar menjadi ALP.
- Elaun (dibayar penuh setiap minggu): Pengerusi / Pengarah Urusan / CEO RM125,000; ALP RM45,000 setiap lembaga.
- Peruntukan khas (setahun, **tidak hangus**, dibawa ke tahun depan): Pengerusi / Pengarah Urusan / CEO RM900,000; ALP RM200,000 setiap lembaga.
- Tempoh lantikan **3 tahun**; disambung ikut prestasi GLC, pengaruh dan integriti. Lantikan tamat jika parti hilang kuasa kerajaan.
- Lobi untuk dilantik: ALP RM3,000, jawatan atasan RM10,000, sekali setiap 13 minggu bagi setiap GLC.
- **Pengurusan** (Pengerusi / Pengarah Urusan / CEO, setiap 4 minggu), 24 keputusan: kecekapan kos, pelaburan & pengembangan, tadbir urus, naikkan tarif (rakyat marah), CSR di kawasan, kontrak kepada kroni (pengaruh naik, integriti jatuh, risiko SPRM), transformasi digital, pasaran eksport (berisiko), usahasama asing (berisiko), R&D (hasil tahun depan), ESG & tenaga hijau, latihan pekerja, bonus pekerja, rasionalisasi pekerja / VSS (rakyat marah), jual aset (tambah peruntukan GLC), pinjaman bank (berisiko), tender terbuka (integriti naik, kroni kecewa), penjenamaan semula, turunkan harga untuk rakyat, bawa projek ke kawasan sendiri, ambil alih syarikat lain (berisiko), naikkan gaji minimum pekerja, dividen khas kepada kerajaan (pengaruh naik) dan audit forensik. Keputusan berisiko boleh gagal dan menurunkan prestasi; peluang gagal berkurang dengan kemahiran Ekonomi. Prestasi GLC menentukan keuntungan, dan keuntungan menentukan dividen GLC kepada kerajaan dalam Belanjawan Persekutuan / Negeri.
- **PM / MB:** boleh melantik pemimpin parti sebagai ALP (pengaruh naik), melantik diri sebagai ALP, dan menubuhkan GLC baharu (Persekutuan RM2 juta daripada peruntukan khas PM; negeri RM1 juta daripada kewangan Kerajaan Negeri, bukan dana portfolio MB). Maksimum 3 penubuhan seminggu; MB auto dilantik Pengarah Bebas Bukan Eksekutif (RM60,000/mgg) bagi GLC negeri tubuhannya. MB juga boleh memegang jawatan PBBE (bukan CEO / Pengerusi / Pengarah Urusan); PBBE menggantikan ALP di GLC yang sama.

### 6.4.7 Jadual Gaji dan Elaun (anggaran game; kadar BULANAN, dibayar sebulan sekali)

**Kemas kini 20 Dis 2026:** semua kadar dalam jadual ini kini kadar bulanan dan dibayar penuh sebulan sekali pada awal bulan. Catatan di bawah tentang bayaran mingguan ialah sejarah reka bentuk. Lihat 6.4.10.52.

**✅ Disahkan: semua gaji dan elaun jawatan dibayar PENUH setiap minggu**, tidak dibahagi. Contohnya gaji asas RM20,000 masuk setiap minggu, ADUN RM19,000 setiap minggu. **Pengecualian:** gaji pegawai peribadi dan potongan elaun ke tabung parti dikira **sebulan sekali** (awal bulan).

**✅ Disahkan (Dis 2026):** gaji asas dinaikkan ke **RM20,000 seminggu**, dan semua gaji & elaun jawatan (kerajaan, parti, gabungan, GLC) dinaikkan **2.5 kali ganda**. Peruntukan/dana tahunan dan gaji pegawai peribadi tidak berubah. Kemudian semua gaji & elaun jawatan **dikurangkan separuh** (jadi 1.25× asal); gaji asas kekal RM20,000.

| Jawatan | Elaun |
|---|---|
| Gaji asas semua pemain | RM20,000 |
| ADUN | RM19,000 |
| Ahli Parlimen | RM30,000 |
| Senator | RM22,500 |
| Exco | +RM11,500 (atas ADUN) |
| MB / Ketua Menteri / Premier | +RM22,500 (atas ADUN) |
| Timbalan Menteri | +RM19,000 (atas Ahli Parlimen/Senator) |
| Menteri | +RM26,500 (atas Ahli Parlimen/Senator) |
| Timbalan Perdana Menteri | +RM34,000 (atas Ahli Parlimen) |
| Perdana Menteri | +RM41,500 (atas Ahli Parlimen) |
| Ahli Majlis | RM5,000 |
| Pengerusi gabungan Kawasan / Negeri / Pusat | RM8,000 / RM12,000 / RM20,000 |

**✅ Disahkan (Dis 2026, Fasa 1):** semua elaun & peruntukan digenapkan ke atas (cth ALP RM43,750 → RM45,000); gaji kerajaan dinaikkan untuk mengimbangi pembundaran, kemudian **×1.5** bagi MB, PM, TPM, Menteri, Timbalan Menteri, Exco, ADUN, Ahli Parlimen dan Senator, dan digenapkan ke RM500 terdekat ke atas. Angka dalam jadual di atas ialah angka akhir.

Elaun jawatan parti disenaraikan dalam 6.3. Jadual penuh juga dipaparkan dalam tab Kerajaan.

### 6.4.8 Peruntukan dan Dana Tahunan (✅ disahkan)
| Jawatan | Setahun |
|---|---|
| ADUN kerajaan | RM650,000 |
| Ahli Parlimen kerajaan | RM900,000 |
| Exco | RM1,250,000 |
| MB / Ketua Menteri / Premier | RM2,750,000 |
| Timbalan Menteri | RM1,250,000 |
| Menteri (setiap kementerian) | RM1,750,000 |
| Timbalan Perdana Menteri (peruntukan khas) | RM3,500,000 |
| Perdana Menteri (peruntukan khas) | RM9,000,000 |
| Ahli Majlis | RM100,000 |
| ADUN pembangkang (peruntukan khas) | RM200,000 |
| Ahli Parlimen pembangkang (peruntukan khas) | RM550,000 |

**✅ Disahkan (Dis 2026):** semua peruntukan dan dana tahunan (termasuk peruntukan khas GLC) dinaikkan **3.5 kali ganda**. Kemudian **dikurangkan separuh** (jadi 1.75× asal).

- Semua dana boleh digunakan untuk apa-apa perbelanjaan.
- **Peruntukan khas pembangkang** (✅ disahkan): Ahli Parlimen pembangkang RM525,000 dan ADUN pembangkang RM175,000 setahun. Berbeza dengan wakil kerajaan, baki **hangus jika tidak habis** dalam tahun itu (tidak dibawa ke hadapan).
- Baki yang tidak habis **dibawa ke tahun depan**, tetapi **hangus semasa pilihan raya** (PRU untuk Parlimen dan kabinet, PRN untuk DUN dan Exco). Selepas pilihan raya, peruntukan baru diberi.
- Peruntukan boleh ditambah melalui **perbahasan belanjawan** (Oktober–November setiap tahun): +10% setiap kali berjaya, maksimum +50%, set semula selepas pilihan raya. MB dan PM yang menyediakan belanjawan sendiri pasti berjaya.

### 6.4.9 Sokongan Majoriti (✅ disahkan)
Jawatan **Pengerusi gabungan, Perdana Menteri dan Menteri Besar** tidak semestinya milik Presiden/Ketua atau parti terkuat. Sesiapa yang layak boleh memegangnya dengan syarat mendapat sokongan majoriti.

| Jawatan | Siapa layak | Pengundi | Syarat | Kos lobi |
|---|---|---|---|---|
| Pengerusi gabungan | Calon parti (dicalonkan pimpinan) | Parti komponen ikut kekuatan | Lebih 50% | RM3,000 |
| Perdana Menteri | Mana-mana Ahli Parlimen | Semua parti dalam Dewan Rakyat | 112 daripada 222 | RM10,000 |
| Menteri Besar / Ketua Menteri / Premier | Mana-mana ADUN | Semua parti dalam DUN | Separuh + 1 | RM5,000 |

- Kerusi setiap parti dianggar daripada keputusan pilihan raya terkini setiap kerusi, diagih kepada parti komponen ikut kekuatan dan kaum.
- Pemain melobi setiap parti (blok). Parti sendiri lebih mudah jika pemain berpengaruh atau memegang jawatan kanan; parti segabungan lebih mudah daripada parti luar; parti besar lebih sukar. Semakin banyak sokongan dikumpul, semakin mudah parti lain menyertai.
- Setiap blok boleh dilobi 2 kali sepenggal. Sokongan set semula selepas pilihan raya (atau pemilihan parti, bagi gabungan).
- Apabila majoriti dicapai, pemain menghadap Agong / Ketua Negeri (atau membawa ke mesyuarat gabungan) dan terus dilantik. Kerajaan baharu dibentuk oleh gabungan para penyokong.
- PM tidak lagi ditawarkan secara rawak dalam pembentukan kabinet. **TPM tidak perlu sokongan majoriti**: ia dilantik oleh PM (lihat 6.4.6). MB tidak lagi dilantik secara automatik selepas PRN.

### 6.4.10.1 Pegawai Peribadi (✅ disahkan)
Pemain boleh melantik pegawai sendiri (tab Kerajaan → Pegawai). Setiap jawatan ada 3 calon rekaan dengan kecekapan 1–5 bintang; lebih cekap = kesan lebih besar dan gaji lebih tinggi. **Gaji dikira bulanan** (dibayar awal setiap bulan).

| Pegawai | Gaji (sebulan, ikut kecekapan) | Kesan |
|---|---|---|
| Setiausaha Politik* | RM5,100–RM8,700 | Pengaruh parti naik |
| Setiausaha Akhbar* | RM4,200–RM7,200 | Viral naik, kesan buruk isu dikurangkan |
| Setiausaha Sulit* | RM3,800–RM6,500 | XP Pentadbiran, kos aduan lebih rendah |
| Pegawai Khas* | RM3,400–RM5,800 | Sokongan semua DM naik sedikit |
| Pegawai Pusat Khidmat (Aduan) | RM2,600–RM4,400 | Rujukan aduan & isu lebih mudah berjaya |
| Pegawai Media Sosial | RM3,000–RM5,100 | Viral naik, XP Media |
| Pegawai Penyelidik | RM3,000–RM5,100 | XP Ekonomi & Strategi |
| Penyelaras Jentera | RM2,700–RM4,600 | Jentera bertambah secara berkala |
| Pegawai Kewangan & Akaun | RM3,100–RM5,400 | Integriti naik, risiko SPRM turun |
| Pegawai Protokol & Perhubungan | RM2,400–RM4,100 | Pengaruh & XP Rangkaian |
| Pembantu Peribadi | RM2,000–RM3,500 | Pendapatan perniagaan sampingan naik |
| Pemandu & Pengawal Peribadi | RM1,900–RM3,200 | Sokongan kecil di DM rawak |

\* Dibayar kerajaan jika pemain PM / TPM / Menteri / Timbalan Menteri / MB / Exco; selain itu semua gaji daripada duit sendiri. Jika duit tidak cukup, pegawai paling mahal meletak jawatan. Pecat pegawai yang dibayar sendiri: pampasan setengah bulan gaji. Pegawai kecekapan 1–2 kadang-kadang tersilap langkah (viral jatuh).

### 6.4.10.3 Antara Muka Ringkas (✅ disahkan)
- **Header padat:** logo, nama, parti, gabungan, jawatan, wang (berubah beransur) dan tarikh, serta 3 meter dengan bar warna: Sokongan, Pengaruh parti dan kiraan minggu ke PRU/PRN. Meter disembunyikan bila skrol ke bawah.
- **Bar navigasi bawah** (bar sisi di skrin komputer): 🏠 Utama, 🗺️ Kawasan, 📰 Isu, 🏛️ Parti, 👤 Saya, dengan lencana merah. 🏢 Kerajaan muncul bila memegang jawatan kerajaan (ADUN/MP, Exco, MB, Menteri, Senator, Ahli Majlis, GLC) atau ada rundingan; 🗳️ PRU/PRN muncul bila pilihan raya kurang 16 minggu, tempoh kempen atau bila menjadi calon. Semua tab tetap boleh dibuka melalui Pintasan di tab Utama.
- **Butang terapung "Minggu Seterusnya ▶"** sentiasa di atas bar navigasi (merah jika ada perkara penting belum selesai).
- **Tab Utama:** Perlu tindakan (perkara penting, isu, aduan, manifesto, DM lemah; ketik terus ke tempatnya), Minggu lepas (perubahan sokongan, wang, pengaruh dan isu/aduan baharu), peta mini, status, pintasan dan log terkini. Log penuh dibuka dari Utama.
- **Tab Kawasan:** Kawasan Saya (petak DM membuka panel penuh DM: sokongan, aktiviti, aduan, bantuan musim), Peta, Bantuan, Jelajah. Sub-tab DM dibuang. Harga aktiviti serentak dan Jelajah ditunjuk terus tanpa "diskaun". **Tab Saya:** Kewangan & Harta (Kewangan, Harta & Aset, Perniagaan, Pelaburan, Pencen) dan Kemahiran.
- **Warna tahap sokongan:** Lemah <38% (merah), Goyah 38–46% (oren), Atas pagar 46–52% (kuning), Cerah 52–60% (hijau muda), Kubu ≥60% (hijau tua).
- **Petak DM** dalam Kawasan Saya ikut warna tahap, dengan amaran DM lemah. Ketik petak untuk membuka bottom sheet tindakan (sumber dana + semua aktiviti DM + butiran penuh).
- **Peta Kekuatan:** mod 🎯 Kekuatan kita (lalai) selain 🏛️ Kerusi semasa dan 🔮 Ramalan. Pilih Parlimen/DUN; setiap petak = satu kerusi berwarna ikut anggaran sokongan gabungan pemain; kad negeri menunjukkan purata dan bilangan kerusi lemah/goyah; senarai kerusi negeri dipilih disusun paling lemah dahulu; ketik kerusi untuk butiran dan Jelajah.
- Di telefon, semua tetingkap muncul sebagai **bottom sheet** dari bawah; toast kecil di atas skrin; peralihan tab dan sheet beranimasi ringan.

### 6.4.10.4 Fasa 1: Pembaikan & Imbangan (✅ disahkan, Dis 2026)
- **Mesyuarat:** kad mesyuarat hilang selepas keputusan dibuat; dipapar "✅ Semua mesyuarat bulan ini telah selesai" dan tarikh seterusnya. **📜 Rekod Keputusan** menyimpan 3 bulan terakhir (bulanan parti, mesyuarat ikut jawatan, Majlis Presiden gabungan, Lembaga GLC), termasuk ❌ bagi mesyuarat yang tidak dihadiri. Kad AGM / Muktamar kekal sehingga berlangsung.
- **Usul gabungan** (jemput / singkir / mesyuarat khas) dilipat dan hanya ditunjuk kepada pemimpin gabungan; ahli lain melihat satu baris makluman. Usul yang sedang diundi tetap tampak.
- **GLC:** maksimum 3 penubuhan seminggu; GLC negeri dibiayai daripada kewangan Kerajaan Negeri (rizab negeri), bukan dana portfolio MB; Pengarah Bebas Bukan Eksekutif RM60,000/mgg (MB boleh memegangnya; menggantikan ALP di GLC sama; auto bagi GLC negeri tubuhan MB; dikira pencen).
- **Gaji & elaun** digenapkan ke atas dan gaji kerajaan ×1.5 (lihat 6.4.7 dan 6.4.8).
- **Pengajian serentak tanpa had.**
- **Sokongan DM** maksimum 100%; susut sekali sebulan ~4% (DM ≥90% susut 2%). Bar DM Jelajah kini selari dengan ramalan kerusi (tidak lagi tersekat ~60%).
- **Bertanding dua kerusi:** kerusi kedua mempunyai jalur kiraan undi sendiri (dipapar selepas kiraan kerusi utama) dengan keputusan masing-masing.

### 6.4.10.5 Fasa 2: Gabungan, Jawatan & Nama (✅ disahkan, Dis 2026)
- **Nama watak tidak bercampur kaum:** Melayu (bin/binti), Cina, India (a/l, a/p), Bumiputera Sabah/Sarawak; dipilih ikut demografi kawasan. Nama lama pegawai dibetulkan secara automatik.
- **Hubungan setiap komponen:** markah 0–100 bagi setiap parti komponen; hubungan gabungan = purata. Kad "🧩 Hubungan dengan Komponen" dalam Parti → Gabungan.
- **Komponen mengkritik parti kita:** nama parti + sebab ikut keadaan sebenar (sokongan merosot, integriti, terlalu dominan, agihan tidak adil, berbaik dengan lawan, kenyataan tular). Respons: 🗣️ Balas terbuka / 🤝 Jumpa tertutup (RM5,000) / 🙊 Abaikan. Tamat 2 minggu (diam = abaikan).
- **Komponen berbaik dengan lawan:** dinyatakan komponen, parti lawan dan gabungannya. Tiga kali dalam 6 bulan → amaran "mahu keluar" (pemimpin gabungan boleh mengemukakan usul singkir). Respons: 📢 Amaran terbuka / 🤝 Jumpa tertutup / 🙊 Abaikan. Agenda mesyuarat gabungan menyebut nama parti terlibat.
- **Lajnah tanpa had:** satu jawatan bagi setiap Lajnah/Jabatan di setiap peringkat, masing-masing dengan elaun, kesan, aktiviti dan mesyuarat sendiri. Dewan/Sayap kekal satu bagi setiap peringkat.
- **AJK Lantikan parti** sehingga 12 orang di semua peringkat (carta).
- **Lantik Barisan Pimpinan:** ✋ pilih satu persatu, ⚡ agih auto (isi yang kosong sahaja), 🔄 kosongkan (dengan pengesahan), dan **✅ Sahkan & serah** → kad dilipat; muncul semula pada penggal baharu atau apabila ada jawatan kosong (isi yang kosong sahaja).
- **Jawatankuasa gabungan:** Setiausaha Agung sentiasa daripada parti Pengerusi; Pengerusi (pemain) mengagih Timbalan (5), Naib (5), Bendahari, Ketua Penerangan dan Pengarah PR kepada komponen — adil ikut kekuatan → hubungan naik; berat sebelah → komponen yang kurang mendapat jawatan tidak berpuas hati. AJK gabungan 12 orang.

### 6.4.10.2 Sub-tab (✅ disahkan)
- **Tab Kerajaan:** Jawatan · Peruntukan · Majoriti · Kabinet · Belanjawan · Senator & Majlis · GLC · Pegawai · Gaji & Elaun.
- **Tab Parti:** Info & Tabung · Mesyuarat · Gabungan · Kumpul Dana · Lantikan · Pemilihan · Parti Baru / Lompat.
- Sub-tab yang tiada kandungan disembunyikan; kedudukan skrol bar sub-tab dikekalkan.

### 6.4.10 Tab Kewangan (✅ disahkan)
- Pecahan pendapatan **seminggu** (gaji & elaun penuh setiap minggu; gaji pegawai dan potongan tabung parti bulanan): gaji asas, gaji setiap jawatan kerajaan, elaun setiap jawatan parti dan gabungan, potongan ke tabung parti, serta pendapatan mingguan (perniagaan sampingan dan derma penyokong).
- Ringkasan duit masuk dan keluar bagi 4 dan 52 minggu, ikut sumber; baki semua dana lain (tabung parti, peruntukan, dana portfolio, kementerian).
- Rekod transaksi: setiap duit masuk dan keluar dicatat bersama keterangan.
- Belanja untuk menambah pengaruh (duit sendiri, ada tempoh menunggu):

| Belanja | Kos | Kesan | Setiap |
|---|---|---|---|
| Kunjungan hormat pimpinan | RM2,000 | Pengaruh +1.5 | 2 mgg |
| Taja program sayap / belia | RM3,000 | Pengaruh +2, jentera +3 | 4 mgg |
| Kempen media sosial berbayar | RM4,000 | Pengaruh +1, viral +6, sokongan +0.5 | 3 mgg |
| Jamuan makan malam pemimpin parti | RM5,000 | Pengaruh +3 | 4 mgg |
| Perunding strategi & imej | RM8,000 | Pengaruh +2, integriti +3 | 8 mgg |
| Rumah terbuka / kenduri rakyat | RM15,000 | Pengaruh +3, sokongan +1.5 | 12 mgg |
| Sumbangan besar kepada tabung parti | RM20,000 | Pengaruh +5, wang masuk tabung | 12 mgg |

- Kesan pengaruh semakin kecil apabila pengaruh sudah tinggi (×1.0 pada pengaruh 20 ke bawah, hingga ×0.3).

### 6.4.10.6 Fasa 3: Berita, Agenda Pintar, Isu & Aduan Pintar (✅ disahkan, Dis 2026)

| Ciri | Peraturan |
|---|---|
| Tab 🗞️ Berita | Butang navigasi baharu (sebelum Parti); subtab Berita + Log. Lencana = berita tentang pemain yang belum dijawab |
| Seksyen | Utama, Nasional, Negeri, Politik, Kawasan, Ekonomi, Skandal, Bencana, Antarabangsa; penapis ⭐ Saya |
| Sumber berita | 200+ templat (dengan variasi) + berita daripada peristiwa sebenar dalam game (log, perubahan sokongan, aduan tular, kritikan komponen, PRN, banjir, musim, SPRM) |
| Jumlah | 4–8 berita seminggu, disimpan 13 minggu |
| Respons | Pilihan ikut jenis berita (puji, kritik, isu, skandal, dll.); peluang berjaya ikut kemahiran & pengaruh; respons berisiko boleh memakan diri |
| Susulan | Berita susulan sehingga tahap 3 (dipuji / dipertikai lawan) |
| Diam | Berita tentang pemain yang tamat tanpa respons → penalti kecil; berita tentang pemain menyekat Minggu Seterusnya (maks 3) |
| Agenda pintar | 60% agenda daripada keadaan sebenar (DM lemah, aduan tertunggak, PRN, kritikan komponen, banjir, tabung, integriti, pemilihan, hubungan gabungan, musim, berita), 40% kombinasi (tindakan × topik × sasaran × masa) |
| Tiada ulangan | Agenda yang sama tidak berulang dalam mesyuarat yang sama dalam 26 minggu, atau dalam bulan yang sama; skala kesan ikut peringkat (cawangan 0.6 → pusat 3.5) |
| Sayap | Agenda Pemuda/Wanita/Puteri/Putera ikut konteks sayap |
| Isu pintar | 50% isu dijana ikut ciri kawasan (bandar / luar bandar / pantai), peristiwa sebenar (banjir monsun, DM lemah, harga barang, wakil baharu, kerajaan bertukar, musim, aduan tertunggak, projek lewat) |
| Pilihan isu | Ikut jawatan: Ahli Majlis, Exco, kabinet, kerajaan atau pembangkang; kesan ikut kaum |
| Aduan pintar | 50% aduan ikut ciri kawasan; tidak berulang bagi DM yang sama dalam 26 minggu |
| Aduan susulan | Aduan yang tular/gagal kembali sebagai SUSULAN (kos ×1.4, tempoh 2–4 minggu) |

### 6.4.10.7 Fasa 4: Pelaburan, Perniagaan & Harta (✅ disahkan, Dis 2026)

| Ciri | Peraturan |
|---|---|
| Perniagaan peribadi | 11 → 65 jenis dalam 6 kategori cip (Makanan & Runcit, Perkhidmatan, Profesional & Kesihatan, Pertanian & Ternakan, Industri & Teknikal, Lain-lain). Satu bagi setiap jenis; naik taraf 1–3; urus seminggu (+25%); jual. Sesetengah dikunci ikut kemahiran |
| Pelaburan peribadi | 7 → 43 instrumen dalam 6 kategori cip (Simpanan & Amanah, Saham, Dana & ETF, Emas & Komoditi, Hartanah, Risiko Tinggi). Paparan Milik Saya berasingan |
| Tab Parti → 📈 Pelaburan & Perniagaan | Subtab Milik Parti / Perniagaan (50) / Pelaburan (26). Hanya Ketua peringkat atau Bendahari boleh membeli, mengurus atau menjual. Pulangan masuk tabung parti setiap minggu |
| Migrasi | 5 "pelaburan parti" lama (koperasi, bangunan pejabat, percetakan & media, ladang, dewan) dipindah ke Perniagaan Parti; bilangan unit lama = tahap (maks 3) |
| Pelaburan parti | Dividen tunai ke tabung + perubahan nilai. Dana sosial: wakaf & pembangunan komuniti (sokongan), tabung pendidikan & dana amanah ahli (ahli baru), dana bencana (misi banjir 30% murah) |
| Kontrak kerajaan | Perniagaan kontrak (kawalan keselamatan, pembersihan, pembangunan) untung ×1.5 bila parti berkuasa, tetapi risiko SPRM & isu konflik kepentingan |
| Manfaat milik parti | Media (portal, radio, video, podcast, filem): tular naik & respons berita +15%. Tinjauan / IT & data: kad ramalan untuk pimpinan. Percetakan / katering / pengangkutan: program parti 15% murah. Media sosial: kesan berita buruk −40%. Klinik, dialisis, yatim, food bank dll.: sokongan mingguan. Tahfiz, taska, latihan, inkubator: ahli baru. Bas & lori: jentera |
| Syarikat strategik | 20 syarikat (akhbar, agensi PR, analitik media, kajian politik, data pengundi, strategi kempen, perunding dasar, pusat pemikir, pengurusan acara, peralatan pentas & PA, pembiayaan mikro berlesen, pelaburan, pengurusan dana, takaful, pusat panggilan, laman web, keselamatan siber, sistem ahli, kontraktor kecil, perunding kejuruteraan) boleh dimiliki parti atau pemain; manfaat ikut pemilik |
| Manfaat milik peribadi | Untuk pemain sahaja: pemasaran digital / studio foto (tular mingguan), logistik (jentera sendiri), IT & aplikasi (tinjauan peribadi rahsia). Kedua-dua parti dan peribadi boleh wujud serentak |
| Sewa & hasil harta | Naik taraf tahap 2 (+50%) dan 3 (+100%), kos 25% / 40% harga, nilai naik 80% kos; Urus seminggu +25%; bonus Ekonomi + Pelaburan + Perniagaan hingga +30%; pengurus harta RM1,500/mgg (+15%, auto); sewa naik ~3% setahun |
| Harta Saya | Cip kategori dengan bilangan (kelabu jika 0); item boleh lipat; kategori kosong → butang 🛒 Beli ke kategori sama |
| Tanah & Kebun | 9 → 115 jenis: Tanah 9, Ladang 11, Dusun & Buah 11, Sayur & Tanaman 9, Ternakan 39 (5 kumpulan cip), Akuakultur 36 (5 kumpulan cip) |
| Musim & risiko | Buah bermusim ×1.6 dalam musim, ×0.7 luar musim; ternakan korban bermusim. Risiko banjir (tinggi pada monsun Nov–Jan), wabak ternakan, pencemaran air (sangkar laut, kerang): hasil minggu itu hilang & nilai turun |
| Aktiviti baharu | Lawatan bersama penternak; jamuan ikan bakar untuk penduduk; korban untuk lembu & kambing |

### 6.4.10.8 Fasa 5: Tab Kemahiran (✅ disahkan, Dis 2026)

| Ciri | Peraturan |
|---|---|
| Subtab | 14 → 4: 📊 Ringkasan · 📚 Kemahiran · 🎓 Pengajian · 🎯 Latihan & Kelebihan |
| Ringkasan | Purata tahap, jumlah, bilangan tahap ≥ 5 dan maksimum; 12 petak kategori (purata; tekan → senarai kategori itu); ⭐ 5 terbaik; 💡 5 cadangan (hampir buka kelebihan, hampir naik tahap, kemahiran teras, ikut jawatan) dengan butang kursus |
| Kemahiran | Cip Semua + A–L, carian nama, penapis (Semua / Boleh naik / Maksimum), susun (Asal / Nama / Tahap ↓ / Tahap ↑); setiap kemahiran satu baris boleh lipat dengan XP, kesan, kelebihan T5/T10 dan butang kursus |
| Pengajian | Program pengajian (sedang diikuti & baharu) + senarai kelayakan akademik |
| Latihan & Kelebihan | Latihan tambahan; kelebihan yang sudah dibuka; 5 paling hampir dibuka; "Lihat semua ▾" |

### 6.4.10.9 Fasa 6: Sistem Permainan (✅ disahkan, Dis 2026)

| Ciri | Peraturan |
|---|---|
| Ringkasan mingguan | Kad "Minggu lepas" di Utama: perubahan sokongan, wang, pengaruh, isu/aduan baharu + 5 peristiwa penting |
| Misi | 3 misi serentak (sokongan, pengaruh, aduan, ahli, DM lemah, simpanan, tular, kemahiran), tempoh 4–12 minggu, ganjaran wang/pengaruh/sokongan |
| Sasaran kerjaya | 3 laluan: Negeri (Ahli → Calon → ADUN → Exco → MB), Persekutuan (Ahli → Calon → MP → Menteri → PM), Parti (Ahli → kawasan → negeri → pusat → Presiden) |
| Pencapaian | 20 pencapaian; setiap satu pengaruh +0.5 |
| Tutorial | 6 langkah di Utama untuk pemain baharu; boleh langkau; buka semula dari Menu → Tetapan |
| ⏩ Langkau 4 minggu | Auto-selesaikan aduan murah ikut bajet (lalai RM10,000); berhenti jika ada perkara penting, isu, manifesto, notis atau peristiwa besar |
| Perbelanjaan wajib | Bulanan: sara hidup keluarga RM4,000, derma parti RM1,000 setiap jawatan parti (masuk tabung). Tahunan: cukai 12% atas pendapatan melebihi RM100,000; zakat/derma 2.5% simpanan melebihi RM50,000 (maks RM500,000) |
| Kesukaran | Mudah (kos ×0.85, susut ×0.6, wajib ×0.6), Sederhana (asal), Sukar (kos ×1.2, susut ×1.4, wajib ×1.4); tukar dari Menu → Tetapan |
| Sejarah | Graf sokongan, wang dan pengaruh (carta berasingan, 2 tahun terakhir), rekod pilihan raya, jadual data 26 minggu |

### 6.5 Kesan Jawatan Parti
- Jawatan yang lebih tinggi memberi lebih **pengaruh dalam pemilihan calon PRU/PRN**.
- Ketua Kawasan atau Bahagian biasanya mencadangkan calon di kawasannya.
- Pemain yang kalah dalam pemilihan parti boleh **kehilangan pencalonan** pada pilihan raya akan datang.
- Puak dalam parti boleh **mensabotaj** pemain, contohnya jentera tidak bergerak semasa PRN.

---

### 6.4.10.10 Fasa 7: Projek Pembangunan (✅ disahkan, Dis 2026)

Fail `projek.js`, subtab baharu **Kawasan → 🏗️ Projek** (Projek Saya / Mula Projek).

| Jawatan | Jenis | Kos | Sumber dana |
|---|---|---|---|
| Ahli Majlis | 50 | RM10k–100k | dana majlis |
| ADUN (DUN sendiri, ikut DM) | 100 | RM50k–500k | peruntukan |
| Ahli Parlimen | 90 | RM200k–RM3j | peruntukan |
| Exco (ikut portfolio) | 90 | RM1j–20j | dana portfolio negeri |
| Menteri Besar | 80 | RM20j–500j | rizab Kerajaan Negeri |
| Projek mega (MB/Menteri/TM) | 100 | RM100j–5b | kerajaan negeri / kementerian |
| Mega nasional (PM/TPM) | 60 | RM1b–50b | peruntukan khas |

Jumlah 570 jenis.

- **Mohon dana:** Mohon Kerajaan Negeri atau Pusat; keputusan dalam 2–8 minggu (lulus penuh / sebahagian / tolak). Peluang dipengaruhi rangkaian, rundingan, pengaruh, sama ada kerajaan kita, dan indeks ekonomi.
- **PDT (pembangkang):** Permohonan ke Pejabat Daerah & Tanah untuk projek kecil. Jika ditolak, boleh dijadikan isu "Kerajaan anaktirikan kawasan pembangkang" (sokongan naik, berita). Projek siap boleh "direbut kredit" oleh kerajaan.
- **Projek mega berperingkat:** kajian kemungkinan (boleh didapati tidak berdaya maju) → EIA (bantahan) → reka bentuk & tanah (pertikaian pampasan) → tender (terbuka / rundingan terus, risiko SPRM) → bina. Dana dibayar ikut tahun; jika tidak cukup, projek tergendala dan boleh dibayar manual.
- **Risiko:** kerja terhenti, kos bahan naik, siasatan SPRM, kontraktor lari (terbengkalai → aduan & berita).
- **Susun semula:** percepat, perlahan, kurang skop, tambah skop, runding semula, tangguh/sambung (kos +8%), batal (pampasan 10%).
- **Kerajaan bertukar:** projek Exco/MB/mega disemak semula (pemain berkuasa: notis penting; jika tidak, AI batal / kurang skop / teruskan).
- **Indeks ekonomi:** Terlalu banyak projek besar menjejaskan indeks.
- **Siap:** perasmian, sokongan DM/negeri/seluruh, pengaruh, berita. Panel DM menunjukkan projek di DM itu.

---

### 6.4.10.11 Fasa 8: Kehidupan, Seteru & Debat (✅ disahkan, Dis 2026)

Fail `kehidupan.js`. Tab baharu **Saya → 🧑 Kehidupan** dengan dua subtab: Peribadi & Keluarga, dan Seteru.

- **Diri & keluarga (41):**
  - Umur naik setiap tahun baharu.
  - Kesihatan dan tekanan berubah setiap minggu; jawatan besar menambah tekanan, dan kemahiran Stamina mengurangkannya.
  - Aktiviti: rehat, senaman, pemeriksaan, bercuti, makan malam keluarga, pasangan turun padang, dan libatkan anak dalam sayap pemuda.
  - Keluarga: pasangan dan anak dijana ikut umur; pemain bujang boleh cari jodoh dan berkahwin (RM30,000); anak boleh lahir.
  - Risiko: hubungan keluarga merosot; anak dewasa yang renggang boleh mencetuskan skandal, dan rumah tangga boleh retak.
  - Kesihatan terlalu rendah boleh menyebabkan pemain dimasukkan ke hospital.
  - Pewaris (anak berumur 21 tahun ke atas) dan persaraan bermula umur 60, dengan skor legasi; permainan tamat selepas bersara.
- **Seteru politik (42):** 3 tokoh rekaan: seorang pesaing dalam parti dan dua dari gabungan lawan utama.
  - Setiap seteru ada kekuatan, hubungan (−100 hingga 100) dan memori 8 peristiwa terakhir.
  - Seteru yang bermusuh mengkritik di media, menyebar khabar angin, dan (bagi pesaing dalam parti) melobi perwakilan menentang pemain.
  - Seteru yang menjadi kawan akan memuji pemain.
  - Tindakan pemain: berdamai, puji, serang balas, siasat (ikut kemahiran Risikan), dan bekerjasama (hanya jika sudah Kawan).
- **Debat calon (43):** Sekali setiap pilihan raya semasa tempoh kempen, dalam tab PRN.
  - 3 pusingan, setiap satu dengan topik setempat. Pemain memilih gaya fakta, emosi atau serang.
  - Setiap gaya mematahkan satu gaya lain (fakta > emosi > serang > fakta).
  - Kekuatan bergantung pada kemahiran pemain dan kekuatan lawan.
  - Menang 2 pusingan atau lebih: sokongan dan tular naik, serta berita.

---

### 6.4.10.12 Fasa 9: Kempen, Tinjauan & Pengundi Berlapis (✅ disahkan, Dis 2026)

Fail `kempen.js` (tab PRN).

- **Kempen (46).** Bahagian Kempen Saya muncul semasa tempoh kempen bila pemain menjadi calon.
  - Had belanja SPR: DUN RM300k, Parlimen RM500k; bertanding dua kerusi RM1 juta.
  - Aktiviti kempen: poster & bendera (kesan semakin berkurang), ceramah perdana tokoh jemputan (maksimum 3), kenderaan kempen, bas balik mengundi, kempen TikTok untuk belia, urusan undi pos, dan ziarah warga emas.
  - Bilik gerakan boleh dibuka di setiap DM (RM3,500 setiap satu).
  - Belanja melebihi had boleh dilaporkan lawan; poster di kawasan larangan juga boleh dilaporkan. Kedua-duanya menjejaskan integriti.
  - Kalah tipis (beza kurang 2%): pemain boleh memfailkan petisyen (RM60k). Mahkamah memutuskan dalam 12–20 minggu; jika berjaya, PRK diadakan dalam 8 minggu.
- **Tinjauan (47).** Badan tinjauan rekaan menerbitkan tinjauan setiap 9–13 minggu, dengan margin ralat ±3–5% dan sisihan rawak.
  - Pemilik syarikat tinjauan (parti atau peribadi) mendapat angka dalaman ±1.5%.
  - Tinjauan direkod dalam log dan berita, dan dipaparkan dalam tab PRN.
- **Pengundi berlapis (48).** Lima lapisan: Undi 18, pengundi luar, undi pos, warga emas dan pengundi tempatan lain.
  - Setiap lapisan ada peratus pengundi, isu utama, sokongan relatif dan kadar keluar mengundi tersendiri.
  - Aktiviti kempen mengubah sokongan dan kadar keluar setiap lapisan.
  - Kesan bersih dimasukkan ke dalam sokongan setiap DM pada hari mengundi.
  - Kesan kempen ke atas lapisan pudar separuh selepas pilihan raya.

---

### 6.4.10.13 Fasa 10: Dewan Interaktif, Istana & Kenalan (✅ disahkan, Dis 2026)

Fail `dewan2.js`.

- **Dewan (49):** Butang baharu dalam kad sidang bagi ahli dewan.
  - 📝 Usul persendirian: setiap 13 minggu; peluang diterima Speaker bergantung pada Rundingan, Undang-undang dan sama ada pemain di pihak kerajaan.
  - 🔥 Bahas keras: tular naik, tetapi ada peluang 30% (dikurangkan oleh kemahiran Protokol) diarah keluar oleh Speaker dan digantung 2 minggu.
  - 🚶 Walk-out: pembangkang sahaja.
  - Disiplin whip: langgar kali ke-2 menerima surat amaran; kali ke-3 keahlian digantung 6 bulan (pengaruh −8, berita).
- **Istana (50):** Kad Istana Sultan/Raja/TYT negeri pemain dalam tab Kerajaan, dengan hubungan 0–100.
  - Menghadap: setiap 13 minggu, khusus untuk wakil rakyat.
  - Majlis hari keputeraan: pada bulan sambutan (RM3,000).
  - Titah teguran: berlaku jika integriti rendah atau siasatan SPRM tinggi.
  - Titah pujian: untuk Exco/MB yang rapat dengan istana.
  - Pembubaran kini memerlukan perkenan istana (peluang 55% + hubungan/2); jika tidak diperkenan, perlu tunggu 8 minggu.
- **Kenalan (51):** 12 tokoh rekaan, dua bagi setiap peranan: usahawan, ketua kampung, imam, NGO, wartawan dan pegawai daerah.
  - Hubungan merosot 0.4 seminggu; ziarah (RM500) menaikkannya.
  - Pada hubungan 50+, tokoh boleh membantu (setiap 8 minggu): derma, sokongan DM, sokongan seluruh kawasan, integriti, liputan media, atau menyelesaikan satu aduan.
  - Jika diabaikan, tokoh akan merungut dan sokongan turun.
  - Terletak dalam subtab Saya → Kehidupan → Kenalan.

---

### 6.4.10.14 Fasa 11: Media Sosial, Senario, Mod Mampat & Darjah Negeri Lain (✅ disahkan, Dis 2026)

Fail `sosial.js`.

- **Media sosial (53):** Subtab Berita → 📱 Media Sosial.
  - Paparan: pengikut, tular, serangan cyber, trending mingguan (dijana daripada isu dan tular pemain), dan status pasukan.
  - Posting (sekali seminggu setiap jenis): kerja kawasan, isu semasa, video santai, kritik lawan. Kualiti bergantung pada kemahiran Media, Visual dan Penulisan; ada peluang tular.
  - Cybertrooper lawan menyerang (lebih aktif semasa kempen) dan menjatuhkan tular serta sokongan.
  - Tindakan balas: balas komen netizen (Krisis/PR), lapor akaun palsu (Teknologi), dan pasukan sendiri (RM3,000 seminggu).
  - 5 influencer rekaan; ada risiko didedah sebagai iklan berbayar.
- **Mod senario (54):** Pilihan pada skrin mula: Biasa, ADUN/MP pembangkang, Exco muda, Tokoh veteran, dan Krisis gabungan menjelang PRU.
- **Tetapan (55):** Mod mampat (ruang dikecilkan). Bahasa Inggeris dicatat sebagai akan datang.
- **Darjah negeri lain (57):** Sumbangan kebajikan (RM50k) dan menghadap istana negeri lain.
  - Syarat layak dicalonkan: sumbangan 30+, hubungan 40+ dan integriti 40+.
  - Peluang dikurangkan ikut tahap sumbangan dan hubungan.
  - Darjah bertindan; gelaran tertinggi dipapar, dan darjah boleh ditarik balik jika berlaku skandal (mekanisme sedia ada).

### 6.4.10.15 Fasa 12: Kandungan Tambahan & Optimum Telefon (✅ disahkan, Dis 2026)

Fail `tambahan2.js`.

- **Kandungan tambahan (6):**
  - Cari dana: +5 aktiviti (bazar amal, golf amal korporat, malam lelongan, derma RM1 dalam talian, jamuan meja tajaan).
  - ADUN: +11 aktiviti (khidmat kawasan, kerja DUN, penyokong kerajaan negeri, pembangkang).
  - Ahli Parlimen: +11 aktiviti (khidmat kawasan, kerja Dewan, penyokong kerajaan, pembangkang).
- **Optimum telefon (45):** Salinan simpanan dipangkas (log 300, akaun 400, berita 120); data dalam memori tidak terjejas.

---

### 6.4.10.16 Fasa 13: Peristiwa Rawak, Amaran Awal & "Hari Ini dalam Karier" (✅ disahkan, Dis 2026)

Fail `peristiwa.js`.

- **Peristiwa pilihan (tidak menyekat minggu):** 10 templat, iaitu tawaran sogokan, gaffe, deepfake, dokumen bocor, disaman, jemputan majlis, dilema etika, bencana, perayaan ikut bulan dan PRK kawasan lain.
  - Paling banyak 2 aktif serentak. Tempoh jawapan 2 minggu; jika lalai, kesan buruk dikenakan.
  - Pilihan rahsia boleh terdedah kemudian.
  - Saman diputuskan di mahkamah selepas beberapa minggu.
- **Amaran awal (74):** Wang rendah, sokongan merosot, integriti rendah, pilihan raya dekat dan perkara seumpamanya dipaparkan di tab Utama.
- **Hari ini dalam karier (108):** Imbasan peristiwa pada minggu yang sama dalam tahun-tahun lepas.

---

### 6.4.10.17 Fasa 14: Staf Ikut Jawatan, Kesetiaan & Penjawat Awam (✅ disahkan, Dis 2026)

Fail `staf.js`.

- **16 jawatan staf baharu (67):**
  - ADUN/MP: penyelaras Pusat Khidmat, kebajikan, penerangan, penyelaras DM.
  - Exco/Menteri: tugas khas, penasihat dasar, perhubungan agensi.
  - MB: Ketua Staf, ekonomi, agama, komunikasi strategik.
  - PM/TPM: KSU Politik, kewangan, keselamatan, jurucakap, penulis ucapan.
  - Hanya jawatan yang layak dipaparkan.
- **Kesetiaan staf:**
  - Merosot jika gaji di bawah nilai kecekapan. Naik gaji 10% dan kursus (RM3,000) memulihkannya.
  - Kesetiaan rendah boleh menyebabkan staf membocorkan maklumat, meletak jawatan atau menyertai kem seteru.
- **Penjawat awam (97):** Kerajaan bertukar → kerjasama jatuh ke 30 dan pulih perlahan. Kerjasama rendah menaikkan kos aduan.
- **JKKK (98):** Dilantik pihak kerajaan negeri. Jika pihak kita → jentera akar umbi; jika lawan → sokongan terhakis perlahan.

---

### 6.4.10.18 Fasa 15: Tadbir Urus Kerajaan (✅ disahkan, Dis 2026)

Fail `kerajaan2.js`. Subtab baharu Kerajaan → **⚖️ Tadbir**.

- **Kestabilan & undi tidak percaya (59):**
  - Indeks kestabilan bergantung pada peratus kerusi, hubungan gabungan, kos sara hidup dan MoU.
  - Pembangkang mengumpul akuan berkanun (SD) (akta anti lompat parti), lalu membawa usul undi tidak percaya. Jika lulus → pilihan raya mengejut.
  - Kerajaan pemain yang terlalu tidak stabil boleh ditumbangkan.
- **Barisan Exco/Kabinet & KPI (60, 87):**
  - PM/MB pemain mempunyai 10–12 ahli NPC dengan KPI suku tahunan dan kesetiaan; boleh ganti seorang atau buat rombakan besar.
  - Exco/Menteri pemain dinilai KPI sendiri.
- **Speaker (93):** Tawaran tahunan kepada wakil penyokong kerajaan. Keputusan berkecuali berbanding memihak; elaun bulanan.
- **Ketua Pembangkang (95):** Memerlukan pengaruh ≥45. Kabinet bayangan 6 portfolio boleh membidas kementerian.
- **Laporan Ketua Audit Negara (96):** Diterbitkan setiap Oktober dengan dapatan ikut kementerian. Portfolio pemain yang terlibat menjejaskan integriti; dapatan boleh dibangkitkan atau didesak siasatan.
- **MoU kestabilan (101):** Kestabilan +20. Pembangkang mendapat peruntukan sama rata.
- **Dasar negeri (112):** 8 dasar MB/Exco; kos ditolak daripada rizab negeri setiap minggu.
- **Subsidi (115):** Indeks kos sara hidup; PM/Menteri Kewangan mengubah subsidi minyak/elektrik/barang (hutang negara berubah).
- **Pindaan perlembagaan (169):** PM membentangkan pindaan (perlu 2/3; sesetengahnya perlu Majlis Raja-Raja). MP mengundi pindaan kerajaan (whip).
- **Dasar kementerian (173):** Satu dasar setiap suku tahun ikut portfolio; menaikkan KPI.
- **Hal ehwal agama negeri (174):** Zakat, masjid, sekolah agama, wakaf, Majlis Agama dan rumah ibadat bukan Islam.

---

### 6.4.10.19 Fasa 16: Hubungan Antarabangsa (✅ disahkan, Dis 2026)

Fail `antarabangsa.js`. Subtab baharu Kerajaan → **🌏 Antarabangsa**. Nama negara dan organisasi adalah sebenar; semua pemimpin, diplomat, syarikat dan peristiwa adalah rekaan.

- **Meter hubungan (137, 138, 154, 155):**
  - 20 negara dalam 7 blok, dengan nilai dagangan dan pemimpin NPC rekaan.
  - Dasar kuasa besar: berkecuali atau memihak.
- **Hubungan antarabangsa peribadi (139+, 163, 184, 186, 209):** Resepsi kedutaan, forum, kepimpinan muda, parti saudara, temu bual media antarabangsa dan IPU/AIPA (MP). Ahli biasa dan pembangkang juga boleh membuat lawatan kerja jika meter peribadi ≥30.
- **Lawatan (139, 143):** Lawatan rasmi (Menteri/PM) atau lawatan pelaburan negeri (MB) membawa FDI. Pemain juga boleh menerima lawatan.
- **Perjanjian berperingkat (140, 183, 189, 195, 203, 206):**
  - 10 jenis: FTA, pelaburan, tenaga, makanan, pendidikan, pertahanan, cukai, visa, pekerja dan air.
  - Minigame 3 pusingan: tawaran tinggi, tolak ansur atau garis merah. Pihak lawan mempunyai garis merah tersembunyi.
- **Krisis pintar (144–147, 149, 160, 164–166, 190–192, 199–201, 211):**
  - 18 templat; negara dipilih ikut tag dan meter hubungan yang rendah.
  - Kerajaan memilih diplomasi atau tegas; pemain lain memilih pendirian awam. Krisis yang dibiarkan menjejaskan kerajaan.
- **Organisasi (141, 153, 193, 194):** Sidang Kemuncak ASEAN (tuan rumah ikut giliran), misi pengaman PBB, kuota haji OIC, dan pencalonan diri ke PBB/ASEAN/OIC/Komanwel/APEC/WTO.
- **Duta (142), bandar kembar dan projek rentas sempadan (143, 187, 188, 213).**
- **Inisiatif (150, 158, 159, 167, 168, 197, 207, 208):** Bantuan kemanusiaan, temasya sukan, kuasa lembut, pameran, angkasa, hab halal, pusat data dan biasiswa.
- **Indeks dan ekonomi (161, 162, 149, 196):** Daya saing, persepsi integriti, kebebasan media, kemudahan berniaga, penarafan, ringgit, FDI dan pasport.
- **Peristiwa peribadi (185, 212):** Lobi kedutaan dan salah guna pasport diplomatik.
- **Laporan tahunan hubungan luar (198):** Diterbitkan setiap Disember.

---

### 6.4.10.20 Fasa 17: Masyarakat, Kawasan & Parti (✅ disahkan, Dis 2026)

Fail `masyarakat.js`. Subtab baharu Kawasan → **🏘️ Masyarakat** dan Parti → **🏢 Ahli & Aset**.

- **NGO, kesatuan dan kumpulan pendesak (81, 83):**
  - 10 kumpulan dengan tuntutan masing-masing. Hubungan tinggi memberi undi blok.
  - Hubungan rendah mencetuskan himpunan atau mogok; pemain boleh menyertai, merunding atau mengabaikannya.
- **Himpunan (82):** Pemain boleh menganjurkan himpunan sendiri (risiko ricuh).
- **Hubungan media per outlet rekaan (84):** Temu bual eksklusif atau iklan; liputan mingguan.
- **Imej dan perisikan (86, 88):**
  - Gaya (marhaen/teknokrat/agamawan/pejuang/usahawan) mempengaruhi lapisan pengundi; slogan dan warna kempen.
  - Orang dalam kem lawan memberi bonus, tetapi skandal jika terbongkar.
- **Program komuniti (89, 99, 118, 128):** Hari sukan, gotong-royong, ihya Ramadan, majlis perpaduan, politik kampus (pelapis) dan daftar pemilih.
- **Sukarelawan kempen (179):** Rekrut dan latih; semangat. Bonus semasa kempen.
- **Penderma (100):** Tawaran derma dengan risiko konflik kepentingan; rekod derma.
- **Petunjuk kawasan pintar (102–105, 116, 117, 131–133):**
  - Jenayah, internet, pengangguran, pelancongan, pendidikan, kesihatan, ekonomi gelap, urbanisasi, harga komoditi dan musim.
  - Tindakan: rondaan/CCTV, menara telco, tarik pelabur, anti along, festival, klinik dan sekolah.
- **Perbandingan lawan setiap DM dan sejarah kawasan (134, 180):** Anggaran majoriti setiap DM, kubu tradisi dan tokoh tempatan.
- **Isu antara negeri pintar (62).**
- **Persempadanan semula SPR (76):** Pemain boleh mengemukakan bantahan.
- **Laporan selepas pilihan raya (135):** Keputusan setiap DM, keluar mengundi dan cadangan.
- **Kad laporan wakil rakyat tahunan (175).**
- **Parti (129, 130, 181):**
  - Kaji selidik dan kepuasan ahli.
  - Aset parti (pejabat, pusat latihan, kenderaan) memberi bonus jentera pada hari mengundi.
  - Perpecahan parti: kekal, pendamai atau ikut serpihan.

---

### 6.4.10.21 Fasa 18: Meta & Pengalaman Pemain (✅ disahkan, Dis 2026)

Fail `meta.js`. Perkara 72 (slot simpanan, eksport dan import) sudah wujud dalam `menu.js`.

- **Latar belakang watak (106):** Dipilih di skrin mula. Pilihan: guru, peguam, usahawan, ustaz/ustazah, doktor, aktivis atau anak ahli politik. Setiap latar memberi bonus kemahiran, wang, integriti atau pengaruh.
- **Subtab Saya → 🧭 Kerjaya+:**
  - **Profil & avatar (107):** Avatar emoji, pakaian dan bio.
  - **Statistik karier (73):** Boleh dimuat turun sebagai gambar PNG untuk dikongsi.
  - **Hubungan dengan Presiden parti NPC (127):** Kunjungi, pertahankan atau kritik terbuka. Hubungan ini mempengaruhi pengaruh bulanan.
  - **Anak didik (111):** Paling banyak 3 orang. Mereka dilatih dan dicadangkan sebagai calon; menang bermakna setia, kalah menjejaskan reputasi.
  - **Parti saudara antarabangsa (136):** Parti rekaan; latihan bersama memberi XP kemahiran.
  - **Yayasan peribadi (178):** Biasiswa dan bantuan, dengan audit tahunan setiap Jun.
  - **Rekod terbaik (182):** Merangkumi semua simpanan dalam pelayar.
  - **Mod 2 pemain bergilir (121):** Giliran bertukar setiap minggu.
  - **Memoir (126):** Dipaparkan selepas bersara.
- **Tab Utama:**
  - **Penasihat strategi (109):** 3 cadangan pintar setiap minggu; boleh disembunyikan.
  - **Cabaran mingguan (110):** Memberi ganjaran pengaruh, wang atau XP.
- **Menu → Tetapan:**
  - **Bahasa antara muka (90):** BM atau English. Tab, menu dan tajuk utama diterjemah.
  - **Kesan bunyi dan muzik latar (91):** Menggunakan WebAudio; mati secara lalai.
  - **Aksesibiliti (122):** Kontras tinggi, butang lebih besar, dan notifikasi `aria-live`.
- **Menu → Info: Ensiklopedia istilah (92).** 34 istilah, boleh dicari.

---

### 6.4.10.22 Fasa 19: Penyempurnaan Rancangan (✅ disahkan, Dis 2026)

Fail `penyempurnaan.js`.

- **Ucapan interaktif (69):**
  - Kawasan → Masyarakat. Khalayak setiap minggu: warga emas, belia, penduduk kampung atau pekerja bandar, di DM tertentu dengan komposisi kaum.
  - 6 nada: emosi, fakta, agama, santai, serang lawan, visi. Nada yang kena menaikkan sokongan DM dan lapisan pengundi; nada yang salah menjejaskannya.
- **Strategi tarikh bubar (78):** Kad dalam penggal yang dikawal pemain (PM/MB). Analisis meliputi musim tengkujuh, ekonomi, tinjauan, kestabilan, kos sara hidup, musim perayaan dan usia penggal, diikuti cadangan penasihat.
- **PAC (94):**
  - Kerajaan → Tadbir. Pemain boleh menyertai sebagai ahli atau menjadi pengerusi (konvensyen: pembangkang).
  - Siasatan projek: panggil saksi untuk mengumpul bukti. Laporan dibentangkan sebagai berita; dapatan serius menjejaskan kestabilan kerajaan.
- **Jadual mingguan (123):** Pilihan dalam Tetapan (mati secara lalai). Slot masa terhad: 10, ditambah dengan stamina dan pengurusan masa, dikurangkan jika tekanan tinggi. Setiap tindakan mengambil satu slot.
- **Umur & kesihatan (176):**
  - Umur bertambah setiap tahun. Kesihatan merosot selepas 55 tahun.
  - Risiko sakit (cuti hospital, sokongan menyusut).
  - Usia ≥70 dengan kesihatan sangat rendah boleh membawa kematian; permainan tamat dengan skor legasi dan pewaris.

---

### 6.4.10.23 Halaman Pendaftaran Baharu (Borang Pencalonan)

- Skrin mula kini berbentuk **borang pencalonan bergaya kertas undi**, 4 langkah: Kawasan → Watak → Parti → Semak.
- **Tiada pilihan diisi awal**: negeri, kerusi, jantina, agama, umur dan parti kosong semasa pautan dibuka. Butang "Seterusnya" dikunci sehingga langkah lengkap.
- Langkah Kawasan: carian terus nama DUN/Parlimen, butang Rawak, atau pilih negeri → Parlimen → DUN. Profil kerusi (komposisi kaum, keputusan lepas) dipaparkan.
- Langkah Parti: parti dikumpul ikut gabungan, dengan label kubu / panas / kubu lawan untuk kerusi yang dipilih.
- Langkah Semak: ringkasan dengan butang "Ubah" bagi setiap bahagian dan pilihan cara bermula, kemudian "Mula ▶".
- Fail: `game/daftar.js` (borang lama kekal untuk ujian automatik sahaja melalui `window.MULA_UJIAN`).
- **Tubuh parti sendiri semasa pendaftaran** (langkah Parti → "Parti baharu"): isi nama, singkatan (2–8 huruf, tidak boleh sama dengan parti atau gabungan sedia ada), warna dan ideologi, kemudian pilih struktur:
  - **Guna templat**: salin struktur jawatan gaya UMNO, PKR, PAS atau umum. Nama parti asal diganti dengan singkatan anda; peraturan khas parti asal (cth. syarat Presiden ulama PAS) tidak terpakai.
  - **Tanpa templat**: reka sendiri nama unit (Bahagian, Cabang, Kawasan, Divisyen, Zon), gelaran ketua (Ketua, Pengerusi, Yang Dipertua) dan sayap (Pemuda, Wanita, Puteri, Dewan Ulama, Dewan Pendukung).
  - Pratonton carta jawatan dikemas kini secara langsung.
  - Permainan bermula dengan parti sudah didaftarkan RoS: anda Presiden pengasas, yuran RM8,000 ditolak, 30 ahli, tabung pusat RM5,000, bebas daripada gabungan (boleh mohon masuk gabungan dalam tab Parti). Struktur disimpan dalam `S.partiBaru.struktur` (templat `SENDIRI`).

### 6.4.10.24 Senarai Parti Berdaftar SPR

- Senarai parti kini merangkumi semua parti dan gabungan dalam rekod simbol parti berdaftar SPR (kemas kini 28 November 2026): **66 parti** (nasional, Sarawak, Sabah) dan 5 gabungan utama (BN, PH, PN, GPS, GRS).
- Parti yang belum ada sebelum ini bermula sebagai parti **tanpa gabungan** dengan kekuatan kecil (anggaran game). Parti tanpa gabungan boleh membentuk atau menyertai gabungan baharu seperti sedia ada.
- Nama rasmi dikemas kini ikut rekod SPR (cth. Parti Pesaka Bumiputera Bersatu Sarawak, Parti Warisan Sabah, Pertubuhan Kinabalu Progresif Bersatu).
- Singkatan game bagi parti tanpa singkatan rasmi: MMSP (Makkal Sakti), PKAN (Kerjasama Anak Negeri), RUMPUN, WAWASAN, PPRKS. PPRS Sabah diberi singkatan **PPRSB** kerana PPRS digunakan oleh Parti Perikatan Rakyat Sarawak. Pendua PUR dalam senarai asal dimasukkan sekali sahaja. Parti Rakyat India Malaysia kekal dengan singkatan MIPP.
- Halaman pendaftaran: parti disusun ikut gabungan, kemudian "Tanpa gabungan" ikut wilayah (nasional & Semenanjung, Sarawak, Sabah), dengan kotak carian nama/singkatan parti.
- Data: `PARTI_SPR`, `PARTI_SPR_NYATA`, `NAMA_SPR` dalam `game/semasa.js`.

### 6.4.10.25 Simpanan Awan Ikut Akaun Claude

- Menu → Simpanan → **☁️ Simpanan awan**: simpan dan muat permainan pada akaun Claude pemain. Disimpan di ruang peribadi `data/users/<id>/`; hanya pemain itu boleh membacanya, pemilik game pun tidak.
- Auto-simpan ke awan selepas simpanan tempatan (paling kerap sekali seminit) dan bila tab disembunyikan.
- Halaman pendaftaran memaparkan **"Sambung permainan dari awan"** jika ada simpanan di awan (cth. di peranti lain).
- Teknikal: JSON simpanan dimampatkan (gzip + base64) dan dipecah kepada dokumen ≤200 KB (had 256 KB setiap dokumen). Dokumen meta ditulis terakhir dengan token; muat hanya jika semua cebisan sepadan.
- Had: perlu log masuk claude.ai. Pelawat luar organisasi melalui pautan awam hanya ada akses lihat dan tidak boleh menulis, jadi mereka kekal dengan simpanan dalam peranti. Pemilik dan Contributor boleh menyimpan ke awan.
- Versi simpanan (`S._versi`, kini 2) untuk penukaran automatik simpanan lama apabila struktur data berubah.
- Fail: `game/awan.js`.

### 6.4.10.26 Kemudahan Antara Muka

- **Log**: kotak carian dan penapis jenis (Semua, Penting, Baik, Buruk).
- **Berita**: kotak carian tajuk dan isi.
- **⭐ Kegemaran**: butang ☆ di hujung setiap baris subtab menyemat halaman itu ke kad Kegemaran di Utama (maksimum 8, kekal antara permainan).
- **Mod gelap** kini merangkumi halaman pendaftaran (kertas undi gelap).
- Fail: `game/kemudahan.js`.

### 6.4.10.27 Muat Turun Fail & Kad Kongsi

- Eksport simpanan, gambar statistik karier dan kad baharu menggunakan kebenaran **muat turun** artifak (`downloads`). Di luar artifak, game menggunakan muat turun pelayar biasa.
- **Kad keputusan pilihan raya** (tab PRN/PRU → 🖼️ Simpan kad keputusan): gambar 1080×1080 dengan keputusan terakhir (menang/kalah, undi, majoriti).
- **Kad warisan**: gambar skor warisan dan gred.
- Fail: `game/kemudahan.js`.

### 6.4.10.28 Panduan Bertugas & Ciri Diperkenal Berperingkat

- Panduan permulaan kini terdiri daripada 6 **tugasan sebenar** yang disemak automatik: buka Kawasan, jalankan aktiviti DM, selesaikan aduan, lawati Parti, baca Berita, tekan Minggu Seterusnya. Setiap tugasan ada butang "Pergi ke sana" dan memberi +0.5 pengaruh; tamat panduan memberi RM5,000 dan +2 pengaruh.
- **Ciri baharu** diperkenalkan satu demi satu (minggu 2, 4, 6, 8, 12, 16, dan apabila menjadi wakil rakyat) melalui kad "🔓 Ciri baharu untuk dicuba". Tiada ciri dikunci; ia hanya diperkenalkan. Hanya untuk permainan baharu.

### 6.4.10.29 Cabaran Senario, Skor Warisan & Papan Pendahulu

- **Cabaran berobjektif** (dipilih dalam "Cara bermula"): Rampas kerusi (5 tahun, RM100k), Politik bersih (Exco/MB/Menteri dalam 8 tahun, integriti ≥70), Dari bawah (RM1 juta + pengaruh 50 dalam 4 tahun, mula RM20k), Pulihkan kubu (sokongan purata 55% dalam setahun selepas semua DM −12). Kad kemajuan di Utama; berjaya: RM50,000 + 5 pengaruh.
- **Skor warisan** (Saya → Kerjaya+): pecahan mata bagi jawatan tertinggi pernah disandang (kekal walaupun hilang jawatan), rekod pilihan raya, pengaruh, integriti, projek siap, pencapaian, tempoh berkhidmat dan cabaran. Gred S/A/B/C/D dengan gelaran. Skor ini juga digunakan semasa bersara/meninggal dunia.
- **10 pencapaian baharu** (menang 3 pilihan raya, majoriti 5,000, menang tipis, bangkit selepas kalah, 5 dan 10 tahun, 10,000 ahli, panduan selesai, cabaran berjaya, warisan gred A).
- **Papan pendahulu**: 20 skor warisan tertinggi semua pemain (db kongsi `papan/<id>`; semua yang log masuk boleh baca, setiap akaun menulis entrinya sendiri). Hanya nama watak, parti, kerusi dan skor dihantar. Akaun lihat sahaja boleh melihat tetapi tidak menghantar.
- Prestasi: semua data DM dikekalkan (tekan Parlimen → semua DM; Jelajah 1 Malaysia → semua DM). Bundle artifak boleh dimampatkan dengan `ESBUILD=... ./bina-artifak.sh`.
- Fail: `game/lanjutan.js`.

### 6.4.10.30 Respons Sepadan dengan Isi Berita & Isu

- Pilihan respons berita kini ditentukan oleh **isi** berita, bukan jenis sahaja. Contoh: cabaran debat → Terima cabaran / Balas dengan fakta / Tolak dengan baik; aduan perkhidmatan (jalan, sampah, air) → Turun padang / Desak PBT / Jelaskan tindakan; berita baik kerajaan → Alu-alukan / Pastikan rakyat dapat manfaat; skandal parti sendiri lain daripada skandal lawan; bencana tanpa mangsa (amaran, jerebu, kemarau) → Sebar amaran / Bersiap siaga.
- Isu automatik (isu pintar) kini ada **tindakan utama khusus** ikut isu (harga naik → agih bantuan barang keperluan; jeti usang → baiki jeti; pecah rumah → CCTV & rondaan; wakil baharu → jelajah kenal wakil, dan lain-lain) menggantikan "Turun padang & selesaikan segera" untuk semua isu.
- Fail: `game/berita.js` (`kunciRespon`), `game/isupintar.js` (`TINDAKAN_ISU`).

### 6.4.10.31 Aset Parti di Kawasan (29 aset)

Parti → 🏢 Ahli & Aset. Setiap aset boleh dinaik taraf hingga tahap 3, dibayar dengan duit sendiri atau tabung parti, dan boleh dijual semula pada 50% kos. Kesan dikira bagi setiap tahap:
- **🏢 Bangunan & premis**: pejabat perhubungan, markas cawangan, bilik gerakan pilihan raya, rumah transit petugas, balai raya komuniti.
- **🚩 Jentera & logistik**: pusat latihan jentera, kenderaan kempen, bas parti, bot jentera, skuad motosikal, pentas & siaraya ceramah, set khemah & PA.
- **📡 Media & teknologi**: studio media & podcast, lori skrin LED, dron, pusat data pengundi, pusat panggilan, radio komuniti dalam talian.
- **🤝 Khidmat komuniti**: pusat khidmat & aduan, van jenazah & ambulans, lori bantuan bencana, gudang bekalan, klinik komuniti, pusat tuisyen percuma, gelanggang futsal.
- **💰 Menjana pendapatan**: dewan serba guna, warung/kafe, taska & tadika, kedai cenderamata. Pendapatan masuk ke tabung parti, atau ke wang sendiri jika tiada tabung.
- Kesan: bonus jentera semasa mengundi (jumlah maksimum +4), dan kesan bulanan pada sokongan, pengaruh, tular, kepuasan ahli dan ahli baharu. Kos selenggara dibayar setiap bulan.
- Fail: `game/masyarakat.js` (`ASET_PARTI`, `asetBulanan`, `kadAsetParti`).

### 6.4.10.32 Pembetulan Sokongan DM vs Ramalan

- **DM luar (Jelajah)**: sokongan DM = ramalan kerusi tanpa kesan kempen + pelarasan kaum DM + kesan kempen di DM itu sahaja. Dahulu purata kempen kerusi ditolak, jadi DM nampak turun apabila DM lain dikempen, sedangkan ramalan kerusi naik.
- Had kesan kempen setiap DM (60) kini juga mengehadkan sumbangannya kepada ramalan kerusi. Menekan DM yang sudah di had tidak menambah apa-apa, dan log memaklumkan supaya memilih DM lain.
- **DM sendiri**: had atas bonus kini cukup untuk mencapai 100% (bawah kekal −65), dikenakan serta-merta. DM berasas rendah tidak lagi tersekat pada asas+65 (cth. 85%), dan tiada lonjakan yang jatuh pada hujung minggu. Log menunjukkan kenaikan sebenar, atau "sudah di tahap maksimum" pada 100%.
- Susutan bulanan ~4% (rakyat cepat lupa) kekal seperti reka bentuk asal.

### 6.4.10.33 Had Belanja SPR Dinaikkan

- Had belanja kempen SPR kini **RM300,000** bagi kerusi DUN dan **RM500,000** bagi kerusi Parlimen (dahulu RM100k / RM200k).
- Jika pemain bertanding **dua kerusi** (ada kerusi kedua), had digabungkan menjadi **RM1,000,000**.
- Belanja melebihi had masih boleh dilaporkan lawan (50% peluang, integriti −2).

### 6.4.10.34 Mesyuarat Gabungan Terbatal Selepas Keluar/Ditendang

- Jika parti pemain bukan lagi komponen gabungan (ditendang, keluar, rakan komponen lain keluar sehingga tinggal seorang, atau gabungan bubar), Mesyuarat Majlis Presiden yang belum selesai **dibatalkan secara automatik**.
- Mesyuarat itu tidak lagi muncul sebagai "perkara penting" dan tidak menyekat minggu seterusnya.
- Mesyuarat kini merekod gabungan asalnya (`g`); jika pemain berpindah ke gabungan lain, mesyuarat gabungan lama juga dibatalkan.

### 6.4.10.35 Kerusi Ikut Parti Apabila Bertukar Gabungan

- Apabila parti keluar, ditendang atau menyertai gabungan lain, kerusi Parlimen dan DUN yang dipegang wakilnya **turut berpindah** ke blok baru parti itu (cth. PAS keluar PN → kerusi PAS dikira "PAS", bukan lagi "PN").
- Bilangan kerusi yang berpindah = bahagian parti dalam blok asal (ikut kekuatan & kaum setiap kerusi, sama seperti agihan Dewan); kerusi pemain sendiri (dan kerusi kedua yang dimenangi) sentiasa ikut parti pemain.
- Rekod pindah ditanda `kerusi: true` supaya kerusi tidak dikira dua kali dalam agihan Dewan.
- Simpanan lama dimigrasi sekali secara automatik (log "🪑 … kerusi dikemas kini").
- Pembentukan kerajaan & majoriti menggunakan kiraan kerusi baharu ini.

### 6.4.10.36 Berita Susulan & Respons Lebih Tepat

- **Susulan tidak lagi bersarang**: tajuk susulan sentiasa merujuk berita ASAL (`akar`), bukan tajuk susulan sebelumnya ("Susulan: respons … terhadap 'Susulan: …'" dibuang).
- **Susulan positif** (respons diterima baik) kini hanya laporan maklum balas: kesan kecil terus (pengaruh +0.2, sokongan +0.03 bagi isu/kritik), **tiada respons diperlukan** dan tidak masuk senarai perkara penting.
- **Susulan negatif** hanya berlaku jika respons memakan diri, atau (35%) bagi berita kritik/isu. Berita pujian tidak lagi "dipertikai"; lawan hanya boleh menyindir jika respons memakan diri. Tajuk menyebut langkah yang dipilih.
  - Pilihan respons susulan berbeza (`susulKritik`): bentang bukti & dokumen, bawa media ke lapangan (RM2,000), tutup isu. Tempoh respons 1 minggu; diam separuh penalti.
- **Berita berulang** (tajuk sama dalam 3 minggu, cth. laporan had belanja SPR setiap kali berbelanja) tidak dijana lagi.
- Jenis berita "baik"/"buruk" daripada modul lain dipeta ke jenis sebenar (puji/kritik/isu); cth. "Lawatan ke Singapura kukuhkan hubungan" kini menggunakan respons pujian (rendah diri, kreditkan pasukan, kongsi) dan bukan "kritik pihak bertanggungjawab".
- Set respons baharu `kritikSPR` bagi dakwaan langgar had belanja: serah akaun kepada SPR, nafi & perincikan, ancam saman fitnah.
- Agenda mesyuarat gabungan "Laporan media" tidak lagi mengambil berita susulan dan memotong tajuk dengan kemas.
- Paparan kesan mesyuarat: pengaruh/viral/integriti dipapar sebagai mata (cth. "pengaruh +0.3"), bukan "+30%"; sokongan kaum sama rata dipapar "sokongan semua kaum +0.15%".

### 6.4.10.37 Ayat Penuh (Tiada Pemotongan)

- Tajuk berita, berita susulan, log respons, senarai perkara penting, agenda "Laporan media", notis aduan dan senarai DM lemah kini dipapar **penuh** tanpa dipotong ("…").
- Nama pemain dan jawatan di header boleh berbalut ke baris kedua (tidak lagi dipotong).

### 6.4.10.38 Mandat Runding Gabungan (Presiden & Ahli Jawatankuasa Pusat)

- Rundingan **menyertai** gabungan atau **menubuhkan** gabungan baharu tidak lagi terhad kepada Presiden. Presiden, pemegang jawatan pusat (mana-mana sayap) dan ahli jawatankuasa pusat lantikan layak mencadangkan.
- Setiap cadangan mesti **dibawa ke Mesyuarat Pimpinan Pusat parti dahulu** (RM2,000). Mesyuarat bersidang minggu berikutnya: pemain membentang & mengundi (tab Parti → Gabungan / Mesyuarat; turut masuk senarai perkara penting).
  - Peluang lulus: Presiden 90%; lain-lain 25% + pengaruh×0.4% + kemahiran rundingan & pidato + 10% jika jawatan sayap induk + keserasian gabungan sasaran (10–90%).
  - Lulus: mandat berunding 8 minggu (pengaruh +1). Ditolak: pengaruh −0.5; boleh cadang semula.
- Dengan mandat, pemain berunding seperti biasa: menyertai (RM5,000; komponen gabungan mengundi) atau menubuhkan gabungan (RM20,000; setiap parti diajak memutuskan sendiri). Mandat digunakan sekali.
- Butang menunjukkan "📋 Cadang …" sebelum ada mandat dan "🤝 Runding …" selepas mandat diberi. State: `S.cadGab`.

### 6.4.10.39 Gaji Ikut Kerjaya, Susut Pengaruh & Bulan Seterusnya
- **Gaji asas mingguan ikut kerjaya sebelum politik** (dipilih semasa pendaftaran), menggantikan RM20,000 untuk semua: Tiada / Aktivis RM5,000, Guru RM5,500, Ustaz/ustazah RM6,000, Anak ahli politik RM6,500, Usahawan RM7,000, Doktor RM7,500, Peguam RM8,000 (minimum RM5k, maksimum RM8k). Kadar dipaparkan pada pilihan kerjaya di borang pendaftaran.
- **Susut pengaruh:** apabila pengaruh melebihi 70, 4% daripada lebihan hilang setiap minggu (98 → susut ~1.1 seminggu); susut ini tidak menjatuhkan pengaruh bawah 70.
- **Butang Bulan Seterusnya** menggantikan Minggu Seterusnya. Satu tekan memajukan masa ke minggu pertama bulan depan (4 atau 5 minggu); simulasi tetap dikira minggu demi minggu. Lihat 6.4.10.40 untuk peraturan masalah terkumpul. Mod 2 pemain bertukar giliran sekali selepas setiap langkau.
- Kekerapan kritik komponen gabungan **tidak diubah** (keputusan pemilik).

### 6.4.10.40 Masalah Terkumpul Bulanan & Tempoh 3 Bulan
- **Bulan Seterusnya tidak berhenti di tengah bulan** kerana isu, aduan, berita, respons komponen, peristiwa atau notis. Semua yang berlaku sepanjang bulan terkumpul dan dipapar pada **awal bulan** dalam kad "📅 Masalah awal bulan" (senarai penuh, disusun ikut tempoh paling hampir tamat; tekan untuk terus ke tab berkaitan). Notis lain (maklum balas agensi dan sebagainya) turut kekal untuk dibaca.
- Bulan Seterusnya hanya disekat oleh **keputusan rasmi**: mesyuarat parti/gabungan, AGM/usul, pemilihan parti, tawaran lantikan, Muktamar, cadangan Mesyuarat Pimpinan, rundingan kerajaan dan semakan projek. Kebanyakannya dijadual mengikut bulan, jadi muncul pada awal bulan.
- **Setiap masalah diberi tempoh 3 bulan (13 minggu)**: isu semasa, aduan & permohonan rakyat (termasuk aduan susulan dan projek terbengkalai), berita ⭐ perlu respons, berita susulan, respons komponen gabungan dan peristiwa pilihan.
- **Tiada maklum balas dalam 3 bulan**: kesan sedia ada kekal (sokongan DM/kaum turun, tular) **ditambah pengaruh turun**: isu −1.5, aduan tular −1.5, permohonan −1, berita −1, respons komponen −1, peristiwa −1.5.
- Had serentak dinaikkan: isu 10 (sebelum ini 2), aduan 40 (12), peristiwa aktif 6 (2).
- Auto-urus aduan kini **lalai RM0** (dimatikan); pemain menyelesaikan masalah sendiri, boleh dihidupkan semula dengan bajet.
- Simpanan lama dimigrasi sekali (`migrasiTempohMasalah`): masalah sedia ada dilanjutkan kepada tempoh 3 bulan.
- Ujian t137: 6 bulan berturut-turut, setiap tekan tepat ke minggu pertama bulan depan (4–5 minggu), ringkasan masalah muncul, penalti selepas 3 bulan dikenakan.

### 6.4.10.41 Tarikh Bulan & Tahun, Ringkasan Bulan Lepas
- Header menunjukkan **bulan dan tahun** sahaja, contohnya "Januari 2027", "Februari 2027" (sebelum ini "Minggu 1 · 4 Jan 2027"). Menu simpanan dan mesej selepas Bulan Seterusnya juga guna format ini.
- Kad tab Utama "📊 Minggu lepas" kini **"📊 Bulan lepas"**: perubahan sokongan, wang, pengaruh, masalah baharu dan peristiwa penting sepanjang sebulan, bukan minggu terakhir sahaja.
- Ujian t138.

### 6.4.10.42 Lejar Wang Tunggal (P0.1, `akaun.js`)
- Semua perubahan wang pemain melalui `ubahWang(jumlah, keterangan, sumber)` atau `tetapkanWang(n)`. Gaji, potongan parti, bisnes, denda SPRM, isu, pegawai, harta dan lain-lain modul telah dialihkan.
- Lejar menyimpan 500 transaksi terakhir dan ringkasan bulanan 24 bulan (`S.lejarBulan`) ikut perkara. Kategori diambil daripada ayat pertama keterangan tanpa memotong teks.
- `selarasLejar()` dipanggil setiap kali simpan: jika baki berubah tanpa rekod, entri "Pelarasan baki (perubahan yang tidak direkod)" ditambah supaya jumlah lejar sentiasa sama dengan perubahan baki.
- Tab Kewangan menambah "📊 Lejar 12 bulan ikut perkara". Senarai kos tetap kini merangkumi kos sara hidup, kos operasi politik dan derma wajib.
- Ujian t139: 104 minggu dengan pengesan kebocoran; tiada perubahan wang tanpa rekod.

### 6.4.10.43 Kos Operasi Politik (P0.2, `sistem.js`)
- Kos bulanan baharu `kosOperasiPolitik()`: RM1,500 asas, tambah RM2,500 bagi setiap jawatan parti, RM10,000 bagi wakil rakyat, RM8,000 bagi Exco atau anggota kabinet dan RM15,000 bagi MB atau PM, didarab faktor kesukaran.
- Jika wang tidak cukup, pemain membayar setakat yang ada dan sokongan serta pengaruh turun sedikit.
- Dapatan audit: pencen jawatan kerajaan (gaji pokok × bilangan penggal, dibayar setiap minggu) menjadi sumber wang terbesar bagi pemain yang lama memegang jawatan kerajaan (kira-kira RM1.5 juta setahun). Peraturan ini belum diubah dan menunggu keputusan pemilik.

### 6.4.10.44 Pengesan Invarian (P0.3, `invarian.js`)
- `semakInvarian()` berjalan selepas setiap minggu dan semasa memuatkan simpanan: membaiki NaN dan nilai pecahan wang, julat pengaruh, integriti, tular, jentera dan SPRM, panjang tatasusunan sokongan, tabung, peruntukan dan bilangan aduan.
- Amaran direkod (tanpa membaiki) bagi keadaan yang tidak konsisten: parti hilang, jawatan parti bagi calon bebas, MB tanpa Exco, Exco bukan ADUN dan anggota kabinet bukan Ahli Parlimen.
- Tetapan → "Kesihatan data" memaparkan 40 rekod terakhir. Ujian t140: 156 minggu dan kerosakan sengaja dibaiki.

### 6.4.10.45 Panel "Kenapa berubah?" (P1, `sebab.js`)
- Setiap perubahan pengaruh, integriti, tular dan sokongan DM direkod bersama puncanya (`S.sebab`, 14 minggu). Punca diambil daripada label eksplisit (`denganPunca`) atau nama fungsi pembalut (`nama__fail`).
- Kad "📊 Bulan lepas" ada butang "❓ Kenapa berubah?" dengan pilihan 1 minggu, 1 bulan dan 3 bulan. Baki sokongan yang tidak dapat dijelaskan dipapar sebagai "Sentimen umum, demografi dan had sokongan". Pecahan wang diambil daripada lejar. Ujian t141.

### 6.4.10.46 RNG Berbenih (P1, `rng.js`)
- `Math.random` digantikan penjana mulberry32 yang disimpan dalam simpanan (`S._rng`, `S.benih`). Benih dan tindakan yang sama menghasilkan keadaan akhir yang sama, termasuk selepas simpan dan muat.
- Benih boleh ditetapkan melalui `?benih=` atau `BENIH_UJIAN`. Tetapan memaparkan benih semasa. Ujian t142.

### 6.4.10.47 Log Faktor Pilihan Raya (P1, `faktorpru.js`)
- Selepas keputusan, peratus undi dipecahkan kepada faktor: sokongan parti, kaum, kerja di kawasan, jentera, tular, kemahiran, integriti, calon NPC dan "faktor hari mengundi". Faktor yang lebih besar daripada majoriti ditanda sebagai penentu.
- Pecahan dipapar dalam modal keputusan, disimpan 10 pilihan raya terakhir dan boleh dibuka dari panel "Kenapa berubah?". Ujian t143.

### 6.4.10.48 AI Lawan Bermatlamat dan Kesan Tertunda (P2, `ailawan.js`, `kesantertunda.js`)
- Dua gabungan lawan utama mempunyai dana, matlamat dan memori. Tujuh tindakan (turun padang, serangan media, dedah integriti, tunggang aduan, ceramah, perkukuh kubu, kumpul dana) diberi skor utiliti ikut keadaan pemain, dan setiap tindakan direkod dengan kod sebab, contohnya `EKSPLOITASI_ADUAN`.
- Pemain boleh menangkis serangan dalam 4 minggu (kos wang, 60% kesan dipulihkan). Lawan mengingati tangkisan dan kejayaan.
- Barisan kesan tertunda (`S.kesanT`): penilaian rakyat 4 minggu selepas menjawab isu, hasil aduan selepas 4 minggu, jemputan balas rumah terbuka, dan naratif serangan yang berlarutan 3 minggu (batal jika ditangkis). Ujian t144 dan t145.

### 6.4.10.49 Memori Politik (P2, `memori.js`)
- Pimpinan parti, pengundi, setiap rakan komponen dan setiap gabungan lawan mengingati tindakan pemain (`S.memori`): masalah dibiarkan, aduan diselesaikan, isu dijawab, sumbangan kepada parti, manifesto bercanggah, respons kepada komponen, tangkisan serangan, keputusan pilihan raya dan tukar parti.
- Kepercayaan (−100 hingga 100) susut 0.5% seminggu; peristiwa besar ditanda kekal. Kesan: hanyutan pengaruh dan sokongan, hubungan komponen, dan dendam lawan yang menaikkan skor serangan hingga 30%.
- Sebulan sekali, pihak yang kepercayaannya kuat menyebut semula ingatan mereka dalam log. Kad "🧠 Memori politik" dalam tab Parti. Ujian t146.

### 6.4.10.50 Garis Masa, Senario, Laluan Kerjaya dan Legasi (P3)
- **Garis masa kerjaya** (`garismasa.js`): peristiwa penting direkod kekal (400 entri), dikelaskan kepada pilihan raya, jawatan, parti, krisis, pencapaian, peribadi dan lain-lain. Perubahan jawatan dikesan setiap minggu. Tapis ikut jenis dan tahun, dan "Buka rekod" memaparkan punca perubahan, log dan berita minggu itu atau pecahan faktor PRU. Ujian t147.
- **Senario tambahan** (`senario2.js`): kerajaan majoriti tipis (kekalkan kerajaan 2 tahun), selepas perpecahan parti (pengaruh 45 dan sokongan 50% dalam 3 tahun) dan krisis ekonomi (indeks ekonomi 55 dengan sokongan 45% dalam 3 tahun). Setiap senario ada tekanan berterusan pada bulan-bulan awal. Kini 12 senario. Ujian t148.
- **Laluan kerjaya bercabang** (`laluan.js`): wakil rakyat, strategis parti, tokoh masyarakat dan ahli perniagaan politik. Setiap laluan ada kelebihan mingguan, risiko dan 4 sasaran kerjaya berganjaran. Tukar laluan sekali setahun dengan kos pengaruh. Ujian t149.
- **Legasi rentas generasi** (`legasi.js`): rekod legasi disimpan berasingan (`kerusi_legasi`, 10 generasi). Selepas bersara atau meninggal dunia, pemain boleh mula sebagai pewaris di kawasan dan parti yang sama dengan bonus (pengaruh, harta pusaka 30%, kepercayaan, rangkaian, nostalgia) dan risiko (skandal lama, pemerhatian SPRM, dendam lawan, tuduhan dinasti). Kad salasilah politik. Ujian t150.

### 6.4.10.51 Puak, Reputasi Media, Daftar Lobi dan Pusat Keputusan (`sistemtambahan.js`)
- **Puak dalaman parti**: tiga puak (Tradisionalis, Pembaharuan, Pragmatis) dengan pemimpin, agenda, kuasa dan kesetiaan. Pemain boleh menyertai puak, berjumpa pemimpin puak dan mendamaikan konflik. Konflik tinggi mencetuskan pertikaian bulanan.
- **Reputasi media**: kredibiliti mengikut integriti dan cara menjawab isu. Berita palsu muncul secara berkala dan perlu pembetulan fakta dalam 4 minggu. Kad memaparkan jurang antara persepsi umum dan anggaran prestasi sebenar.
- **Daftar lobi telus**: syarikat rekaan memohon pertemuan. Pilihan: jumpa dan rekod secara telus, tolak, atau jumpa secara tertutup. Pertemuan tertutup memberi wang tetapi menjejaskan integriti, menaikkan risiko SPRM dan boleh didedahkan media beberapa bulan kemudian.
- **Pusat keputusan tunggal**: kad di tab Utama menyenaraikan semua perkara yang menunggu keputusan (isu, aduan, berita, komponen, peristiwa, serangan lawan, lobi, berita palsu, konflik puak dan pilihan laluan kerjaya) ikut tarikh tamat. Ujian t151.

### 6.4.10.52 Gaji, Elaun, Kos dan Pencen Bulanan
- **Semua kadar ialah kadar bulanan** dan dibayar penuh **sebulan sekali** pada minggu pertama bulan baru: gaji asas ikut kerjaya (RM5,000 hingga RM8,000), gaji jawatan kerajaan, elaun parti, elaun gabungan, elaun GLC, pencen, pulangan laluan niaga (RM1,500 hingga RM8,000) dan pendapatan sampingan (perniagaan dan derma penyokong yang dikumpul setiap minggu). Tiada lagi bayaran gaji mingguan.
- **Pembetulan:** `S.exco = []` tidak lagi menerima gaji Exco; kerusi kedua kekal menerima gaji wakil rakyatnya; bilangan jawatan parti untuk kos operasi dan derma wajib kini mengira setiap jawatan sekali sahaja (termasuk lantikan) melalui `elaunPartiPecahan()`; kos operasi MB atau PM ialah +RM15,000 sahaja, Exco atau Menteri lain +RM8,000.
- **Pencen (Kaedah A):** satu rekod bagi setiap jawatan. Kadar = 50% + 10% × penggal (60% penggal pertama, 70% kedua, dan seterusnya tanpa had). Pencen bulanan = gaji pokok × kadar. Mula selepas jawatan tamat (proses 4 minggu) dan dibayar setiap awal bulan. Kembali ke jawatan yang sama menangguhkan pencen dan menambah penggal. Contoh: ADUN 3 penggal (RM15,200) + MP 2 penggal (RM21,000) + Senator 1 penggal (RM13,500) = RM49,700 sebulan.
- **Simpanan lama:** `migrasiPencen()` menggabungkan rekod Exco ikut portfolio (`exco|nid|portfolio`) dan Menteri ikut kementerian (`kab|jaw|kementerian`) kepada satu rekod (`exco|nid`, `kab|jaw`) dengan bilangan penggal tertinggi.
- **Ujian:** t152 merangkumi 12 senario wajib (kerjaya biasa, ADUN, ADUN + Exco, MB, MP + Menteri, beberapa jawatan parti, CEO GLC, bersara selepas 1 dan 5 penggal, pencen ADUN + MP + Senator, kembali ke jawatan dan simpanan lama).

### 6.4.10.53 Peta Geografi Sebenar (`petageo.js`, `data/peta/`)
- **Sumber sempadan:** geodata terbuka Jabatan Perangkaan Malaysia (DOSM) di github.com/dosm-malaysia/data-open (`datasets/geodata`: `electoral_0_parlimen`, `electoral_1_dun`, `administrative_1_state`), Lesen Data Terbuka DOSM. Atribusi dipaparkan di bawah peta, dan peta dilabel sebagai bukan peta rasmi.
- **Penjanaan:** `game/alat/bina_peta.py` meringkaskan sempadan dengan mapshaper (Visvalingam, topologi dikekalkan supaya tiada celah antara kawasan), mengunjur ke piksel, dan menulis laluan SVG ke `data/peta/malaysia.js` (222 Parlimen + garis negeri, ~43 KB) serta `data/peta/<negeri>.js` (Parlimen + DUN perincian tinggi). Borneo dirapatkan ke Semenanjung dalam peta seluruh negara.
- **Disiplin data (seksyen I dan 5.2 Panduan Induk):** geometri disimpan berasingan daripada keputusan dan data politik. Kunci geometri ialah kod SPR (P.001, N.01) dan dipadankan dengan kerusi game melalui negeri dan kod; semua 222 Parlimen dan semua DUN dalam data game sepadan. Peta negeri dimuat secara malas.
- **Paparan:** Kawasan → Peta Malaysia, atau Pilihan Raya → Peta Malaysia (mod Kerusi semasa atau Ramalan). Pilih negeri, lapisan Parlimen atau DUN, dan mod warna (parti menang, saiz majoriti, kerajaan/pembangkang, sokongan gabungan pemain). Carian nama atau kod kawasan. Ketik kawasan untuk panel butiran (pemenang, majoriti, pecahan undi, pemilih, pautan ke Jelajah). Kerusi pemain ditanda dengan garis putus-putus. Petak kerusi lama kekal dalam bahagian lipat.

### 6.4.10.54 Penambahbaikan Antara Muka (`antaramuka.js`)
- **Kad Hari ini** menggantikan kad Pusat Keputusan di atas Utama: jawatan utama, tahap stamina, integriti, minggu ke PRN/PRU, bilangan perkara menunggu dan **satu tindakan utama** (perkara paling hampir tamat tempoh). Butang Buka masih membuka Pusat Keputusan penuh.
- **Kotak kesan standard** (kos, masa, risiko, kesan) dipaparkan sebelum tindakan besar: lompat parti dan reset permainan. Fungsi `sahkanTindakan()` dan `kotakKesan()` boleh digunakan oleh modul lain.
- **Skrin sentuh:** butang sekurang-kurangnya 40px (butang kecil 36px). Navigasi bawah dan bottom sheet telefon sedia ada dikekalkan.
- **Komputer lebar (≥1400px):** ruang kandungan 1,180px dan kad Utama dalam dua lajur; bar sisi sedia ada dikekalkan.
- **Gaji pegawai:** julat sedia ada RM1,000 hingga RM2,000 sebulan disahkan; butang "Naik gaji 10%" kini dihadkan pada RM2,000.
- **Ujian:** t153 (peta: padanan semua kawasan, mod, klik, carian, lapisan DUN) dan t154 (kad Hari ini, tindakan utama, kotak kesan, tiada limpahan mendatar, dua lajur komputer).

### 6.4.10.55 Lapan Kategori Induk Navigasi (`kategori.js`)
- **Bar navigasi bawah (telefon) dan bar sisi (komputer)** kini memaparkan lapan kategori induk mengikut seksyen U Panduan Induk: 🏠 Utama, 👤 Watak, 🏛️ Politik, 🗳️ Pilihan Raya, 🗺️ Kawasan, 🏢 Kerajaan, 💵 Ekonomi dan 🌏 Dunia. Kesemuanya sentiasa kelihatan; tab Kerajaan dan PRN/PRU tidak lagi disembunyikan.
- **Isi setiap kategori:** Utama (Ringkasan hari ini, Log aktiviti); Watak (Kemahiran, Kehidupan, Kerjaya & Legasi); Politik (semua halaman parti); Pilihan Raya (PRN/PRU, Peta Malaysia, Jelajah Malaysia); Kawasan (Kawasan Saya, Isu Semasa, Aduan & Permohonan, Projek, Masyarakat, Peta Malaysia); Kerajaan (Negeri, Persekutuan, Parlimen, DUN, Tadbir, Peruntukan & Gaji, Pegawai, Gelaran); Ekonomi (Kewangan, Harta & Aset, Perniagaan, Pelaburan, Pencen); Dunia (Berita, Media Sosial, Antarabangsa).
- **Cara kerja:** lapisan di atas tab sedia ada. `TAB` dan `SUBTAB` lama kekal, jadi semua pautan dalaman (pintasan, meter header, tindakan utama, Kegemaran) masih berfungsi dan kategori yang betul ditentukan secara automatik. Baris subnav setiap kategori menggabungkan halaman daripada beberapa tab; halaman tab lain dipaparkan sebagai pautan dalam baris yang sama. Subtab baharu yang belum dipetakan masuk ke kategori asal tabnya. Setiap kategori mengingat halaman terakhir yang dibuka.
- **Lencana:** Utama (perkara penting), Politik (perkara parti), Pilihan Raya (manifesto belum diumumkan semasa kempen), Kawasan (isu dan aduan), Kerajaan (rundingan), Dunia (berita tentang pemain yang belum dijawab).
- **Ujian:** t155 (lapan butang, setiap kategori membuka tab yang betul dan berisi, setiap butang subnav kekal dalam kategori, pautan lama, ingatan halaman terakhir, tiada label terpotong pada 360px).

### 6.4.10.56 Imbangan Ekonomi, Hutang Peribadi & Muflis (`muflis.js`, `sistem.js`, `harta.js`)
- **Masalah:** duit sendiri boleh jatuh negatif tanpa akibat, dan kos operasi politik dihadkan kepada baki yang ada. Pemain yang boros tidak pernah benar-benar muflis, bertentangan dengan kriteria pakej 2.2 Panduan Induk.
- **Kos operasi politik** kini dicaj penuh setiap bulan; kekurangan menjadi hutang peribadi (dahulu kekurangan diabaikan dan hanya sokongan diturunkan).
- **Lelongan harta:** aset yang ditarik balik kerana tunggakan ansuran 4 minggu dilelong pada 70% nilai. Baki pinjaman yang tidak tertampung kekal sebagai hutang; lebihan dikembalikan.
- **Hutang peribadi:** akaun negatif pada awal bulan dikenakan faedah tunggakan 1.5% sebulan. Bulan pertama: notis pemiutang. Bulan ketiga: notis tuntutan kebankrapan (sokongan dan tular menurun). Akaun yang kembali positif menamatkan tuntutan.
- **Muflis:** akaun negatif 6 bulan berturut-turut dengan hutang sekurang-kurangnya RM100,000 (ambang Akta Insolvensi 1967). Harta dijual Jabatan Insolvensi pada 70% nilai; baki hutang dipindahkan ke pentadbiran Jabatan Insolvensi; pemain hilang kelayakan sebagai wakil rakyat (kerusi dikosongkan, PRK), anggota kabinet, Senator, ahli majlis dan calon (Perkara 48 Perlembagaan Persekutuan dan peruntukan setara negeri); pengaruh −15, tular −10, sokongan semua DM menurun. Semasa muflis, separuh duit melebihi RM5,000 diambil setiap bulan untuk pemiutang dan pencalonan ditolak.
- **Pelepasan:** hutang dijelaskan sepenuhnya, atau automatik selepas 3 tahun (156 minggu).
- **Paparan:** kad amaran dalam Ekonomi → Kewangan menunjukkan hutang, bilangan bulan negatif, faedah bulan depan dan ambang kebankrapan; kad status muflis menunjukkan baki, jumlah dibayar dan tarikh pelepasan.
- **Audit 6 tahun (simulasi, gaji bulanan, 20 Dis 2026):** pemain pasif RM0.44 juta, pemain biasa yang menjalankan aktiviti DM sederhana RM0.75 juta (dalam sasaran RM0.5–1.5 juta), pemain boros tunai sekitar RM15 ribu, dan pemain boros yang membeli banglo dan kereta mewah secara pinjaman diisytiharkan muflis dalam tahun kedua (hutang sekitar RM121 ribu dibekukan) dan masih membayar caruman kepada Jabatan Insolvensi pada tahun keempat. Profil yang dipaksa menjadi Exco dari awal mencapai RM1.70 juta kerana pencen penggal pertama (kadar pencen keputusan pemilik, tidak diubah).
- **Ujian:** t156 (faedah hutang kecil, pemulihan, muflis pada bulan keenam sebagai ADUN dengan harta, kerusi dikosongkan, pencalonan ditolak, kad status, caruman dan pelepasan apabila hutang dijelaskan, pelepasan automatik, kad amaran negatif, baki pinjaman selepas lelongan).

### 6.4.10.57 Lantai Sokongan & Pembetulan Navigasi (`game.js`, `kategori.js`)
- **Lantai sokongan:** sokongan setiap DM tidak lagi boleh jatuh di bawah 60% daripada sokongan asas parti di DM itu (`LANTAI_SOK`). Pengabaian peribadi (isu dan aduan tidak dilayan, gerak lawan, berita buruk) hanya menghilangkan pengundi atas pagar, bukan penyokong tegar parti. Dahulu bonus negatif boleh mencecah −65 mata sehingga sokongan jatuh ke 2%. Audit pemain yang tidak berbuat apa-apa: sokongan purata kini stabil sekitar 27% selepas setahun (asas parti sekitar 45%), berbanding 10% sebelum ini dan 2% pada tahun kedua. Bonus positif dan penalti kecil tidak berubah.
- **Navigasi:** halaman DM dan Aduan (yang mempunyai butang Kembali) kini menyalakan kategori Kawasan, bukan Utama.
- **Teks rujukan menu:** lebih kurang 35 mesej, notis dan langkah panduan yang masih menyebut tab lama ("tab Parti", "tab Isu & Aduan", "tab Saya", "tab PRN", "tab Log") ditukar kepada nama menu induk baharu (contohnya "menu Politik → Mesyuarat", "menu Kawasan → Isu Semasa").
- **Ujian:** t155 (ditambah semakan DM dan Aduan) dan t157 (lantai tepat 60% asas, bonus positif dan penalti kecil tidak terjejas).

### 6.4.10.58 Denda Aduan Tidak Bertindih & Label Blok Selepas Keluar Gabungan (`ailawan.js`, `kesantertunda.js`, `gabdinamik.js`, `petageo.js`, `nasional.js`, `game.js`)

- **Denda aduan bertindih dikurangkan.** Aduan yang tidak dilayan sudah didenda melalui "Aduan rakyat tular". Sebelum ini, aduan yang sama turut ditunggang oleh setiap parti lawan setiap minggu, dan setiap tunggangan itu pula mencetuskan naratif susulan, jadi satu aduan dikira tiga kali. Kini gerak lawan "tunggang aduan" hanya boleh berlaku sekali dalam tempoh 8 minggu bagi semua lawan, dan gerak ini tidak lagi mencetuskan naratif susulan. Dalam simulasi pemain pasif selama setahun, kesan gerak ini turun daripada −9.0 kepada kira-kira −3.5 mata sokongan.
- **Nama blok di peta dan Jelajah ikut gabungan semasa.** Apabila sesebuah parti keluar daripada gabungan (contohnya PAS bergerak solo daripada PN), peratus undi pilihan raya lepas kini dipaparkan mengikut blok semasa melalui `undiBlokKini(u, k)`. Fungsi ini mengagihkan bahagian parti tersebut kepada blok barunya pada salinan data, tanpa mengubah keputusan asal dan tanpa kesan pakatan bertindih. Keputusan pilihan raya yang diadakan selepas pertukaran blok tidak disentuh.
- **Legenda peta** kini dibina daripada `blokLegenda()`, iaitu gabungan utama, gabungan baru dan blok solo yang wujud sekarang, dengan nama `namaBlok` (contohnya "PAS (solo)") dan warna `warnaBlok`.
- **Senarai kerusi di peta** hanya memaparkan peratus pemenang apabila pemenang itu memang mendahului undi selepas diagih ikut blok semasa, supaya tiada lagi paparan mengelirukan seperti "PN 17%".
- **Jelajah dan teks keputusan kawasan sendiri** menyatakan "dikira ikut gabungan semasa" apabila angka telah diagih semula.
- Ujian: `t158` (agihan tidak mengubah data asal, jumlah undi kekal, legenda dan Jelajah memaparkan blok baru, had tunggang aduan wujud).

## 7. Bantuan Musim & Sumber Dana

### 7.1 Jenis Bantuan Musim
| Musim | Contoh bantuan | Kumpulan sasaran utama |
|---|---|---|
| Ramadan & Aidilfitri | Hamper Raya, duit raya, bubur lambuk, juadah berbuka, baju raya anak yatim | Melayu/Muslim |
| Aidiladha | Agihan daging korban, sumbangan lembu korban | Melayu/Muslim |
| Tahun Baru Cina | Hamper CNY, angpau warga emas, sumbangan persatuan Cina | Cina |
| Deepavali | Hamper Deepavali, sumbangan kuil, duit kepada keluarga miskin | India |
| Thaipusam | Sumbangan air minuman/makanan kepada penganut, bantuan kuil | India |
| Krismas | Hamper Krismas, sumbangan gereja | Kristian |
| Musim persekolahan | Beg & baju sekolah, bantuan yuran | Keluarga B40 |
| Selepas banjir | Bakul makanan, tilam, bantuan tunai | Mangsa banjir |
| Hari Kebangsaan / Malaysia | Program komuniti, bendera, sukan rakyat | Semua |

- Pemain pilih **jenis bantuan, bilangan, kos seunit dan DM sasaran**.
- Bantuan kepada komuniti lain (contohnya ADUN Melayu beri hamper Deepavali) memberi **bonus sokongan rentas kaum**.
- Bantuan yang tidak sampai atau tidak cukup boleh **tular** dan menjejaskan sokongan.

### 7.2 Sumber Dana Ikut Status
| Status pemain | Dana yang boleh digunakan |
|---|---|
| **Pembangkang** (bukan Kerajaan) | Duit sendiri, tabung parti (terus jika pemain Ketua peringkat Kawasan atau lebih tinggi; jika tidak, perlu memohon dahulu, lihat 6.3.1), derma penaja |
| **Kerajaan Negeri** | Duit sendiri, tabung parti (ikut 6.3.1), **peruntukan ADUN kerajaan**, **dana Kerajaan Negeri** (melalui Exco atau agensi negeri) |
| **Kerajaan Pusat** | Duit sendiri, tabung parti (ikut 6.3.1), **peruntukan Ahli Parlimen kerajaan**, **dana Kerajaan Pusat** (melalui kementerian) |
| **Kerajaan di kedua-dua peringkat** | Semua sumber di atas |

- Dana kerajaan **hanya boleh diguna di peringkat parti pemain memerintah**.
  - Contoh: parti pemain memerintah Kedah tetapi menjadi pembangkang di Persekutuan. Pemain boleh guna dana Kerajaan Negeri, tetapi **tidak boleh** guna dana Kerajaan Pusat.
- Dana kerajaan diambil daripada **peruntukan belanjawan** (lihat Bahagian 8). Jika peruntukan habis, bantuan tidak boleh dibuat dari sumber itu.
- **Risiko:** menggunakan dana kerajaan dengan logo parti, atau mengagih hanya kepada penyokong sendiri, menaikkan risiko **teguran Laporan Audit Negara** dan **siasatan SPRM**, dan menurunkan integrity score.

---

## 8. Belanjawan

### 8.1 Belanjawan Negeri
- **Menteri Besar wajib membentangkan Belanjawan Negeri setiap tahun** dalam sidang DUN.
- **Cara penyediaan** (pemain pilih):
  1. **Buat sendiri**: MB menetapkan peruntukan setiap sektor.
  2. **Cadangan Exco**: setiap Exco menghantar cadangan ikut portfolio (contohnya pertanian, agama, perumahan, kebajikan, infrastruktur). MB boleh **terima, ubah atau tolak** setiap cadangan.
  3. **Gabungan** kedua-duanya.
- **Hasil negeri:** cukai tanah, premium tanah, hasil hutan, air, pelaburan negeri, dividen syarikat negeri dan **geran Persekutuan**.
- **Perbelanjaan:** mengurus (gaji kakitangan negeri) dan pembangunan (projek, bantuan, peruntukan ADUN dan bantuan musim).
- **Pengundian di DUN:** belanjawan perlu diluluskan oleh majoriti.
  - Jika **ditolak**, ia dianggap tanda hilang kepercayaan: krisis politik, kemungkinan undi tidak percaya, atau pembubaran DUN.
- **Kesan:** defisit atau lebihan, hutang negeri, kepuasan kumpulan pengundi ikut sektor yang dibantu, dan reaksi media.
- Jika pemain menjadi **Exco**, pemain menghantar cadangan untuk **setiap portfolio** yang dipegangnya. Cadangan itu boleh diterima atau ditolak MB.
- Senarai portfolio dalam belanjawan mengikut susunan portfolio yang ditetapkan MB (Bahagian 3.2).

### 8.2 Belanjawan Persekutuan
- **Dibentang oleh Menteri Kewangan setiap tahun** di Dewan Rakyat **dengan persetujuan Perdana Menteri**.
  - Perdana Menteri boleh juga memegang jawatan Menteri Kewangan sendiri, kerana PM boleh memegang lebih dari satu jawatan Menteri (Bahagian 3.1).
  - Senarai kementerian dalam belanjawan mengikut susunan kabinet yang ditetapkan PM.
- **Cara penyediaan:**
  1. **Dibuat sendiri** oleh Menteri Kewangan.
  2. **Cadangan Menteri-menteri**: setiap kementerian menghantar permohonan peruntukan dan dasar baru.
  3. **Gabungan** kedua-duanya.
  - Draf akhir mesti **diluluskan PM** sebelum dibentang. PM boleh minta pindaan.
- **Peranan pemain ikut jawatan:**
  - **Menteri Kewangan:** menyusun belanjawan dan merundingkannya dengan PM.
  - **Perdana Menteri:** meluluskan, meminda atau menolak draf.
  - **Menteri lain:** menghantar cadangan untuk setiap kementerian yang dipegangnya.
  - **Pembangkang:** membahas, mengundi menentang dan membentang **belanjawan alternatif** untuk mendapat sokongan rakyat.
- **Kandungan:** subsidi (minyak, elektrik, beras), bantuan tunai rakyat, gaji penjawat awam, projek pembangunan, peruntukan kepada negeri dan peruntukan Ahli Parlimen.
- **Pengundian di Dewan Rakyat:** peringkat dasar dan peringkat jawatankuasa.
  - Jika belanjawan **gagal diluluskan**, kerajaan dianggap hilang kepercayaan.
- **Kesan:** ekonomi negara (inflasi, ringgit, hutang negara), kepuasan rakyat, dan peruntukan yang diterima setiap negeri. Negeri pembangkang mungkin dapat peruntukan lebih kecil, dan ini membuka isu Persekutuan–Negeri.

---

## 9. Manifesto PRU & PRN

### 9.1 Manifesto Parti / Gabungan
- **Setiap PRU dan PRN, parti mesti mengeluarkan manifesto.**
- **Parti yang memutuskan kandungan manifesto:**
  - Jika pemain memegang **jawatan tertinggi** di peringkat berkaitan, contohnya Presiden (PRU) atau Pesuruhjaya/Pengerusi Negeri (PRN), atau pemain ialah pengasas parti sendiri, **pemain memutuskan** manifesto.
  - Jika tidak, pemain hanya boleh **menghantar cadangan**. Peluang cadangan diterima bergantung pada jawatan parti, kemahiran Rangkaian/Lobi dan hubungan dengan pimpinan.
- Untuk **gabungan**, parti-parti anggota berunding untuk **manifesto bersama**.
- Setiap janji ada **anggaran kos** dan **kumpulan sasaran**. Janji yang terlalu mahal boleh dikritik media sebagai "tidak realistik".

### 9.2 Manifesto Calon (Diri Sendiri)
- **Setiap calon wajib mempunyai manifesto sendiri** untuk kerusi DUN dan/atau Parlimen yang ditandingi.
- Kandungannya janji tempatan, contohnya baiki jalan X, bina dewan di DM Y, pusat tuisyen percuma, atau atasi banjir di kampung Z.
- Manifesto calon **tidak boleh bercanggah** dengan manifesto parti. Jika bercanggah, pemain boleh **dikenakan tindakan disiplin parti** dan dikritik lawan.

### 9.3 Penjejak Janji
- Jika menang, semua janji (parti dan calon) masuk ke **Penjejak Janji**.
- Janji yang ditunaikan menaikkan **kepercayaan rakyat**. Janji yang dimungkiri digunakan oleh lawan dalam pilihan raya akan datang.
- Janji kerajaan perlu dimasukkan dalam **belanjawan** (Bahagian 8) supaya dapat dilaksanakan.
- Pesaing AI juga mengeluarkan manifesto masing-masing, dan setiap kumpulan pengundi menilai janji yang relevan kepada mereka.

---

## 10. Features Teras Lain (dikekalkan dari versi 1)
- **Peta kawasan** ikut DM, dengan meter sokongan bagi setiap DM.
- **Tinjauan pendapat** dengan margin ralat.
- **Malam pilihan raya**: keputusan keluar satu DM demi satu.
- **Media sosial**: TikTok, Facebook dan grup WhatsApp, dengan viral meter.
- **Jentera parti**: PACA, petugas dan ketua cawangan.
- **Pesaing AI** dengan personaliti berbeza.
- **Etika & SPRM**: integrity score tersembunyi.
- **Pengakhiran berbeza:** negarawan, kalah, ditangkap, bankrap, atau "katak".

---

## 11. Keutamaan Pembinaan (Cadangan)
1. Data geografi sebenar untuk Kedah (Negeri → Parlimen → DUN → DM)
2. Sistem duit tanpa had masa + kalendar mingguan
3. Aduan rakyat + isu semasa rawak + bantuan musim & sumber dana
4. Sistem kemahiran boleh dilatih
5. Struktur parti + pemilihan 2 tahun + peraturan had jawatan + elaun
6. Dana parti + peraturan kelayakan guna dana
7. Jawatan kerajaan + peraturan negeri vs persekutuan
8. Pembentukan kabinet (PM) + agihan portfolio Exco (MB)
9. Belanjawan Negeri & Persekutuan
10. Tubuh parti baru + gabungan
11. PRU/PRN + manifesto + malam pengiraan undi + penjejak janji

---

## 12. Ringkasan Peraturan Yang Disahkan

| # | Peraturan | Bahagian |
|---|---|---|
| 1 | Nama DM, DUN, Parlimen, Negeri dan Parti mesti sama dengan yang sebenar | 1 |
| 2 | Pemain boleh tubuh parti baru | 1.1 |
| 3 | Tiada had masa; selagi ada duit, boleh buat apa sahaja | 2 |
| 4 | ADUN dan Ahli Parlimen boleh dipegang serentak | 3 |
| 5 | Exco/MB tidak boleh digabung dengan Menteri/Timbalan Menteri; kena pilih negeri atau persekutuan | 3 |
| 6 | PM tentukan bilangan kementerian, boleh pecah/gabung kementerian, dan boleh pegang lebih dari satu jawatan Menteri | 3.1 |
| 7 | Exco maksimum 10 (tidak termasuk MB); MB dan setiap Exco pegang lebih dari satu portfolio; semua portfolio mesti ada pemegang | 3.2 |
| 8 | Semua kemahiran boleh dilatih | 4 |
| 9 | Pemilihan parti setiap 2 tahun; gaji asas RM20,000 untuk semua, setiap jawatan parti dapat elaun tambahan | 6.1, 6.3 |
| 10 | Dana parti: Ketua peringkat Kawasan ke atas guna terus; yang lain mohon dahulu; Ketua hanya guna tabung unit sendiri | 6.3.1 |
| 11 | Satu jawatan bertanding bagi setiap peringkat; jawatan lantikan dikecualikan; Ketua sayap ex-officio dalam badan induk | 6.4 |
| 12 | Bantuan musim: pembangkang guna duit sendiri/parti; kerajaan boleh guna dana kerajaan di peringkat yang diperintah | 7 |
| 13 | MB bentang Belanjawan Negeri setiap tahun (buat sendiri atau cadangan Exco) | 8.1 |
| 14 | Menteri Kewangan bentang Belanjawan Persekutuan dengan persetujuan PM (buat sendiri atau cadangan Menteri) | 8.2 |
| 15 | Setiap PRU/PRN wajib ada manifesto parti (diputuskan parti) dan manifesto calon | 9 |
| 16 | Permulaan game: Parlimen dan semua DUN dibubarkan serentak; selepas itu kerajaan (PM / MB) boleh bubar hanya selepas 3 tahun, bubar automatik selepas 5 tahun | 13 |
| 17 | Semua pemain boleh turun berkempen / menjalankan program di mana-mana DM seluruh Malaysia; jawatan Pusat / Negeri menarik lebih ramai orang (kesan +30% / +15%) | 13 |
| 18 | Gabungan yang memenangi majoriti mudah kerusi mesti membentuk kerajaan | 13 |
| 21 | Tiada majoriti: gabungan kerusi terbanyak diberi giliran pertama mengajak gabungan lain; jika gagal, giliran gabungan kedua terbesar (sehingga 3 giliran, kemudian kerajaan minoriti). PM / MB kemudian dipilih dengan sokongan majoriti dalam gabungan kerajaan | 13 |
| 19 | Gaji pegawai peribadi RM1,000–RM2,000 sebulan (ikut jawatan & kecekapan) | 6.4 |
| 20 | Aduan termasuk permohonan rakyat (khemah berniaga, bantuan kewangan dan lain-lain): lulus, rujuk agensi atau tolak | 5 |

---

## 13. Pilihan Raya Nasional, Jelajah & Peta (✅ disahkan)

- **Pembubaran serentak:** game bermula dengan Parlimen dan semua 13 DUN dibubarkan serentak; hari mengundi 8 minggu dari mula.
- **Selepas itu:** setiap Dewan ada penggal sendiri. PM (Parlimen) atau MB / Ketua Menteri (DUN negeri sendiri) boleh menasihatkan pembubaran hanya selepas 3 tahun (156 minggu). Penggal tamat automatik pada 5 tahun. Kerajaan NPC mungkin bubar awal selepas 3 tahun; DUN kadang-kadang ikut bubar bersama Parlimen.
- **Simulasi kerusi:** semua 222 kerusi Parlimen dan 600 DUN diramal daripada keputusan lepas, ayunan nasional dan kempen pemain. Kerajaan dibentuk mengikut kerusi dimenangi (gabungan + rakan gabungan sehingga majoriti).
- **Tab Kawasan:** sub-tab Kawasan Saya, Jelajah Malaysia (pilih Negeri → Parlimen → DUN → DM; lihat ramalan undi dan sokongan setiap DM) dan Peta Malaysia (kekuatan parti seluruh negara, petak setiap kerusi, unjuran Dewan Rakyat dan DUN, status penggal).
- **Kempen luar kawasan:** semua pemain boleh turun ke mana-mana DM seluruh Malaysia. Aktiviti: ceramah RM3,000, ziarah RM1,200, gotong-royong RM2,500, agih barangan dapur RM5,000, program belia & sukan RM3,500, iklan media sosial setempat RM2,000 (termasuk perjalanan). Jawatan Pusat (+30%) / Negeri (+15%) menarik lebih ramai orang. Kesannya membantu parti di DUN dan Parlimen berkenaan.
- **Peta:** dua mod, "Kerusi semasa" (keputusan sebenar, asas kerajaan) dan "Ramalan hari ini". Negeri disusun ikut wilayah (Utara, Pantai Timur, Tengah, Selatan, Borneo) dalam kotak sama saiz.
- **Semakan kerajaan:** setiap minggu, jika satu gabungan memegang majoriti mudah kerusi tetapi tidak memimpin kerajaan, kerajaan dibentuk semula.

## 14. Lain-lain (✅ disahkan)
- Pilihan sumber dana (duit sendiri / parti / peruntukan) diingat selepas setiap tindakan.
- Bantuan musim memaparkan jumlah kos terus (contoh 100 unit = RM8,000) dengan butang pantas 10/50/100/500/1000 unit.
- **Rundingan pembentukan kerajaan:** jemputan diterima ikut keserasian gabungan (cth. PH–BN tinggi, PH–PN sangat rendah) dan kepentingan kerusi. Presiden parti / Pengerusi gabungan (Pusat), atau Ketua / Pengerusi negeri (DUN sendiri) membuat keputusan sendiri: ajak gabungan (RM20,000 Pusat / RM8,000 negeri setiap pelawaan), serah giliran, atau terima / tolak jemputan. Tempoh 2 minggu; selepas itu keputusan dibuat secara automatik.
- **Menu ☰** (penjuru atas kanan, juga di skrin mula): Simpan sekarang, 3 slot simpanan, eksport / import fail .json, reset permainan (dengan pengesahan), dan Tetapan (auto-simpan, tema cerah/gelap, saiz teks, kelajuan pengiraan undi, papar keputusan pilihan raya lain, sahkan sebelum minggu seterusnya).

## 15. Darjah Kebesaran & Gelaran (✅ disahkan)
- Darjah utama Persekutuan (PPN, AMN, KMN, JSM, PJN/PSD "Datuk", PSM "Tan Sri", SSM/SMN "Tun"), Wilayah Persekutuan (KMW, PMW "Datuk", SMW "Datuk Seri") dan setiap negeri (contoh: DPMS "Dato'", SSIS "Dato' Setia", SPMS "Dato' Seri" Selangor; DIMP/SIMP "Dato' Sri" Pahang; DCSM "Datuk Wira", DGSM "Datuk Seri" Melaka; PGDK "Datuk", SPDK "Datuk Seri Panglima" Sabah; PGBK "Datuk", DA "Datuk Amar", DP "Datuk Patinggi" Sarawak).
- Dikurnia sempena hari keputeraan Agong / Raja / Yang di-Pertua Negeri (bulan anggaran). Pemain layak daripada Persekutuan dan negeri sendiri (Wilayah bagi KL / Putrajaya / Labuan).
- Merit: jawatan (ADUN, Exco, MB, Menteri, TPM, PM, Presiden), pengaruh, tempoh berkhidmat, kemahiran Kebajikan & Rangkaian, integriti. Dikurnia satu demi satu, jarak minimum 2 tahun daripada pengurnia sama. Tun untuk PM / bekas PM.
- Gelaran tertinggi dipapar di hadapan nama (cth. "Dato' Seri Ahmad"). Pengaruh dan sokongan naik apabila dianugerahkan. Boleh ditarik balik jika disiasat SPRM ketika integriti sangat rendah.
- **Program serentak semua DM:** dalam Peta sokongan (Kawasan Saya dan Jelajah Malaysia) ada pilihan "🌐 Semua DM": aktiviti dijalankan di kesemua DM kerusi itu sekali gus dengan satu bayaran berdiskaun (Kawasan Saya 60%; Jelajah Malaysia 99%).
- **Aktiviti DM sendiri (tab DM):** ceramah RM1,500, ziarah RM600, gotong-royong RM1,200, agih barangan dapur RM2,500, program belia & sukan RM1,800 (peluang rekrut jentera), klinik kesihatan percuma RM3,000, kelas tuisyen percuma RM2,000, kenduri rakyat RM4,000, jualan murah / pasar tani RM2,200, sesi dialog / town hall RM800 (viral naik). Setiap aktiviti dibantu kemahiran berkaitan; ulangan aktiviti sama di DM sama kurang berkesan; kesan +30% bagi calon dalam tempoh kempen. Semua boleh dijalankan serentak di semua DM (Kawasan Saya).
- **Yuran ahli:** pendaftaran RM10,000 sekali bayar setiap ahli baru; yuran bulanan RM1,000 setiap ahli (dikutip setiap awal bulan); yuran tahunan RM5,000 setiap ahli (dikutip setiap Januari). Semua yuran dibahagi 60% badan induk / pusat dan 40% sayap. Kempen ahli (RM1,000) membawa sekurang-kurangnya 100 ahli baru.
- **Program serentak:** kos hanya 40% daripada jumlah kos biasa semua DM (diskaun 60%).
- **Skop Jelajah:** 🇲🇾 Seluruh Malaysia, 🏛️ Negeri, Parlimen atau DUN. Skop luas memaparkan ramalan kerusi Parlimen & DUN, kerusi paling sengit untuk gabungan pemain, dan program serentak di semua DM dalam skop (cth. ~7,700 DM seluruh Malaysia), kawasan sendiri dikecualikan. Semua program serentak Jelajah (negara, negeri, Parlimen, DUN) diberi **diskaun 99%** (bayar 1% sahaja).

- **Kumpul dana parti (tambahan, `dana.js`):** 10 aktiviti lagi: larian amal, konsert amal, bazar, golf amal korporat (Rangkaian tahap 2), kutipan dalam talian, cabutan bertuah ahli, rayuan sumbangan ahli, lelongan amal, rumah terbuka, kutipan diaspora. Setiap satu ada kos, tempoh bertenang dan hasil ikut ahli, pengaruh, sokongan, tular dan kemahiran.
- **Pelaburan parti:** koperasi (RM100k, ~18%/thn), bangunan pejabat (RM500k, ~12%), syarikat media (RM250k, ~20%), ladang (RM300k, ~16%), dewan serbaguna (RM150k, ~14%). Pulangan masuk tabung parti setiap minggu (turun naik ikut risiko); boleh dijual semula pada 80%–110% modal.
- **Program Parti (sub-tab baru):** 12 program anjuran parti: ceramah perdana, kursus kader, latihan jentera & PACA, karnival belia, program wanita, kebajikan asnaf, misi bantuan banjir, klinik bergerak, forum dasar, kempen media sosial, konvensyen parti, program keagamaan. Bayar dengan tabung parti atau sumber lain; butang "jalankan semua program yang sedia" sekali gus.
- **Gaji & peruntukan (Dis 2026, semakan):** gaji asas kekal RM20,000 seminggu; semua elaun jawatan dan semua peruntukan/dana tahunan dikurangkan separuh daripada kenaikan sebelumnya.
- **Gabungan dinamik (`gabdinamik.js`):** parti komponen boleh disingkirkan atau parti lain dijemput dengan undi majoriti parti komponen (setiap parti satu undi; parti yang dijemput mesti bersetuju). Parti pemain boleh keluar sendiri (Presiden terus; ahli lain mendesak pimpinan), dan memilih kekal menyokong kerajaan atau menjadi pembangkang. Undi penyokong parti yang berpindah dibawa ke blok barunya (ikut kekuatan & kaum setiap kerusi) sehingga kerusi itu bertanding semula. Mesyuarat Majlis Presiden gabungan setiap 2 bulan (bulan genap) dengan agenda & usul; hubungan parti dengan komponen (0–100) mempengaruhi undi, dan hubungan rendah boleh membawa usul menyingkirkan parti pemain. Pemain tanpa jawatan kanan tidak menghadiri mesyuarat (pimpinan memutuskan).
- **Notis perkara penting:** butang Minggu Seterusnya disekat (merah) selagi ada perkara penting belum selesai: mesyuarat bulanan parti, usul Mesyuarat Agung (atau pilih "tiada usul"), borang pencalonan pemilihan parti, tawaran lantikan, mesyuarat gabungan, rundingan pembentukan kerajaan.
- **Kemahiran & harta peribadi (`peribadi.js`):** kelebihan pasif pada tahap 5 dan 10 bagi setiap kemahiran; latihan tambahan (buku, bengkel, mentor, kursus luar negara); program pengajian (Diploma, Ijazah, MBA, PhD) beberapa minggu. Perniagaan peribadi (11 jenis, naik taraf 3 tahap, urus sendiri, jual; kontrak kerajaan menaikkan risiko SPRM). Pelaburan peribadi (ASB, bon, saham, emas, hartanah sewaan, kripto, dana global) dengan nilai berubah setiap minggu.
- **Pegawai:** 5 jawatan baru (Penasihat Undang-undang, Hal Ehwal Agama, Perhubungan Masyarakat, Belia & Sukan, Ekonomi & Pelaburan) dan 6 unit berkumpulan (UTK 2–4 orang, Urus Setia 2–5, Media 2–4, Penyelidikan & Data 2–3, Bilik Gerakan 3–6, Kebajikan 2–4); unit berfungsi hanya selepas bilangan minimum. Gaji RM1,000–RM2,000 sebulan seorang.
- **GLC:** keputusan pengurusan boleh dibuat setiap minggu; 10 strategi baru (jumlah 34); keputusan lembaga pengarah setiap minggu (ALP kesan separuh). PM/MB boleh menubuhkan GLC (18 bidang, contoh Teknologi & AI) atau Yayasan (8 tujuan) dengan nama sendiri; ahli parti kerajaan boleh mencadangkan GLC/Yayasan kepada PM/MB, dan ahli parti NPC juga menghantar cadangan kepada pemain yang menjadi PM/MB. Yayasan tidak memberi keuntungan tetapi menaikkan sokongan setiap minggu.
- **Program pengajian (dikembangkan):** 16 bidang × 4 tahap = 64 program (Diploma, Ijazah Sarjana Muda, Sarjana, PhD), sepenuh masa atau separuh masa (75% kos, 1.6× tempoh). Sarjana perlu mana-mana Ijazah; PhD perlu mana-mana Sarjana. Boleh tamat banyak program dalam bidang berlainan (satu pada satu masa). Tamat PhD memberi gelaran **Dr.** pada nama (cth. "Dato' Dr. Ahmad"); transkrip disenaraikan dalam tab Kemahiran → Latihan.
- **Tempoh pengajian dipendekkan:** Diploma 8 minggu, Ijazah 14, Sarjana 18, PhD 36 (separuh masa 1.6×). Bidang pengajian kini 24 (96 program), termasuk Alam Sekitar, Kesihatan Awam, Perancangan Bandar, Kejuruteraan, Pertanian, Dakwah, Kewangan Awam dan Perhubungan Awam.
- **Kemahiran tambahan:** 23 kemahiran baru (jumlah 45), contohnya Penulisan, Perhubungan Awam, Reka Grafik, Organisasi Akar Umbi, Daftar Pengundi, Risikan, Protokol, Kewangan Awam, Teknologi, Alam Sekitar, Kesihatan, Pendidikan, Keselamatan, Perancangan Bandar, Pertanian, Dakwah, Sukarelawan, Wanita, Luar Bandar, Pekerja, Kecerdasan Emosi, Pengurusan Masa dan Pelaburan. Setiap satu ada kelebihan pasif tahap 5 dan 10.
- **Jawatankuasa gabungan (`jawatan2.js`):** selain Pengerusi, setiap peringkat gabungan ada Timbalan Pengerusi, Naib Pengerusi, Setiausaha (Setiausaha Agung di Pusat), Bendahari, Ketua Penerangan, Pengarah Pilihan Raya dan AJK (Ahli Majlis Tertinggi di Pusat). Penyandang lain diagih kepada parti komponen ikut kekuatan. Pemain melobi satu jawatan bagi setiap peringkat. Peluang bergantung pada pengaruh, Rangkaian, Rundingan, kekuatan parti, hubungan gabungan dan jawatan kanan. Jawatan tamat apabila penggal berganti atau parti bertukar gabungan. Timbalan Pengerusi dan Setiausaha Agung Pusat boleh mengemukakan usul gabungan.
- **Jawatan lain dalam parti (`jawatan2.js`):**
  - **Lajnah (PAS) / Biro (parti lain) dan Jabatan:** 32 unit dalam 10 kategori. Ada 10 jawatan: Pengerusi, Timbalan, Setiausaha, Penolong SU, Bendahari, Pengarah Program, Ketua Unit, Penyelaras Projek, AJK dan Ahli Pelaksana. Pemain boleh memegang satu jawatan di setiap peringkat (Kawasan/Negeri/Pusat). Program Lajnah boleh dijalankan setiap 4 minggu.
  - **Jawatankuasa Cawangan:** Ketua, Naib, SU, Bendahari, Ketua Unit Pengundi, Penerangan, Kebajikan dan AJK. Jawatan ini menguatkan DM cawangan itu.
  - **Jawatan Dewan/sayap:** SU, Penolong SU, Bendahari, Penerangan, Pengarah PR dan Ketua Lajnah, bagi Dewan yang pemain layak.
  - **Majlis Syura Ulamak (PAS)** atau **Majlis Penasihat (parti lain):** Mursyidul Am, Timbalan, Setiausaha dan Ahli. Bagi PAS, syaratnya tahap Agama dan pengaruh.
  - **Jawatan khas:** Pengarah Operasi, Strategik, Komunikasi, Media Digital, Penyelidikan, Data dan Latihan; Penolong SU Agung; Ketua Pengarah Pilihan Raya; Pegawai Khas Presiden, Pesuruhjaya dan Ketua Kawasan; Ketua Urusan Ulamak (PAS).
  - Semua jawatan ini ada elaun mingguan dan kesan mingguan, dan berkuat kuasa sepenggal.
- **Aktiviti Lajnah:** 51 aktiviti dan program. Ada 3 aktiviti umum (mesyuarat jawatankuasa, kutipan derma, kertas cadangan) dan 4–5 aktiviti khusus bagi setiap kategori. Contohnya: bengkel jentera PR, latihan PACA, usrah & tamrin, kem kader, ceramah perdana, podcast, kuliah masjid, misi bencana, bazar usahawan, koperasi, klinik guaman, rumah terbuka, klinik bergerak, futsal, larian amal, e-sukan dan kajian dasar. Kos dan kesan meningkat ikut peringkat (Kawasan ×1, Negeri ×2.5, Pusat ×6). Kesan juga meningkat ikut jawatan dan kemahiran. Setiap aktiviti ada tempoh bertenang sendiri.
- **Majlis Syura Ulamak (PAS):** wajib ada PhD dalam bidang agama (Pengajian Islam atau Dakwah & Kepimpinan Islam).
  - Ahli: Agama tahap 8, pengaruh 65
  - Setiausaha: Agama tahap 9, pengaruh 75
  - Timbalan Mursyidul Am: Agama tahap 9, pengaruh 80
  - Mursyidul Am: Agama tahap 10, pengaruh 90
- **Elaun minimum RM5,000 seminggu bagi semua jawatan** (parti, sayap, lantikan, gabungan, Lajnah, Cawangan, Dewan, Majlis Syura, jawatan khas, Ahli Majlis). Elaun yang dahulu kurang daripada RM5,000 dinaikkan kepada RM5,000.
- **Dewan / sayap (dikembangkan):**
  - **33 jenis jawatan Dewan.**
    - 16 jawatan umum: SU, Penolong SU, Bendahari, Penolong Bendahari, Penerangan, Pengarah PR, Pengarah Program, Ketua Unit Media, Ketua Lajnah Tarbiyah/Ekonomi/Kebajikan/Pendidikan/Perpaduan/Antarabangsa, AJK dan Ahli Pelaksana.
    - Jawatan khusus ikut jenis Dewan:
      - Pemuda: Unit Amal, Unit Keselamatan, Mahasiswa, Sukan, Usahawan Muda, Seni Kreatif
      - Muslimat/Wanita/Puteri: Pembangunan Keluarga, Kesihatan Wanita, Remaja Puteri, Usahawanita, Tadika
      - Ulama: Syariah & Fatwa, Pondok & Tahfiz, Dakwah Masjid, Zakat & Wakaf, SU Muzakarah
  - Pemain boleh memegang satu jawatan Dewan bagi setiap peringkat (Kawasan, Negeri, Pusat). Simpanan lama dipindahkan secara automatik.
  - **31 aktiviti Dewan:** 6 aktiviti umum (termasuk konvensyen tahunan) dan aktiviti khusus bagi setiap jenis Dewan.
    - Pemuda: misi Unit Amal, kawalan ceramah, liga futsal, konvoi motosikal, debat kampus, karnival usahawan muda, e-sukan, himpunan aman (berisiko), konsert amal
    - Muslimat/Wanita: kelas masakan, saringan kesihatan, bantuan ibu tunggal, bazar usahawanita, tadika, kuliah muslimat, ziarah suri rumah
    - Ulama: muzakarah, majlis tahfiz, kuliah masjid, agihan zakat, kenyataan pandangan syarak (kadangkala kontroversi), ziarah pondok
  - Aktiviti Dewan juga boleh dijalankan oleh Ketua, Timbalan, Naib dan AJK sayap yang dipilih dalam pemilihan parti.
- **Aktiviti Cawangan (15):** antaranya mesyuarat agung dan bulanan, gotong-royong, ziarah rumah ke rumah, jamuan rakyat, usrah, bacaan Yasin & tahlil, ceramah kelompok, semakan daftar pengundi, kutipan yuran, sukaneka, bantuan asnaf, khairat kematian, latihan PACA, dan kelas tuisyen & fardu ain. Kesannya tertumpu pada DM cawangan. Ketua Cawangan mendapat kesan penuh.
- **Aktiviti jawatan khas (26):** 3 aktiviti umum (taklimat pimpinan, laporan khas, lawatan kerja) dan 2–3 aktiviti khusus bagi setiap jawatan. Contohnya:
  - Pengarah Operasi: bilik gerakan
  - Pengarah Strategik: pelan kerusi sasaran
  - Pengarah Komunikasi: kempen naratif
  - Pengarah Media Digital: kolaborasi pempengaruh
  - Pengarah Data: peta panas pengundi
  - Pengarah Latihan: akademi kepimpinan
  - Ketua Pengarah PR: jelajah jentera dan tapisan calon
  - Pegawai Khas: iring pemimpin, atur jadual, urus aduan
  - Ketua Urusan Ulamak: kuliah surau dan ziarah pondok
  - Kos dan kesan ikut peringkat jawatan.
- **Dewan Muslimat Muda (Ameerah) — PAS:** sayap baharu bagi ahli wanita berumur 35 tahun ke bawah. Ada jawatan khusus (Biro Kampus & Siswi, Biro Dakwah Remaja) dan aktiviti khusus (usrah remaja puteri, program siswi IPT, kem jati diri).
- **Jawatankuasa gabungan:** setiap peringkat kini ada 4 kerusi Timbalan Pengerusi dan 5 kerusi Naib Pengerusi, diagih kepada parti komponen.
- **Kemahiran disusun semula ikut senarai kemahiran politik A–K.** Tab Kemahiran kini ada 12 kategori:
  - A Kepimpinan; B Komunikasi; C Ilmu Politik & Kenegaraan; D Pentadbiran & Dasar Awam; E Ekonomi & Kewangan; F Strategi Politik
  - G Media & Teknologi; H Memahami Masyarakat; I Penyelidikan & Pemikiran; J Peribadi & Profesional; K Organisasi & Pengurusan Program
  - L Bidang Khusus & Kemasyarakatan: agama, dakwah, bahasa, budaya, belia, wanita, luar bandar dll.
- Semua 100 item senarai kini ada dalam game. Kemahiran sedia ada dipadankan (dan sesetengahnya dinamakan semula); 74 kemahiran baru ditambah. Jumlah: 119 kemahiran.
- Setiap kemahiran baru ada kelebihan pasif tahap 5 & 10 ikut jenisnya. Jenis kelebihan: pengaruh, sokongan DM, DM paling lemah, hubungan gabungan, jentera, XP, tular, pemulihan tular, integriti, SPRM, peruntukan, ahli, pendapatan, tabung dan sokongan bukan Melayu.
- Bidang pengajian kini 32 (128 program). Bidang baharu: Sosiologi, Psikologi, Statistik & Penyelidikan, Pengajian Strategik, Pengurusan Projek & Acara, AI & Sains Komputer, Dasar Awam dan Undang-undang Perlembagaan.
- **Elaun berperingkat (minimum RM5,000 + tambahan ikut jawatan).** Hanya jawatan paling rendah dibayar RM5,000; jawatan lebih kanan dibayar lebih. Badan induk ×1.5. Semua angka ialah elaun seminggu.
  - **Sayap Kawasan:** Ketua 7,000, Timbalan 6,200, Naib 5,600, AJK 5,000. Badan induk: YDP/Ketua Bahagian 10,500 hingga AJK 7,500.
  - **Sayap Negeri:** 9,000 / 7,800 / 7,000 / 6,000.
  - **Sayap Pusat:** 12,000 / 10,000 / 8,500 / 7,000.
  - **Pusat induk:** Presiden 25,000, Timbalan 18,000, Naib 13,000, AJK 9,000.
  - **Lantikan Pusat:** SU Agung 16,000 hingga AJK 8,000.
  - **Lantikan Negeri:** Pesuruhjaya/Pengerusi 14,000 hingga AJK 6,500.
  - **Lantikan Kawasan:** SU 7,500 hingga AJK 5,500.
  - **Pengerusi gabungan:** Kawasan 8,000, Negeri 12,000, Pusat 20,000. Jawatankuasa gabungan = 5,000 + tambahan ikut jawatan dan peringkat.
  - **Lajnah:** 5,000 + tambahan peringkat (0 / 1,500 / 3,500) + hingga 4,000 ikut jawatan (Pengerusi tertinggi).
  - **Dewan:** 5,000 + tambahan peringkat (0 / 1,000 / 2,500) + hingga 3,000 ikut jawatan.
  - **Cawangan:** Ketua 6,500 hingga AJK 5,000.
  - **Majlis Syura:** Mursyidul Am 18,000, Timbalan 13,000, Setiausaha 10,000, Ahli 7,500.
  - **Jawatan khas:** Ketua Pengarah PR 12,000 hingga Ketua Urusan Ulamak 5,800.
- **Wang awal permainan:** RM500,000.
- **Aktiviti GLC & Yayasan (`tambahan.js`):**
  - 12 program GLC. Contohnya: town hall pekerja, lawatan kilang, roadshow pelabur (berisiko), latihan graduan, program vendor PKS, ESG, audit forensik, rumah pekerja, pameran, MoU universiti, dividen khas, hackathon.
  - 12 program Yayasan. Contohnya: biasiswa, bantuan bencana, rumah asnaf, klinik & dialisis, tuisyen SPM, geran usahawan B40, festival warisan, tahfiz, warga emas & OKU, akademi sukan, malam amal, pemuliharaan sungai.
  - Boleh dijalankan oleh pemegang jawatan GLC (Ahli Lembaga mendapat kesan lebih kecil) dan oleh PM/MB bagi entiti di bawahnya. Program GLC menaikkan prestasi GLC; program Yayasan menaikkan sokongan rakyat.
- **Parti baharu muncul secara automatik:**
  - Parti rekaan didaftarkan RoS sepanjang permainan: purata satu setiap kira-kira 9 bulan, lebih kerap dalam 6 bulan sebelum pilihan raya. Maksimum 10 parti.
  - Ada parti peringkat nasional (bertanding kira-kira 1/3 kerusi) dan ada parti negeri (bertanding di negeri pangkalan).
  - Kekuatan berubah setiap minggu. Undi bergantung pada kekuatan dan padanan kaum kerusi; parti kecil jarang menang, tetapi parti yang kuat boleh merampas kerusi.
  - Kadangkala parti baharu menyertai PN, PH atau BN. Pemain boleh menyertainya melalui lompat parti.
  - Senarai parti baharu dipaparkan dalam tab Parti → Parti Baru / Lompat.
- **Carta organisasi (tab Parti → Carta Organisasi):**
  - Pimpinan Pusat, Negeri, Kawasan dan Cawangan. Pusat termasuk Mursyidul Am (PAS), Presiden, Timbalan, 3 Naib, lantikan, dan ketua setiap Dewan/sayap.
  - Nama watak rekaan dijana semula setiap penggal. Jawatan pemain diserlahkan; nama yang pemain lantik sendiri turut dipaparkan.
  - Selepas pemilihan parti, butang "Lihat carta organisasi baharu" muncul dalam keputusan pemilihan.
- **Aktiviti masyarakat Ahli Majlis:** 14 aktiviti. Contohnya: Hari Komuniti, majlis sambutan perayaan, gotong-royong perdana PBT, kempen cegah denggi, dialog Jawatankuasa Penduduk, karnival penjaja, perasmian padang, bandar bersih, Anugerah Taman Terbaik, larian komuniti, baik pulih rumah warga emas, bazar Ramadan, Rukun Tetangga, kenduri rakyat. Pemain memilih DM sasaran; kos dibayar daripada Peruntukan Ahli Majlis.
- **Ahli PAS Melayu Islam:** semua watak ahli PAS (calon lantikan, carta organisasi) bernama Melayu sahaja.
- **Lantikan berasaskan kualiti calon:**
  - Setiap penggal ada 16 calon. Setiap calon ada 5 kualiti (Pentadbiran, Kewangan, Strategi & Pilihan Raya, Komunikasi & Media, Kepimpinan), dinilai 1–10.
  - Setiap jawatan memerlukan satu kualiti: Setiausaha → Pentadbiran, Bendahari → Kewangan, Pengarah PR → Strategi, Penerangan → Komunikasi, Ketua/Timbalan Negeri → Kepimpinan. AJK menggunakan purata.
  - Sebelum melantik, pemain melihat pratonton: kualiti calon, markah kesesuaian, amaran jika calon lebih sesuai untuk jawatan lain, dan jangkaan kesan mingguan.
  - Kesan mingguan bergantung kepada kesesuaian. Calon sesuai memberi kesan positif (pengaruh, XP, tabung, sokongan). Calon tidak sesuai memberi kesan negatif (contohnya ketirisan wang atau urusan lambat).
  - Seorang hanya boleh memegang satu jawatan utama. Calon yang sudah dilantik tidak boleh dipilih untuk jawatan lain.
- **Syarat Presiden PAS:** wajib ulama dengan PhD dalam kedua-dua bidang agama (Pengajian Islam dan Dakwah & Kepimpinan Islam) serta kemahiran Agama tahap 9. Jika tidak layak, pilihan dalam borang dimatikan dan pencalonan (termasuk penyandang) ditolak. Presiden NPC PAS dalam carta bergelar "Tuan Guru Dr.".
- **Templat PAS:** parti baharu yang ditubuhkan dengan templat PAS terikat dengan peraturan yang sama: nama ahli Melayu Islam dan syarat ulama bagi Presiden. Permohonan menubuhkan parti bertemplat PAS ditolak jika pemain belum layak menjadi Presiden.
- **Dewan Ulama:**
  - 12 jawatan baharu, contohnya Biro Istinbat & Pandangan Hukum, Tarbiyah & Usrah Ulama, Imam/Bilal & Pegawai Masjid, Halal & Ekonomi Islam, Dakwah Non-Muslim & Saudara Baru, Penerbitan Kitab, Ulama Muda, Jenazah & Khairat, Rawatan Islam, Falak dan Hubungan Ulama Antarabangsa.
  - 14 aktiviti baharu, contohnya qiyamullail, talaqqi kitab turath, multaqa ulama, kursus imam, ibadah korban, musabaqah al-Quran, bimbingan halal dan ijtimak ulama antarabangsa.
- **Dewan Himpunan Pendukung PAS (DHPP):**
  - Dewan untuk ahli bersekutu bukan Islam.
  - Borang watak kini ada pilihan agama. Pemain bukan Islam dalam PAS hanya layak dalam DHPP: tiada jawatan induk, sayap lain, Lajnah, Cawangan, Majlis Syura, jawatan khas atau tawaran lantikan. DHPP pula tidak terbuka kepada pemain Islam.
  - 8 jawatan biro, contohnya hubungan masyarakat Cina, India, Orang Asli & Bumiputera, dialog antara agama, peniaga, pekerja estet, sekolah vernakular dan media bahasa Cina & Tamil.
  - 12 aktiviti, contohnya rumah terbuka Tahun Baru Cina, Deepavali dan Gawai/Kaamatan, forum antara agama, sembang kopitiam, tuisyen dan kempen ahli bersekutu.
  - Pemimpin DHPP dalam carta organisasi bernama bukan Melayu, tanpa gelaran agama.
- **Parti Sarawak di luar GPS:** PSB, PBK dan PBDS ditambah ke senarai parti. Ketiga-tiganya bertanding solo di kerusi Sarawak.
- **Gabungan baharu:**
  - Parti solo (NPC) boleh membentuk atau menyertai gabungan baharu secara rawak. Nama gabungan ialah rekaan.
  - Presiden parti solo boleh membentuk gabungan baharu dengan mengajak parti solo lain (RM20,000). Setiap parti memutuskan sendiri.
  - Undi komponen dijumlahkan dalam blok baharu. Gabungan yang tinggal kurang daripada dua parti dibubarkan.
- **Parti baharu rawak:** lebih kerap, purata satu setiap ~6 bulan dan lebih kerap menjelang pilihan raya, hingga 15 parti.
- **PRU16 dan PRN serentak ikut jadual dunia sebenar:**
  - Parlimen dan semua DUN dibubarkan serentak pada 4 Okt 2027. Hari mengundi 29 Nov 2027, sebelum tarikh bubar automatik Parlimen ke-15 (19 Dis 2027).
  - Tiada pembubaran awal secara rawak sebelum itu.
- **Komposisi gabungan sentiasa dikemas kini:** parti yang ditendang atau keluar hilang daripada senarai kekuatan gabungan (Kawasan, Negeri, Pusat). Parti yang dijemput masuk muncul serta-merta. Jika parti Pengerusi tersingkir, jawatan berpindah kepada parti terkuat.
- **Parti Sabah:**
  - Komponen GRS (Jun 2026): UPKO, LDP, PHRS dan PCS, bersama GAGASAN dan PBS.
  - Komponen BN: PBRS.
  - Bergerak solo: STAR, SAPP, USNO dan KDM.
- **Parti sebenar muncul secara rawak:** parti sebenar yang belum ada dalam game mula aktif dari semasa ke semasa, separuh daripada kemunculan parti baharu. Contohnya MUDA, PEJUANG, PUTRA, BERJASA, PSM, PRM, MIPP, URIMAI, KIMMA, PPP, MAP dan PBM.
- **Majlis Rundingan Kerusi** (16 minggu sebelum mengundi, atau sebaik dibubarkan; hanya jika gabungan ada ≥2 komponen):
  - Fasa Negeri: wakil setiap parti komponen membincangkan semua kerusi Parlimen & DUN negeri. Setiap parti membentangkan data & fakta (kaum pengundi, penyandang, kerusi Dewan Rakyat, kekuatan jentera, undi gabungan kali lepas) dan menuntut dengan tegas. Kerusi yang tuntutannya hampir sama menjadi buntu.
  - Fasa Pusat: kerusi buntu diputuskan Majlis Rundingan Pusat; agihan dimuktamadkan dan dimaklumkan kepada negeri.
  - Fasa Calon: setiap parti menentukan calon bagi kerusi yang diperoleh.
  - Pemain yang memegang jawatan peringkat negeri/pusat hadir: bentang data, bertegas (hubungan komponen −1.5) atau bertolak ansur (hubungan +3). Pemain lain boleh melobi pimpinan dan melobi untuk dicalonkan.
  - Jika kerusi pemain diberikan kepada parti rakan, pemain tidak boleh menjadi calon gabungan di situ.
- **Tab digabung:** Kawasan & DM; Isu & Aduan (2 isu serentak, lebih banyak isu/aduan, notis apabila tinggal 1 minggu).
- **Pembangkang:** boleh mendedahkan kesilapan kerajaan untuk melemahkannya; desakan bubar hanya selepas penggal mencapai 3 tahun.
- **Pembentukan kerajaan negeri:** negeri mencadangkan rakan gabungan, tetapi keputusan akhir di tangan pusat; pemain dimaklumkan sebab pilihan dibuat.
- **Mesyuarat bulanan semua peringkat:** setiap peringkat jawatan pemain (sayap/dewan, induk kawasan, lajnah, negeri, pusat, gabungan kawasan hingga pusat) ada mesyuarat bulanan sendiri.
- **Jawatan & aktiviti gabungan tambahan:**
  - Jawatan baharu: Penolong Setiausaha, Pengarah Strategi, Pengarah Komunikasi, Ketua Sayap Pemuda, Ketua Sayap Wanita, Ketua Biro Ekonomi / Undang-undang / Perpaduan / Kebajikan, dan 3 Penyelaras Kerusi.
  - 24 aktiviti gabungan, sebahagiannya khusus mengikut jawatan; kos dan kesan meningkat di peringkat negeri dan pusat.
- **Agenda mesyuarat:** 27 agenda parti dan 18 agenda gabungan.
- **Muktamar / Perhimpunan Agung peringkat Pusat** (setiap tahun, kira-kira 8 minggu selepas Mesyuarat Agung kawasan):
  - Presiden memilih tema ucapan dasar.
  - Perwakilan (pemegang jawatan kawasan/negeri/pusat atau wakil rakyat) boleh berbahas, mengkritik pimpinan, melobi perwakilan, membuka gerai, dan membawa usul serta melobi sokongan untuknya.
  - Bukan perwakilan hadir sebagai pemerhati.
- **Harta & aset peribadi** (tab Kewangan → Harta & Aset):
  - Aset: motosikal, kereta (kompak hingga mewah), MPV, pikap, van kempen, lori pentas, bot, rumah (kampung, teres, kondo, banglo, rumah sewa, rumah kedai), tanah (lot, getah, sawit, sawah, komersial) dan lain-lain.
  - Beli tunai atau pinjaman (deposit 10%, faedah 4% setahun). Tunggakan 4 minggu menyebabkan aset ditarik bank. Setiap jenis harta hanya boleh dimiliki satu; ia hilang daripada senarai beli sehingga dijual. Paparan dibahagi kepada subtab 📦 Harta Saya (dikumpul ikut kategori, setiap item boleh dilipat) dan 🛒 Beli Harta (cip kategori, item boleh dilipat). Wakaf/lelong perlu pengesahan.
  - Kos selenggara, cukai dan insurans dikenakan; kenderaan susut nilai, manakala rumah dan tanah naik nilai. Rumah sewa, rumah kedai dan kebun memberi hasil.
  - Setiap aset membuka aktiviti untuk menambah pengaruh, contohnya ronda kampung, rumah terbuka, bantuan banjir, kempen bergerak, atau wakaf tanah.
  - Aset mewah menaikkan pengaruh tetapi menjejaskan imej. Harta boleh diisytiharkan setahun sekali untuk menaikkan integriti.
- **Harta tambahan:** 44 aset dan 34 aktiviti aset. Antaranya basikal, EV, bas mini, kereta klasik, bot mewah, homestay, dewan serbaguna, rumah rehat, apartmen luar negara (berisiko didedahkan media), dusun durian, kolam ikan, ladang lembu (korban), kebun nanas, set khemah & PA, studio podcast, koleksi seni (lelong amal) dan kit bencana.
- **Susunan jawatan:** semua jawatan pemain (kerajaan, parti, gabungan, GLC, lain-lain) disusun ikut kekananan. Pengepala memaparkan 3 jawatan tertinggi; tekan untuk melihat senarai penuh.
- **Tab disusun semula:**
  - Kerajaan: subtab Negeri (status, penggal DUN, pembangkang, majoriti MB, belanjawan negeri, Ahli Majlis, GLC negeri), Persekutuan (status, penggal Parlimen, pembangkang, majoriti PM, kabinet, belanjawan, Senator, GLC Persekutuan), Peruntukan & Gaji, Pegawai, Gelaran.
  - Parti: Dana & Program digabung; Lantikan, Lajnah/Jawatan Lain dan Carta Organisasi digabung.
  - Perniagaan & Pelaburan dipindah ke tab Kewangan bersama Harta & Aset.
- **Susun atur padat:** pilihan keputusan (agenda mesyuarat, isu, keputusan lembaga GLC) disusun berpetak seperti senarai dana. Senarai aktiviti melebihi 8 butang (Lajnah, Dewan, Gabungan, GLC, dana) hanya memaparkan 6 pertama, dengan butang "Lihat semua".
- **Jawatan GLC tambahan:**
  - Jawatan baharu: Timbalan Pengerusi, CFO, COO, Pengerusi Jawatankuasa Audit, Pengarah Bebas Bukan Eksekutif, Setiausaha Syarikat dan Penasihat Khas Lembaga.
  - Maksimum 2 jawatan kanan serentak. Jawatan eksekutif (CFO, COO, Setiausaha) tidak boleh dipegang PM/MB/Menteri/Exco.
  - Setiap jawatan ada berat keputusan lembaga, pengganda program dan kos lobi sendiri.
- **Program GLC/Yayasan tambahan:** 16 program GLC baharu, ada yang khusus ikut jawatan (contoh: penstrukturan hutang untuk CFO, automasi kilang untuk COO, tadbir urus untuk Setiausaha/Audit, lawatan tapak untuk ALP), dan 6 program Yayasan baharu.
- **Papan jawatan:**
  - Jawatan Lajnah/Jabatan/Cawangan/Dewan/Khas (Parti → Jawatan), jawatan gabungan (Parti → Gabungan) dan entiti GLC/Yayasan (Kerajaan → Negeri/Persekutuan) dipaparkan berpetak seperti senarai dana.
  - Tekan satu jawatan untuk membuka kotak aktivitinya; tekan sekali lagi untuk menutup.
- **Pembetulan:** kad aktiviti GLC dan keputusan lembaga kini mengikut subtab Negeri/Persekutuan; sebelum ini pembalut lama mengabaikan penapis peringkat.
- **Permulaan lebih selamat & pantas:**
  - Skrin "⏳ Memuatkan game…" dipaparkan serta-merta.
  - Jika simpanan tidak serasi dan paparan gagal, pemain melihat skrin pemulihan: Muat semula, Salin simpanan, atau Mula baru. Simpanan lama disandarkan dalam `gpm_malaysia_v2_sandaran_*`, bukan dipadam.
  - Jika game masih belum dibuka selepas 20 saat, skrin yang sama dipaparkan bersama sebabnya.
  - Versi artifak dibina dengan `bina-artifak.sh`: ~30 fail skrip digabung menjadi satu.
- **Pakatan antara gabungan** (Parti → Gabungan):
  - Presiden / pimpinan gabungan Pusat boleh mengusulkan pakatan dengan gabungan lain (cth. PN–BN), dengan tiga jenis:
    - **Tidak bertindih kerusi**: di setiap kerusi, gabungan lebih kuat bertanding dan rakan beri laluan; 35–85% penyokong rakan berpindah ikut keserasian & hubungan. Kerusi pemain sendiri dikekalkan untuk parti pemain.
    - **Persefahaman membentuk kerajaan**: keserasian rundingan 0.95, dan rakan diutamakan semasa pembentukan kerajaan.
    - **MoU kerjasama dasar**: keserasian +0.25 dan pengaruh.
  - Usul dibawa ke Mesyuarat Majlis Presiden dan diundi majoriti komponen (setiap parti ada pendirian tersendiri). Selepas lulus, gabungan rakan pula memutuskan.
  - Gabungan lain boleh mengajak gabungan pemain (lebih kerap menjelang pilihan raya). Ajakan mesti dibawa ke mesyuarat, atau ditolak terus oleh pimpinan.
  - Hubungan pakatan (0–100) turun naik setiap bulan dan boleh dieratkan melalui jawatankuasa bersama (RM10,000, sekali setiap 4 minggu). Di bawah 20, rakan mungkin menarik diri. Pakatan juga boleh ditamatkan melalui usul.
- **Permohonan parti menyertai gabungan:** parti di luar gabungan boleh bertemu parti pemain untuk memohon masuk. Presiden memilih sama ada membawa permohonan itu ke mesyuarat (dengan sokongan atau berkecuali) atau menolaknya. Mesyuarat kemudian mengundi.
- Usul gabungan kini boleh diperluas melalui `USUL_LAIN` dalam gabdinamik.js.
- **Parlimen & Keputusan Kerajaan** (Kerajaan → 📰 Parlimen & Keputusan):
  - Dewan Rakyat bersidang pada Mac, Julai dan Oktober; DUN negeri pemain pada April, Ogos dan November.
  - Setiap persidangan ada 3 RUU / enakmen: bacaan pertama → bacaan kedua (bahas & undi) → keputusan. Untuk RUU Persekutuan, Dewan Negara meluluskannya 2 minggu kemudian.
  - Undian ikut kerusi semasa. Setiap blok ada pendirian (whip), dengan sedikit undi lari bagi RUU kontroversi. Pindaan perlembagaan perlu 2/3.
  - Ahli Parlimen / ADUN pemain boleh:
    - mengundi Setuju / Menentang / Berkecuali / Ikut whip;
    - berbahas (mutu ikut Pidato & Debat);
    - bertanya soalan lisan.
  - Melanggar whip: pengaruh −2 dan hubungan gabungan −3, tetapi tular naik.
  - Keputusan Kabinet & MMKN dibuat setiap minggu (Persekutuan, negeri pemain dan satu negeri lain). Dasar dipilih mengikut kecenderungan gabungan kerajaan dan memberi kesan swing / sokongan. Ada unsur keletihan pentadbiran (−0.35), jadi kerajaan tidak bertambah popular secara automatik.
  - PM / MB pemain meluluskan atau menolak kertas sendiri; kertas yang tidak diputuskan dalam 2 minggu diluluskan secara automatik.
  - Menteri / Exco boleh membawa kertas (RM5,000, sekali setiap 6 minggu).
  - Ringkasan keputusan terkini juga dipaparkan di subtab Negeri dan Persekutuan.
- **Parlimen & DUN kini subtab berasingan** (Kerajaan → 🏛️ Parlimen | 📜 DUN):
  - **Parlimen:** kertas Kabinet (PM / Menteri), sidang Dewan Rakyat, dan suapan Kabinet, Dewan Rakyat & Dewan Negara. Tapisan: Semua / Kabinet / Dewan / Saya.
  - **DUN:** pilih mana-mana negeri. Negeri sendiri dapat sidang penuh dan kertas MMKN (MB / Exco). Negeri lain dapat komposisi kerusi, keputusan MMKN dan enakmen yang diluluskan atau gagal (dengan kiraan undi, kira-kira 30% minggu). Tapisan: Semua / MMKN / DUN / Saya.
  - Kandungan bertambah: 82 dasar Kabinet, 60 dasar MMKN, 50 RUU dan 32 enakmen.
- **Ahli Parlimen: isu & aktiviti tambahan**
  - **19 isu khas Parlimen**, contohnya jalan persekutuan, projek sekolah tergendala, tuduhan jarang hadir Dewan, penjelasan undi RUU, doktor pakar, hutang peneroka, pekerja gig, pampasan tanah lebuh raya, penipuan dalam talian, persempadanan semula, dan peruntukan pembangkang dipotong.
    - Isu ini muncul pada kira-kira 30% minggu.
    - Ahli Parlimen boleh ada satu isu tambahan melebihi had biasa.
    - Pilihan jawapan ikut kedudukan dalam Kerajaan Persekutuan (kerajaan atau pembangkang).
  - **25 aktiviti Ahli Parlimen** (Kerajaan → 🏛️ Parlimen), dalam empat kategori:
    - **Khidmat kawasan:** Pusat Khidmat, klinik guaman, jelajah DUN, townhall, rumah terbuka dan lain-lain.
    - **Kerja Dewan:** usul tergempar 18(1), RUU Ahli Persendirian, sidang media di lobi (tiga ini hanya ketika Dewan bersidang), JPK, PAC, kaukus dan delegasi antarabangsa.
    - **Penyokong kerajaan:** mohon projek Persekutuan, bawa Menteri melawat kawasan, jelajah penerangan dasar.
    - **Pembangkang:** tuntut peruntukan sama rata, memorandum, kenyataan Menteri bayangan.
- **Wakil rakyat: lebih banyak isu & aktiviti**
  - **Ahli Parlimen:** kini 32 isu khas dan 39 aktiviti.
    - Isu baharu: bau kilang, air terputus, pemberhentian pekerja, buli, harga rumah, tebatan banjir, kewarganegaraan, pusat data, tuduhan "ambil kredit", judi dalam talian, jambatan retak, kedai runcit, pukat tunda.
    - Aktiviti baharu: saringan mata murid, karnival kerjaya, tabung pendidikan, doa selamat, perayaan pelbagai kaum, van persatuan, soalan bertulis, bahas titah diraja, jawatankuasa belanjawan, lawatan JPK, agih bantuan agensi, rasmikan projek, himpunan aman, belanjawan alternatif.
  - **ADUN:** 22 isu negeri yang muncul pada kira-kira 30% minggu (pilihan jawapan ikut Kerajaan Negeri):
    - geran tanah kampung, pembalakan, cukai pintu, sampah, tanah runtuh, perumahan terbengkalai;
    - surau, kuil, penjaja, air bersih, banjir kilat, pasar, taman rekreasi, lembu liar;
    - Tanah Rizab Melayu, tumpahan minyak, tuduhan tidak turun padang, pemberian tanah, setinggan, homestay, lampu jalan, sekolah agama rakyat.
  - **25 aktiviti ADUN** di Kerajaan → 📜 DUN (negeri sendiri):
    - **Khidmat kawasan:** 12 aktiviti.
    - **Kerja DUN:** usul tergempar dan sidang media di lobi (hanya ketika DUN bersidang), soalan bertulis kepada Exco, PAC Negeri, JPK DUN.
    - **Penyokong kerajaan negeri:** mohon projek, bawa Exco/MB turun padang, serah geran tanah, peruntukan rumah ibadat.
    - **Pembangkang:** tuntut peruntukan, bantah projek, laporan SPRM, kenyataan Exco bayangan.
  - Isu bertanda laut (bot asing, pukat tunda, tumpahan minyak) tidak muncul di KL & Putrajaya.
- **Wakil rakyat (tambahan 2, `wakilrakyat2.js`):**
  - **Isu Ahli Parlimen:** +24, kini 56. Antaranya kos dialisis, kekurangan guru, ah long, harga beras, jenayah, skim pencen, asrama universiti, haiwan liar, kilang pindah, jerebu, murid tercicir, kematian dalam lokap, penipuan umrah, asrama pekerja asing, kesesakan, bas & tren, yuran IPTS, keracunan makanan, harga hasil tani, cukai e-dagang, taska, lawatan luar negara, video lama tular, dan serangan pemimpin lawan.
  - **Isu ADUN:** +25, kini 47. Antaranya pencemaran sungai, kuari, tanah perkuburan, kilang haram, pokok tumbang, kelulusan pelan, sewa rumah awam, jalan belum berturap, jambatan gantung, simpang sekolah, kompaun PBT, tanah wakaf, tadika, rumah pam banjir, pencerobohan tanah, jalan ladang, pusat hiburan, kuota rumah mampu milik, bekalan elektrik, dewan rosak, peneroka, sampah pukal, harga tanah, sempadan kampung, dan vandalisme.
  - **Aktiviti Ahli Parlimen:** +20, kini 59. Antaranya tong gas, klinik gigi bergerak, anugerah pelajar, e-sukan, kelas Bahasa Inggeris, derma darah, usahawan digital, hari keluarga, meja bulat RUU, taklimat KSU, petisyen rakyat, ucapan bahas RUU (ketika sidang), pecah tanah, karnival agensi, jelajah ceramah, dan forum anak muda.
  - **Aktiviti ADUN:** +20, kini 45. Antaranya hari bertemu PBT, gotong-royong kubur, celik kewangan, alat nelayan, khatam Al-Quran, pesta tanglung & ponggal, kem motivasi, kitar semula, bahas belanjawan negeri dan usul persendirian (ketika sidang), lawatan jawatankuasa, kad bantuan negeri, rasmi dewan, mohon tanah tapak awam, dedah projek terbengkalai, dan petisyen kepada MB.
- **Kerusi semasa vs ramalan:**
  - Jelajah Malaysia (Seluruh Malaysia / Negeri) memaparkan **kerusi semasa** Parlimen & DUN (keputusan pilihan raya terkini) di atas ramalan.
  - Setiap kerusi menunjukkan **penyandang semasa** dan keputusan terkini sebelum ramalan undi. Senarai kerusi sengit turut menunjukkan penyandang.
  - Kawasan Saya menunjukkan penyandang semasa kerusi Parlimen & DUN pemain.
- **Carta organisasi v2 (`carta.js`):**
  - Togol **Parti / Gabungan**, dan pilihan peringkat (Pusat › Negeri › Bahagian › Cawangan).
  - Paparan berhierarki: puncak (Presiden / Ketua), kanan (Timbalan, Naib), pentadbiran, ketua sayap/dewan, Lajnah/Biro & Jabatan, dan AJK. Kotak berwarna ikut parti, dengan inisial nama; jawatan pemain ditanda ⭐ dan disenaraikan di atas carta.
  - **Cawangan penuh:** Ketua, Timbalan, Naib, Setiausaha, Penolong SU, Bendahari, Ketua Penerangan, Ketua Kebajikan, Ketua UPU, ketua setiap sayap cawangan, penyelaras (program, belia, daftar pemilih), dan 8 AJK.
  - **Carta gabungan:**
    - Pengerusi ialah ketua parti pemegang jawatan (atau pemain jika Pengerusi).
    - Timbalan dan Naib Pengerusi diagih bergilir antara parti komponen.
    - Sekretariat: SU, Bendahari, Penerangan, Pengarah PR.
    - Majlis Presiden / ketua parti komponen beserta peratus kekuatan.
    - Ahli Majlis Tertinggi / AJK daripada setiap parti.
    - Jawatan gabungan pemain (S.jwtGab, S.gabKerusi) ditanda.
    - Butang pautan disediakan dari tab Gabungan.
- **Bertanding di mana-mana kerusi (`calonkerusi.js`, menggantikan lobi calon Parlimen):**
  - Kad "🎯 Kerusi Pertandingan" di tab Pilihan Raya, dengan pilihan negeri dan kerusi (Parlimen/DUN) di seluruh Malaysia. Butang "Mohon bertanding di sini" juga ada dalam Jelajah.
  - **Pindah kerusi utama:**
    - Lobi pimpinan: RM5k untuk kerusi bertindih, RM8k dalam negeri, RM12k luar negeri; setiap 4 minggu (kerusi kedua: 2 minggu), maksimum 5 kali bagi setiap kerusi. Setiap lobi gagal menambah +10 peluang.
    - Peluang ikut pengaruh, jawatan dan kemahiran. Kerusi lebih jauh lebih sukar; kerusi rakan gabungan -25; kerusi yang kalah teruk lebih mudah diberi.
    - Jika direstui, pemain "pindah gelanggang": DM bertukar ke kerusi baharu, dengan sokongan awal -1 (dalam negeri) atau -2.5 (payung terjun luar negeri). ADUN/Exco/MB kerusi lama dilepaskan.
    - Restu memberi +45 peluang dipilih sebagai calon.
    - Hanya boleh sebelum calon ditetapkan (8 minggu sebelum mengundi).
  - **Kerusi kedua:**
    - Bertanding serentak satu DUN + satu Parlimen, di mana-mana. Kerusi bertindih (Parlimen yang menaungi DUN sendiri, atau sebaliknya) mendapat +25 peluang (minimum 45%), dan calon kerusi utama +8.
    - Keputusannya disimulasi semasa pilihan raya peringkat itu, dengan bonus profil calon dan kempen Jelajah di sana.
    - Jika menang, pemain menjadi ADUN/Ahli Parlimen kedua: elaun kedua-dua kerusi, dan mp() aktif bagi Parlimen.
    - Penggal tamat pada pilihan raya berikutnya jika tidak dipertahankan.
  - **Arahan pimpinan:**
    - 9 hingga 22 minggu sebelum mengundi, pimpinan mungkin meminta pemain bertanding di kerusi panas (60% dalam negeri), sama ada sebagai pengganti atau kerusi kedua.
    - Terima: pengaruh +2. Tolak: pengaruh -3.
  - Presiden parti menentukan kerusinya sendiri tanpa lobi.
  - **Permohonan berperingkat (pindah kerusi atau kerusi kedua):**
    - DUN: Ketua Kawasan/Bahagian → Ketua Negeri. Parlimen: Ketua Kawasan → Ketua Negeri → Presiden (Pusat).
    - Satu peringkat diputuskan setiap minggu (semua sekaligus jika pilihan raya ≤ 10 minggu lagi). Ditolak di mana-mana peringkat = permohonan gugur.
    - Di setiap peringkat pemain boleh melobi ketua (maks 2 kali, +12% setiap satu) dan berunding dengan Pengarah Pilihan Raya peringkat itu (+10%).
    - Jika pemain sendiri ketua peringkat itu, peringkat itu lulus automatik. Jika pemain Pengarah PR peringkat itu, +25%.
    - Boleh bertanding DUN dan Parlimen serentak (kerusi utama + kerusi kedua) melalui rantaian yang sama.
- **Pengarah Pilihan Raya (`pengarahpr.js`):**
  - Pengarah PR (lantikan parti atau jawatankuasa gabungan) atau ketua peringkat membuka **Bilik Gerakan** dalam tab PRN.
  - Strategi kempen (pertahan kubu, serang kerusi panas, menyeluruh, siber, bandar, desa): kesan mingguan terkumpul kepada undi gabungan di kerusi sasaran dalam skop peringkat. Tukar strategi setiap 6 minggu.
  - Agih jentera ke kerusi (3/6/10 pasukan bagi kawasan/negeri/pusat); jentera dan kesan ditetapkan semula selepas pilihan raya.
  - Syor calon: Pengarah PR mendapat bonus peluang pencalonan (+15/12/8) dan peluang permohonan kerusi.
- **Pencen jawatan kerajaan (`pencen.js`, tab Kewangan → 🧓 Pencen):**
  - Setiap jawatan kerajaan bergaji ada rekod pencen sendiri: ADUN, Ahli Parlimen, Senator, Ahli Majlis, Exco (setiap portfolio), MB/KM, Menteri/Timbalan Menteri (setiap kementerian), TPM, PM dan setiap jawatan GLC.
  - Pencen = gaji pokok × bilangan penggal (cth. gaji RM50k × 4 penggal = RM200k seminggu).
  - Dilantik terus dikira 1 penggal; setiap kali kekal selepas pilihan raya juris jawatan itu +1 penggal. GLC, Senator & Ahli Majlis: +1 penggal setiap 2 tahun berterusan.
  - Dibayar setiap minggu selepas jawatan tamat (proses 4 minggu). Kehilangan jawatan sementara ≤ 8 minggu (cth. pembentukan kerajaan) dikira berterusan.
  - Memegang semula jawatan yang sama: pencen ditangguhkan; penggal baharu ditambah (cth. 4 + 2 penggal = 6 × gaji pokok).
  - Pencen semua jawatan dijumlahkan.
  - Siasatan SPRM membawa kes ke mahkamah (keputusan 12 minggu). Peluang bersalah bergantung pada integriti; jika bersalah semua rekod pencen digugurkan.
