# Prototaip Game Politik Malaysia

Buka `index.html` dalam pelayar. Tiada pemasangan diperlukan. Kemajuan disimpan secara automatik dalam pelayar (localStorage).

## Fail
- `data/index.js`: semua 16 negeri/wilayah, 222 kerusi Parlimen dan 600 DUN (pemilih, peratus kaum, keputusan pilihan raya terkini)
- `data/dm/<negeri>.js`: Daerah Mengundi setiap negeri (kod, nama, pusat mengundi). Fail dimuat apabila kawasan dipilih
- `data.js`: parti, gabungan, kerajaan negeri semasa, jangkaan tarikh pilihan raya dan templat jawatan parti
- `content.js`: aduan rakyat, isu semasa, bantuan musim, kemahiran dan janji manifesto
- `game.js`: logik dan paparan game
- `kabinet.js`: Menteri, Timbalan Menteri dan jadual gaji & elaun
- `bajetnegeri.js`: Belanjawan Negeri penuh oleh MB / Ketua Menteri / Premier
- `glc.js`: GLC Persekutuan dan negeri, lantikan Pengerusi / Pengarah Urusan / CEO / ALP, pengurusan keuntungan
- `pegawai.js`: pegawai peribadi (Setiausaha Politik, Akhbar, Sulit, Pegawai Khas dan lain-lain)
- `akaun.js`: tab Kewangan (pendapatan, rekod transaksi, belanja untuk pengaruh)
- `belanjawan.js`: Menteri Kewangan, Belanjawan Persekutuan penuh dan ekonomi negara
- `majoriti.js`: sokongan majoriti untuk Pengerusi gabungan, PM dan MB
- `mesyuarat.js`: gabungan, Mesyuarat Agung (usul), mesyuarat bulanan parti, Ahli Majlis dan Senator
- `gelaran.js`: darjah kebesaran & gelaran (Persekutuan, Wilayah, semua negeri): Dato'/Datuk hingga Dato' Seri, Tan Sri dan Tun
- `dana.js`: aktiviti kumpul dana parti tambahan, pelaburan parti (pulangan mingguan) dan program anjuran parti
- `gabdinamik.js`: keahlian gabungan dinamik (tendang/jemput/keluar) dan mesyuarat gabungan setiap 2 bulan
- `peribadi.js`: kelebihan kemahiran, latihan & pengajian, perniagaan dan pelaburan peribadi
- `tambahan.js`: aktiviti GLC & Yayasan, parti baharu automatik, carta organisasi, aktiviti masyarakat Ahli Majlis
- `lantikan.js`: lantikan berasaskan kualiti calon, satu jawatan seorang, nama ahli PAS, syarat Presiden PAS
- `semasa.js`: parti Sarawak & Sabah, gabungan baharu
- `jawatan2.js`: jawatankuasa gabungan (Timbalan, Naib, Setiausaha Agung dll.) dan jawatan parti lain (Lajnah/Biro, Jabatan, Cawangan, Dewan, Majlis Syura/Penasihat, jawatan khas)
- `menu.js`: menu ☰ (simpan, 3 slot simpanan, eksport/import fail, reset permainan, tetapan: auto-simpan, tema gelap, saiz teks, kelajuan pengiraan undi)
- `isuaduan.js`: tab Isu & Aduan digabung, lebih banyak isu/aduan, 2 isu serentak, notis tinggal 1 minggu; DM dalam tab Kawasan
- `majlis.js`: mesyuarat bulanan setiap peringkat jawatan (parti, dewan, gabungan), pembangkang tekan/desak bubar, pembentukan kerajaan negeri diputuskan pusat
- `rundingankerusi.js`: Majlis Rundingan Kerusi gabungan (negeri → pusat → calon parti)
- `gabkembang.js`: jawatan & aktiviti gabungan tambahan, lebih banyak agenda mesyuarat, Muktamar / Perhimpunan Agung peringkat Pusat
- `harta.js`: harta & aset peribadi (motosikal, kereta, rumah, tanah, dll.), pinjaman bank, selenggara, sewa/hasil dan aktiviti aset
- `susunan.js`: senarai jawatan pemain disusun ikut kekananan (pengepala ringkas + senarai penuh)
- `glc2.js`: jawatan GLC tambahan (Timbalan Pengerusi, CFO, COO, Pengerusi Audit, Pengarah Bebas, Setiausaha Syarikat, Penasihat) dan lebih banyak program GLC/Yayasan
- `papan.js`: papan jawatan berpetak (Lajnah/Jabatan/Cawangan/Dewan/Khas, Gabungan, GLC); tekan jawatan untuk membuka aktivitinya
- `pakatan.js`: pakatan antara gabungan (tidak bertindih kerusi, persefahaman kerajaan, MoU), ajakan gabungan lain dan permohonan parti menyertai gabungan; semuanya dibawa ke Mesyuarat Majlis Presiden untuk diundi
- `dewan.js`: sidang Dewan Rakyat & DUN (RUU/enakmen, bahas, soalan lisan, undi ikut/langgar whip), keputusan Kabinet & MMKN (Persekutuan, negeri sendiri, negeri lain), kertas PM/MB & Menteri/Exco; subtab Kerajaan → 🏛️ Parlimen dan 📜 DUN
- `dasar2.js`: tambahan dasar Kabinet (82 semuanya), MMKN (60), RUU Persekutuan (50) dan enakmen negeri (32); ditambah di hujung senarai supaya indeks simpanan lama kekal
- `ahliparlimen.js`: 19 isu khas Ahli Parlimen (muncul tambahan, pilihan ikut kerajaan/pembangkang Persekutuan) dan 25 aktiviti Ahli Parlimen (khidmat kawasan, kerja Dewan, penyokong kerajaan, pembangkang) di Kerajaan → 🏛️ Parlimen
- `boot.js`: pengawal permulaan; jika game gagal dibuka (skrip tidak sampai, simpanan lama rosak, sambungan perlahan) pemain melihat sebab dan butang Muat semula / Salin simpanan / Mula baru (simpanan disandarkan)
- `bina-artifak.sh <folder>`: bina versi artifak, semua skrip digabung menjadi `game.bundle.js` supaya halaman memuat lebih sedikit fail (lebih pantas di telefon)
- `nasional.js`: simulasi 222 kerusi Parlimen + 600 DUN, pembubaran (serentak di awal, selepas 3 tahun), Jelajah Malaysia, kempen luar kawasan dan Peta Malaysia
- `style.css`: gaya paparan (mesra telefon)

## Sumber data
- Semua data kerusi diambil daripada laman kawasan Parlimen dan DUN di Wikipedia, yang memetik warta SPR.
  - Nama dan kod DM serta pusat mengundi
  - Pemilih dan peratus kaum
  - Keputusan pilihan raya terkini, termasuk PRN Sabah 2025 dan PRN Johor, Negeri Sembilan dan Melaka 2026
- Kerajaan negeri semasa dan tarikh pilihan raya akan datang juga daripada Wikipedia (Disember 2026).
  - PRN Sarawak 12 Dis 2026 belum ada keputusan, jadi GPS dianggap kekal.
- **Bilangan pemilih dan peratus kaum setiap DM ialah anggaran**, diagih daripada data kerusi.
- Sokongan awal setiap kerusi dikalibrasi dengan keputusan pilihan raya terkini.

## Sudah ada dalam prototaip
- Pilih kawasan mula di seluruh Malaysia (Negeri → Parlimen → DUN; Wilayah Persekutuan bertanding kerusi Parlimen)
- Tab DM: pilih satu DM untuk lihat sokongan, masalah (aduan) dan bantuan di DM itu sahaja
- Tiada had masa: selagi ada duit, boleh buat apa saja. Kalendar bergerak dengan butang "Minggu Seterusnya"
- Sokongan setiap DM ikut kaum, aktiviti ceramah, ziarah, media sosial dan jentera
- Aduan rakyat (60+ jenis), dengan sistem tular jika diabaikan
- Rujuk aduan kepada agensi berkaitan, dengan maklum balas (selesai, sebahagian atau gagal), desak agensi dan rekod rujukan
- Mesyuarat bulanan parti dengan agenda isu parti
- Mesyuarat Agung tahunan: kemukakan usul dan lobi perwakilan
- Menteri dan Timbalan Menteri: dilantik PM daripada Ahli Parlimen/Senator kerajaan; dana kementerian, rombakan kabinet tahunan
- Sokongan majoriti: PM, MB dan Pengerusi gabungan tidak semestinya Presiden atau parti terkuat. Lobi setiap parti sehingga majoriti, kemudian menghadap Agong / Ketua Negeri
- Menteri Kewangan dengan Belanjawan Persekutuan penuh: agih 11 kategori perbelanjaan, tetapkan cukai dari 1% hingga maksimum (SST 15%, syarikat 35%, individu 40%) dan dividen GLC (30%–70% daripada keuntungan), bentang dan undi di Dewan Rakyat; kesan kepada KDNK, pertumbuhan, inflasi, hutang, penarafan kredit dan sokongan ikut kaum. PM boleh memegang sendiri portfolio Kewangan; Menteri Kewangan II / Timbalan boleh mencadangkan keutamaan
- 32 kementerian ikut struktur kabinet terkini (termasuk Kewangan II, Peralihan Tenaga dan Transformasi Air, dan Menteri di JPM)
- Perdana Menteri (sokongan majoriti) dan Timbalan Perdana Menteri (dilantik PM), dengan peruntukan khas
- Belanjawan Negeri penuh oleh MB: agih 9 kategori, cukai tanah & premium, dividen GLC negeri (30%–70%), eksploitasi sumber asli, rizab negeri; diundi di DUN; menentukan peruntukan ADUN dan dana Exco tahun depan
- GLC: Pengerusi / Pengarah Urusan / CEO (elaun RM100k/bln, peruntukan RM500k/thn) dan ALP (RM35k/bln, RM100k/thn setiap lembaga, maksimum 20 setiap GLC) dilantik PM atau MB; PM, MB, Menteri, TM dan Exco hanya ALP; pengurusan GLC menaikkan keuntungan dan dividen kepada kerajaan; PM/MB boleh menubuhkan GLC baharu
- Tab Kewangan: pecahan pendapatan bulanan (gaji asas, gaji kerajaan, setiap elaun parti dan gabungan), pendapatan mingguan, ringkasan 4 dan 52 minggu, baki dana lain, rekod transaksi, dan 7 jenis belanja untuk menambah pengaruh (kesan makin kecil apabila pengaruh sudah tinggi)
- Peruntukan khas pembangkang: Ahli Parlimen RM300k, ADUN RM100k setahun, hangus jika tidak habis
- Malam pengiraan undi dengan butang Percepat; Teruskan hanya aktif selepas semua DM dikira
- Peruntukan tahunan (Ahli Majlis RM50k, ADUN, Ahli Parlimen, Exco, MB, Menteri, TM, TPM, PM): baki dibawa ke hadapan, hangus semasa pilihan raya, boleh ditambah melalui perbahasan belanjawan
- Jadual gaji dan elaun semua jawatan dalam tab Kerajaan
- Senator: dipilih DUN atau dilantik atas nasihat PM; penggal 3 tahun (maksimum 2), elaun dan bahas Dewan Negara
- Ahli Majlis (PBT): dilantik kerajaan negeri setiap 2 tahun; elaun, rujukan aduan PBT lebih pantas dan Mesyuarat Penuh Majlis
- Gabungan: Pengerusi Kawasan, Negeri dan Pusat asalnya milik parti terkuat, tetapi calon parti lain boleh merebutnya dengan sokongan majoriti parti komponen. Calon parti dicalonkan pimpinan Negeri atau Pusat dan tidak semestinya Ketua
- Isu semasa rawak (25+), dengan pilihan respons
- 22 kemahiran dalam 5 kategori (sub-tab dalam tab Kemahiran), boleh dilatih melalui kursus atau XP
- Pemilihan parti setiap 2 tahun: semua jawatan Kawasan dan Pusat (Presiden ke bawah) dipertandingkan; sayap peringkat Negeri dipertandingkan, badan induk Negeri dilantik (Presiden lantik Pesuruhjaya, Pesuruhjaya lantik barisannya):
  - Peraturan satu jawatan bertanding sahaja
  - Jawatan lantikan bernama (Setiausaha, Bendahari, Pengarah Pilihan Raya, Ketua Penerangan); selepas penuh, hanya AJK Lantikan
  - Pemain yang menjadi Ketua melantik barisan pimpinannya sendiri
  - Ketua sayap ex-officio dalam badan induk
  - Gaji asas RM20,000 seminggu untuk semua, ditambah elaun jawatan parti; semua gaji & elaun dibayar **penuh setiap minggu**; gaji pegawai peribadi dan potongan ke tabung parti bulanan
- Dana parti: Ketua guna terus, jawatan lain perlu memohon, Ketua hanya guna tabung unit sendiri
- Kumpul dana parti (tab Parti): yuran ahli mingguan, kempen ahli baru, majlis makan malam amal, jual barangan parti, lobi derma korporat (setiap 8 minggu, perlu Rangkaian 3), kutipan derma ceramah, sumbangan peribadi dan potongan elaun wakil rakyat
- Bantuan musim dengan sumber dana ikut status (pembangkang atau kerajaan) dan bonus rentas kaum
- Tubuh parti baru (RoS), mohon masuk gabungan, lompat parti dan anti-lompat parti (PRK)
- PRN:
  - Pemilihan calon oleh parti, termasuk rundingan kerusi
  - Calon bebas
  - Manifesto parti dan manifesto calon
  - Malam pengiraan undi satu DM demi satu
  - Penjejak janji
- Selepas PRN: ADUN, Exco (beberapa portfolio) dan MB, cadangan belanjawan negeri oleh Exco, serta peruntukan ADUN dan dana portfolio
- SPRM dan integriti
- Sub-tab dalam tab Kerajaan dan Parti
- Pegawai peribadi dengan gaji bulanan dan tahap kecekapan
- Isu boleh dirujuk kepada agensi; aduan yang perlukan dana tambahan boleh dibiayai pemain
- GLC: tempoh lantikan 3 tahun, 24 keputusan pengurusan
- Parlimen dan semua DUN dibubarkan serentak di awal; pembubaran seterusnya oleh PM / MB selepas 3 tahun
- Jelajah Malaysia: semua pemain boleh berkempen / buat program di mana-mana DM; Peta Malaysia (kerusi semasa / ramalan)
- Permohonan rakyat dalam tab Aduan; jumlah kos bantuan dikira terus; pilihan sumber dana diingat
- Gaji pegawai peribadi RM1,000–RM2,000 sebulan

## Belum dibina
- Bertanding DUN dan Parlimen serentak
- Pembentukan kabinet penuh oleh PM (pemain sebagai PM)
