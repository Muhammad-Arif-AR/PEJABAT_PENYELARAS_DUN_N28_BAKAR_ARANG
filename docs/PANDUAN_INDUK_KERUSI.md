# KERUSI: Jalan ke Putrajaya — Panduan Induk (versi pembangun)

**Versi:** 1.1, 20 Disember 2026 (dikemas kini: gaji ikut kerjaya, Bulan Seterusnya, masalah bertempoh 3 bulan, lapan kategori navigasi, hutang dan muflis)
**Asas:** Kod sebenar dalam repo (83 fail skrip, ~20,100 baris), `docs/REKA_BENTUK_GAME.md` (hingga 6.4.10.58), `game/README.md`, dan dokumen cadangan *KERUSI 2.0 Panduan Induk A–Z* (19 Dis 2026).

Dokumen ini berbeza daripada PDF KERUSI 2.0 dalam satu perkara penting: **setiap status di sini disemak terhadap kod yang wujud**, bukan andaian. PDF itu dijadikan senarai semak; pelan di sini disesuaikan dengan seni bina sebenar game.

---

## Kandungan

0. Cara membaca dokumen ini
1. Identiti dan prinsip reka bentuk
2. Seni bina sebenar (dan kenapa tidak ditulis semula)
3. Gelung permainan dan sumber
4. Matriks status A–Z (disemak terhadap kod)
5. Apa yang telah dibina: kronologi fasa
6. Lima ciri tersendiri KERUSI
7. Masalah yang diketahui
8. Pelan naik taraf: Enam Bidang
9. Definisi Siap dan aliran ujian
10. Peraturan kandungan
11. Arahan ringkas untuk AI Coding Agent
12. Keputusan yang menunggu pemilik projek

---

## 0. Cara membaca dokumen ini

| Label | Maksud |
|---|---|
| ✅ ADA | Wujud dalam kod, ada aliran pemain dan diuji |
| 🟡 SEBAHAGIAN | Wujud tetapi belum lengkap atau belum bersambung dengan sistem lain |
| 🔴 ROSAK / TIDAK SEIMBANG | Wujud tetapi memberi hasil salah atau tidak seimbang |
| ⬜ BELUM | Tiada pelaksanaan |
| ⛔ TIDAK SESUAI | Bercanggah dengan seni bina atau platform; tidak akan dibuat |

Rujukan modul ditulis sebagai `nama.js` (dalam folder `game/`).

---

## 1. Identiti dan prinsip reka bentuk

**Genre:** simulasi kerjaya politik Malaysia. Pemain memajukan masa **sebulan sekali**; di belakang tabir simulasi dikira minggu demi minggu. Pemain bermula sebagai ahli akar umbi di mana-mana DM/DUN/Parlimen dan boleh naik hingga Perdana Menteri, Presiden parti atau Pengerusi gabungan.

**Prinsip yang dipegang (disahkan oleh pemilik projek):**

1. **Integrasi lebih penting daripada jumlah menu.** Setiap perubahan keadaan (keluar gabungan, tukar parti, kalah kerusi) mesti mengalir ke semua sistem berkaitan: mesyuarat, kerusi, jawatan, berita dan dana.
2. **Data kerusi sebenar, watak rekaan.** 222 Parlimen dan 600 DUN berserta DM, pemilih dan peratus kaum adalah data sebenar (anggaran pada peringkat DM). Parti dan negara sebenar dibenarkan; pemimpin, NPC, media, syarikat dan peristiwa adalah rekaan.
3. **Setiap tindakan ada kos, masa, risiko dan kesan.** Tiada ganjaran percuma.
4. **Pemain mesti faham sebab.** Jika sokongan naik atau turun, pemain patut boleh lihat puncanya.
5. **Ayat penuh.** Tiada teks dipotong dengan "…" dalam berita, isu, log atau tajuk.
6. **Mesra telefon dahulu.** Lebar 360px tanpa limpahan mendatar.
7. **Neutral politik.** Game bukan alat propaganda; tiada dakwaan tentang individu sebenar.

---

## 2. Seni bina sebenar

### 2.1 Struktur
- **Skrip klasik** (bukan modul ES) dimuat mengikut susunan `index.html`, kemudian digabung oleh `bina-artifak.sh` menjadi `game.bundle.js` (esbuild).
- **Satu keadaan global `S`** (disimpan sebagai JSON). Ini sudah pun "canonical GameState" yang dicadangkan PDF.
- **Corak pembalut (wrapper):** modul kemudian menambah tingkah laku dengan menggantikan fungsi global, contohnya `const _x = render; render = function(){ … _x(); }`. Ini membolehkan ciri baharu ditambah tanpa menyentuh fail lama.
- **Data:** `data/index.js` (negeri, kerusi, keputusan), `data/dm/<negeri>.js` dimuat apabila diperlukan (lazy-load sudah ada).
- **Pengawal permulaan** `boot.js`: jika skrip gagal atau simpanan rosak, pemain diberi pilihan Muat semula / Salin simpanan / Mula baru.

### 2.2 Simpanan
- Auto-simpan ke `localStorage`, 3 slot manual, eksport/import fail (`menu.js`).
- Simpanan awan ikut akaun Claude, dengan versi `VERSI_SIMPAN = 2` (`awan.js`).
- Migrasi simpanan lama dibuat secara setempat (contoh: `migrasiKerusiGab()` dalam `gabdinamik.js`). Dasar: **tambah di hujung senarai** supaya indeks simpanan lama kekal (`dasar2.js`).

### 2.3 Platform
- Diterbitkan sebagai artifak Claude awam. Kebolehan yang diisytihar: `db` (papan pendahulu dan simpanan awan), `user`, `downloads`.
- Rangkaian ke hos luar terhad. Semua aset (logo SVG, data, fon sistem) dibundel.

### 2.4 Kenapa tidak ditulis semula seperti cadangan PDF
PDF mencadangkan struktur `src/core`, `src/domain`, event sourcing, Web Workers, MapLibre dan IndexedDB.

| Cadangan PDF | Keputusan | Sebab |
|---|---|---|
| Struktur `src/` berlapis | ⛔ | Tulis semula 18k baris tanpa nilai kepada pemain; risiko regresi tinggi |
| MapLibre / vector tiles | ⛔ | Bergantung pada hos luar. Sebagai ganti, sempadan sebenar Parlimen & DUN daripada geodata DOSM dipaparkan sebagai SVG ringan yang dimuat ikut negeri (`petageo.js`, 20 Dis 2026) |
| IndexedDB | ⛔ buat masa ini | `localStorage` + awan mencukupi; saiz simpanan masih kecil |
| Web Workers | ⛔ buat masa ini | Simulasi 822 kerusi masih pantas di telefon |
| Seeded RNG | ✅ ambil | Lihat 8.3; `rawakB(seed)` sudah ada dalam `tambahan.js` |
| Lejar transaksi | ✅ ambil | Lihat 8.2 |
| Reason codes / sebab | ✅ ambil | Lihat 8.5 |

Prinsipnya: ambil **idea** PDF, kekalkan **seni bina** sedia ada.

---

## 3. Gelung permainan dan sumber

### 3.1 Gelung bulanan
```
Awal bulan: kad "📅 Masalah awal bulan" (isu, aduan, berita, respons komponen,
            peristiwa yang terkumpul sebulan lepas) + kad "📊 Bulan lepas"
  → pemain buat tindakan (ceramah, ziarah, jawab isu/aduan, mesyuarat, projek…)
  → kos ditolak serta-merta (wang / dana / peruntukan / cooldown)
  → tekan "Bulan Seterusnya ▶"
     • disekat HANYA oleh keputusan rasmi: mesyuarat parti/gabungan, AGM/usul,
       pemilihan parti, tawaran lantikan, Muktamar, rundingan kerajaan
     • masa terus ke minggu pertama bulan depan (4 atau 5 minggu)
     • setiap awal bulan: gaji, elaun, pencen dan pendapatan sampingan dibayar penuh
     • setiap minggu: NPC/parti lain bergerak, isu/aduan/berita baharu
     • tidak berhenti untuk isu, aduan, berita atau notis: semuanya terkumpul
  → header bertukar, contohnya "Januari 2027" → "Februari 2027"
```
Berhenti awal hanya jika malam pengiraan undi bermula, permainan tamat, atau manifesto calon perlu diumumkan semasa kempen.

### 3.2 Masalah dan tempoh 3 bulan
| Jenis masalah | Tempoh | Jika tiada maklum balas |
|---|---|---|
| Isu semasa (maks 10 serentak) | 13 minggu | Sokongan semua DM turun, pengaruh −1.5 |
| Aduan rakyat (maks 40) | 13 minggu | Tular: sokongan DM turun, pengaruh −1.5 |
| Permohonan rakyat | 13 minggu | Sokongan DM turun, pengaruh −1 |
| Berita ⭐ perlu respons & berita susulan | 13 minggu | Kesan "diam", pengaruh −1 |
| Respons komponen gabungan | 13 minggu | Dianggap abaikan, pengaruh −1 |
| Peristiwa pilihan (maks 6 aktif) | 13 minggu | Pilihan lalai, pengaruh −1.5 |

Auto-urus aduan lalai **RM0** (dimatikan); pemain boleh tetapkan bajet di tab Utama. Jika diabaikan sepenuhnya, lebih kurang 15 masalah baharu muncul setiap bulan.

### 3.3 Gaji asas ikut kerjaya sebelum politik
| Kerjaya (dipilih semasa pendaftaran) | Gaji asas sebulan |
|---|---|
| Tiada / Aktivis | RM5,000 |
| Guru | RM5,500 |
| Ustaz / ustazah | RM6,000 |
| Anak ahli politik | RM6,500 |
| Usahawan | RM7,000 |
| Doktor | RM7,500 |
| Peguam | RM8,000 |

Elaun jawatan parti, kerajaan dan GLC ditambah di atas gaji asas.

### 3.4 Sumber
| Sumber | Lokasi kod | Nota |
|---|---|---|
| Wang peribadi `S.wang` | merata | Gaji asas RM5,000–RM8,000 sebulan ikut kerjaya sebelum politik (`gajiAsas()`), dibayar awal bulan |
| Tabung parti `S.tabung[unit]` | `game.js` `masukDana`, `dana.js` | Ketua guna terus; jawatan lain memohon |
| Peruntukan kerajaan | `kabinet.js`, `bajetnegeri.js` | Hangus semasa pilihan raya |
| Pengaruh `S.pengaruh` 0–100 | merata | Pulangan berkurang apabila tinggi; susut 4% lebihan atas 70 setiap minggu |
| Integriti `S.integ` 0–100 | SPRM, peristiwa | |
| Sokongan DM ikut kaum | `game.js`, `nasional.js` | Asas dikalibrasi dengan keputusan sebenar |
| Kesihatan & tekanan | `kehidupan.js`, `penyempurnaan.js` | |
| Masa | slot jadual mingguan (`penyempurnaan.js`); butang Bulan Seterusnya (`sistem.js`) | |

---

## 4. Matriks status A–Z (disemak terhadap kod)

| Huruf | Bidang | Status | Bukti (modul) | Jurang sebenar |
|---|---|---|---|---|
| A | Identiti & genre | ✅ | keseluruhan | — |
| B | Benchmark | ✅ | — | Prinsip sahaja; tiada aset pihak lain diambil |
| C | Kerjaya 8 tahap | ✅ | `lantikan.js`, `jawatan2.js`, `kabinet.js`, `pencen.js`, `kehidupan.js` | Laluan cabang (strategis, tokoh masyarakat) belum jelas |
| D | Gelung, masa, sumber | 🟡 | `game.js`, `sistem.js` (gelung bulanan, masalah 3 bulan) | ✅ Diaudit semula 20 Dis 2026 selepas gaji bulanan: pemain biasa RM0.75 juta pada tahun 6; pemain boros berpinjaman boleh muflis (6.4.10.56) |
| E | Watak & kemahiran | ✅ | 22 kemahiran, `kemahiran2.js`, `meta.js` (latar, avatar) | — |
| F | Parti & organisasi | ✅ | pemilihan 2 tahun, carta, Muktamar, disiplin, `carta.js`, `gabkembang.js` | — |
| G | Gabungan & rundingan | ✅ | `gabdinamik.js`, `pakatan.js`, `rundingankerusi.js`, mandat (6.4.10.38) | Tawaran AI belum ada "garis merah" eksplisit |
| H | Pilihan raya | ✅ | `nasional.js`, `kempen.js`, malam pengiraan undi (`game.js`) | Log faktor keputusan belum dipaparkan |
| I | Peta | ✅ | Peta sempadan sebenar Parlimen & DUN (geodata DOSM, `petageo.js`), peta petak DM, Peta Kekuatan | Lapisan DM tiada sempadan rasmi (kekal petak, dilabel anggaran) |
| J | Rakyat & isu | ✅ | `isupintar.js`, `isuaduan.js`, 60+ aduan, `masyarakat.js` | — |
| K | Kempen & bilik gerakan | ✅ | `kempen.js` (had SPR 300k/500k/1j), `pengarahpr.js` | — |
| L | Parlimen & DUN | ✅ | `dewan.js`, `dewan2.js`, whip, usul, PAC | — |
| M | Kerajaan & kabinet | ✅ | `kabinet.js`, `kerajaan2.js` (KPI, rombakan, undi tidak percaya) | Pemain sebagai PM membentuk kabinet penuh: semak semula |
| N | Dasar & manifesto | ✅ | manifesto PRU/PRN, penjejak janji (`tunaikanJanji`), `dasar2.js` | — |
| O | Ekonomi & lejar | 🔴 | `belanjawan.js`, `akaun.js` | `S.wang` diubah terus di banyak tempat; tiada lejar tunggal |
| P | Projek, GLC, aset | ✅ | `projek.js` (570 jenis), `glc.js`, `glc2.js`, `harta*.js`, `niaga.js` | — |
| Q | Media | ✅ | `berita.js` (200+ templat, susulan, 9 seksyen), `sosial.js` | — |
| R | AI NPC | 🟡 | 3 seteru bermemori (`kehidupan.js`), komponen gabungan (`komponen.js`) | Parti lawan tiada matlamat/sebab yang dicatat; kritik komponen terlalu kerap |
| S | Kehidupan & legasi | ✅ | `kehidupan.js`, skor warisan (`lanjutan.js`), pewaris | — |
| T | Peristiwa & krisis | ✅ | `peristiwa.js` (amaran awal, rantaian) | Kesan tertunda belum seragam |
| U | UI/UX | ✅ | `ui.js`, `antaramuka.js`, bar bawah telefon, bar sisi komputer, kad Hari ini dengan satu tindakan utama, kotak kos/risiko/kesan, sasaran sentuh 40px, dua lajur komputer lebar, mod gelap, saiz teks, lapan kategori induk navigasi (`kategori.js`, 6.4.10.55) | Tiada |
| V | Seni bina | ✅ | Lihat bahagian 2 | — |
| W | Data & kandungan | ✅ | `data/`, label anggaran DM dalam README | — |
| X | Simpan/muat | ✅ | 3 slot, eksport/import, awan v2, `boot.js` | — |
| Y | QA | ✅ | 90+ ujian regresi, audit 300 minggu, imbasan UI | Tiada RNG berbenih untuk ulang bug |
| Z | Roadmap | ✅ | Dokumen ini | — |

**Kesimpulan:** 22 daripada 26 bidang sudah ADA. Jurang sebenar tertumpu pada **O (lejar), R (AI lawan), D (imbangan)** dan **penerangan sebab**.

---

## 5. Apa yang telah dibina: kronologi fasa

| Fasa / Bahagian | Isi utama |
|---|---|
| Asas | Data 16 negeri, 222 Parlimen, 600 DUN, DM; pilih kawasan; tab DM; aduan & isu; PRN; malam pengiraan undi |
| Kerajaan | Menteri & TM, Belanjawan Persekutuan dan Negeri, GLC, sokongan majoriti PM/MB, Senator, Ahli Majlis |
| Parti | Pemilihan 2 tahun, jawatan lantikan, sayap, tabung, kumpul dana, tubuh parti (RoS), lompat parti |
| Fasa 1–2 | Imbangan; gabungan dinamik, jawatankuasa gabungan, nama ikut kaum, hubungan komponen |
| Fasa 3 | Tab Berita, agenda mesyuarat pintar, isu & aduan pintar |
| Fasa 4–5 | 65 perniagaan, 43 pelaburan, harta & tanah 115 jenis; tab Kemahiran 4 subtab |
| Fasa 6 | Misi, sasaran kerjaya, pencapaian, tutorial, langkau 4 minggu, tahap kesukaran, graf sejarah |
| Fasa 7 | 570 jenis projek, projek mega berperingkat, indeks ekonomi |
| Fasa 8–9 | Kehidupan, seteru, debat; kempen, tinjauan, pengundi berlapis |
| Fasa 10–12 | Dewan interaktif, Istana, kenalan; media sosial, mod senario (5 senario), mod mampat |
| Fasa 13–15 | Peristiwa pintar & amaran awal; 16 staf & kesetiaan; tadbir urus (KPI, undi tidak percaya, Audit Negara) |
| Fasa 16–19 | Antarabangsa (20 negara); masyarakat & kawasan; meta (avatar, penasihat, ensiklopedia, aksesibiliti); ucapan interaktif, PAC |
| 6.4.10.23–29 | Borang pendaftaran 4 langkah, 66 parti SPR, simpanan awan, carian log, muat turun kad PRU, panduan bertugas, cabaran senario, skor warisan, papan pendahulu |
| 6.4.10.30–32 | Respons sepadan dengan isi berita; 29 aset parti; pembetulan sokongan DM vs ramalan |
| 6.4.10.33 | Had belanja SPR: DUN RM300k, Parlimen RM500k, dua kerusi RM1 juta |
| 6.4.10.34 | Mesyuarat gabungan terbatal jika parti keluar atau ditendang (tidak lagi menyekat minggu) |
| 6.4.10.35 | Kerusi ikut parti apabila bertukar gabungan, dengan migrasi simpanan lama |
| 6.4.10.36 | Berita susulan tanpa bersarang, tiada tajuk berulang dalam 3 minggu, respons SPR khusus |
| 6.4.10.37 | Ayat penuh: semua pemotongan teks dibuang |
| 6.4.10.38 | Mandat runding gabungan: Presiden atau AJK Pusat; cadangan dibawa ke Mesyuarat Pimpinan Pusat |
| 6.4.10.39 | Gaji asas ikut kerjaya (RM5k–8k); susut pengaruh atas 70; butang Bulan Seterusnya menggantikan Minggu Seterusnya |
| 6.4.10.40 | Masalah terkumpul ke awal bulan; tempoh 3 bulan untuk isu, aduan, berita, respons komponen dan peristiwa; penalti pengaruh; had dinaikkan |
| 6.4.10.41 | Header tunjuk bulan dan tahun ("Januari 2027"); kad "📊 Bulan lepas" meringkaskan sebulan penuh |
| 6.4.10.42–44 (P0) | Lejar wang tunggal `ubahWang`; kos operasi politik bulanan; pengesan invarian dengan rekod kesihatan data |
| 6.4.10.45–47 (P1) | Panel "Kenapa berubah?"; RNG berbenih yang kekal selepas simpan/muat; log faktor pilihan raya |
| 6.4.10.48–49 (P2) | AI lawan bermatlamat dengan kod sebab dan tangkisan; barisan kesan tertunda; memori politik pimpinan, pengundi, komponen dan lawan |
| 6.4.10.50 (P3) | Garis masa kerjaya bertapis; 3 senario baharu (12 kesemuanya); 4 laluan kerjaya bercabang; legasi rentas generasi |
| 6.4.10.51 | Puak dalaman parti; reputasi media dan berita palsu; daftar lobi telus; pusat keputusan tunggal |
| Pembetulan terkini | `hadBonus` tidak lagi ranap apabila DM berubah; statistik "Pencapaian" tidak lagi "undefined"; togol peta muat di 360px |

---

## 6. Lima ciri tersendiri KERUSI

1. **Peringkat DM sebenar.** Setiap kerusi dipecah ke Daerah Mengundi sebenar dengan sokongan ikut kaum. Malam pengiraan undi dikira DM demi DM.
2. **Struktur parti berlapis yang realistik.** Pusat, Negeri, Bahagian, Cawangan, sayap, Lajnah, Majlis Syura; ada peraturan satu jawatan dan lantikan oleh Ketua.
3. **Gabungan hidup.** Komponen boleh mengkritik, berbaik dengan lawan, keluar atau ditendang. Kerusi mengikut parti dan rundingan memerlukan mandat mesyuarat.
4. **Berita bersebab dengan susulan.** Berita lahir daripada peristiwa game; respons pemain dinilai ikut kemahiran dan boleh mencetuskan susulan.
5. **Kerjaya penuh hingga legasi.** Umur, kesihatan, pewaris, pencen dan skor warisan.

---

## 7. Masalah yang diketahui

### 7.1 Imbangan (dari audit 300 minggu)
| Masalah | Pemerhatian | Cadangan |
|---|---|---|
| Wang terkumpul | ~RM6.3 juta selepas 6 tahun | ✅ Selesai (6.4.10.56): audit 6 tahun selepas gaji bulanan memberi RM0.44 juta (pasif), RM0.75 juta (biasa) dan muflis bagi pemain boros yang berhutang |
| Pengaruh tepu | Mudah mencecah ~98 | ✅ Selesai (6.4.10.39): susut mingguan apabila >70 |
| Sokongan jatuh ke 2% | Pemain yang mengabaikan semua aduan jatuh ke 2% dalam dua tahun | ✅ Selesai (6.4.10.57): lantai 60% daripada asas parti setiap DM |
| Denda aduan bertindih | Satu aduan yang sama didenda tiga kali: aduan tular, tunggangan lawan setiap minggu dan naratif susulan | ✅ Selesai (6.4.10.58): tunggangan lawan sekali dalam 8 minggu, tanpa naratif susulan |
| Nama gabungan lama di peta | Parti yang keluar gabungan masih dipaparkan dengan nama gabungan lama di peta dan Jelajah | ✅ Selesai (6.4.10.58): undi lepas diagih ikut blok semasa, legenda ikut blok yang wujud |
| Integriti tepu | Mudah mencecah 100 | Godaan & ujian integriti lebih kerap pada jawatan tinggi |
| Kritik komponen | Terlalu kerap | Dikekalkan (keputusan pemilik) |

### 7.2 Teknikal
- ✅ Selesai (6.4.10.46): `Math.random` kini berbenih dan disimpan bersama permainan.
- ✅ Selesai (6.4.10.42): semua perubahan wang melalui lejar tunggal; perubahan tanpa rekod diselaraskan secara automatik.
- **README "Belum dibina" lapuk:** bertanding dua kerusi kini sudah ada (`calonkerusi.js`).

---

## 8. Pelan naik taraf: Enam Bidang

Setiap pakej kerja di bawah mempunyai keutamaan (P0 paling penting), modul yang terlibat dan kriteria lulus.

### 8.1 Bidang 1: Realiti dunia
| # | Pakej | Modul | Kriteria lulus |
|---|---|---|---|
| 1.1 | **Pengesan invarian dalam game** (dari ujian t134): semak NaN, julat, kerusi tidak sepadan, mesyuarat tergantung; baiki sendiri jika boleh | modul baharu `invarian.js` | Audit 300 minggu: 0 pelanggaran; ralat dilog dalam mod pembangun |
| 1.2 | **Corak "bersih" apabila keadaan berubah**: setiap sistem yang bergantung pada gabungan/parti/jawatan mendaftar fungsi pembersih (seperti `bersihMesyGab`) | `gabdinamik.js`, `menu.js` | Tukar parti/gabungan tidak meninggalkan mesyuarat, cadangan atau jawatan tergantung |

### 8.2 Bidang 2: Gameplay dan cabaran (P0)
| # | Pakej | Modul | Kriteria lulus |
|---|---|---|---|
| 2.1 | **Lejar wang tunggal** `ubahWang(jumlah, kategori, sebab)`; semua `S.wang +=` dialih ke fungsi ini; simpan 200 transaksi terakhir | `game.js`, `akaun.js` + semua modul | Jumlah lejar = perubahan baki; tab Kewangan papar pecahan ikut kategori |
| 2.2 | **Imbangan ekonomi** berdasarkan data lejar | `sistem.js` | Pemain biasa: RM0.5–1.5 juta pada tahun 6; masih boleh muflis jika boros |
| 2.3 | **Barisan kesan tertunda** `S.tertunda[]` {minggu, jenis, data, sebab} | modul baharu | Kesan muncul pada minggu yang dijanjikan, kekal selepas simpan/muat |

### 8.3 Bidang 3: Integrasi sistem (P1)
| # | Pakej | Modul | Kriteria lulus |
|---|---|---|---|
| 3.1 | **RNG berbenih**: `S.benih` + `rawak()` menggantikan `Math.random` dalam logik simulasi (bukan animasi) | `tambahan.js` (`rawakB`), semua modul | Benih + tindakan sama → keadaan akhir sama dalam ujian |
| 3.2 | **Ujian aliran hujung ke hujung**: projek (lulus → lejar → siap → sokongan → berita), keluar gabungan, menang PRN → Exco | ujian scratchpad | Setiap aliran lulus dalam regresi |

### 8.4 Bidang 4: Kecerdasan AI (P2)
| # | Pakej | Modul | Kriteria lulus |
|---|---|---|---|
| 4.1 | **AI parti lawan bermatlamat**: setiap parti ada matlamat (pertahan kerusi, rampas kerusi, bina gabungan), bajet dan senarai tindakan dengan skor utiliti | modul baharu `ailawan.js` | Setiap tindakan NPC ada kod sebab, contohnya `SOKONGAN_MEROSOT + DANA_ADA` |
| 4.3 | **Memori politik diperluas**: janji, bantuan, pengkhianatan dicatat untuk NPC penting (bukan sahaja 3 seteru) | `kehidupan.js`, `komponen.js` | NPC menyebut semula janji lama dalam peristiwa |

### 8.5 Bidang 5: Visual dan pengalaman (P1)
| # | Pakej | Modul | Kriteria lulus |
|---|---|---|---|
| 5.1 | **Panel "Kenapa berubah?"**: setiap perubahan sokongan DM, pengaruh dan integriti direkod bersama punca; dipapar bila pemain tekan angka | `ui.js`, `game.js` | Pemain boleh lihat 5 punca terbesar minggu lepas bagi mana-mana DM |
| 5.2 | **Garis masa kerjaya**: peristiwa utama (menang/kalah, jawatan, krisis) boleh ditapis | `meta.js`, `berita.js` | Tapis ikut jenis dan tahun; buka rekod asal |
| 5.3 | **Log faktor pilihan raya**: selepas keputusan, papar kenapa menang/kalah (calon, kempen, isu, gabungan) | `nasional.js` | Setiap kerusi pemain ada pecahan faktor |

### 8.6 Bidang 6: Kedalaman simulasi (P3)
| # | Pakej | Modul | Kriteria lulus |
|---|---|---|---|
| 6.1 | **Senario tambahan**: kerajaan majoriti tipis, selepas perpecahan parti, krisis ekonomi (kini 5 senario) | `sosial.js`, `lanjutan.js` | Setiap senario ada keadaan mula yang sah dan objektif |
| 6.2 | **Laluan kerjaya bercabang**: strategis parti, tokoh masyarakat, ahli perniagaan politik | `lantikan.js`, `sistem.js` | Sasaran kerjaya berbeza ikut laluan |
| 6.3 | **Legasi rentas generasi**: pewaris mewarisi sebahagian rangkaian dan reputasi | `kehidupan.js` | Permainan baharu sebagai pewaris membawa bonus/risiko |

### 8.7 Urutan pelaksanaan
```
P0  2.1 Lejar → 2.2 Imbangan → 1.1 Invarian
P1  5.1 "Kenapa berubah?" → 3.1 RNG berbenih → 5.3 Log faktor PRU
P2  4.1 AI lawan → 2.3 Kesan tertunda → 4.3 Memori
P3  5.2 Garis masa → 6.1 Senario → 6.2 Laluan → 6.3 Legasi
```

**Status pelaksanaan (20 Dis 2026):** semua pakej P0 hingga P3 telah dibina dan diuji (t139 hingga t151), kecuali 1.2 (corak pembersih umum) dan 3.2 (ujian aliran hujung ke hujung tambahan) yang masih dilindungi oleh ujian sedia ada. Pakej 2.2 (imbangan ekonomi) menambah kos operasi politik yang dicaj penuh, hutang peribadi berfaedah, lelongan harta dengan baki pinjaman dan muflis (6.4.10.56); kriteria lulus dipenuhi. Sistem tambahan daripada Panduan Induk yang turut dibina: puak dalaman parti, reputasi media, daftar lobi telus dan pusat keputusan tunggal.

---

## 9. Definisi Siap dan aliran ujian

Satu perubahan dianggap **siap** apabila:
1. Ujian khusus ditulis dan lulus (contoh: t128 had SPR, t133 mandat runding, t136 gaji & Bulan Seterusnya, t137 masalah 3 bulan selama 6 bulan, t138 header bulan).
2. **Regresi penuh** (90+ ujian Playwright) lulus tanpa ralat.
3. **Audit panjang** (t134, 300 minggu) tiada NaN, nilai luar julat, minggu tersekat, kerusi tidak sepadan atau "undefined".
4. **Imbasan UI** (t135) semua tab dan subtab pada 360px: tiada limpahan dan tiada "undefined".
5. Dokumen dikemas kini (`### 6.4.10.N` dalam `REKA_BENTUK_GAME.md`, README).
6. Commit dan push ke cawangan pembangunan.
7. Bina artifak → semakan paparan (`"errors": []`) → terbit.
8. Laporan kepada pemilik dalam Bahasa Melayu, termasuk apa yang tidak diuji.

Simpanan lama tidak boleh rosak: setiap perubahan struktur `S` mesti ada migrasi.

---

## 10. Peraturan kandungan

- NPC, media, syarikat dan pemimpin adalah **rekaan**; parti dan negara sebenar dibenarkan.
- Data DM (pemilih, kaum) dilabel **anggaran**; data kerusi dari warta SPR melalui Wikipedia.
- Tiada teks dipotong.
- Tiada data peribadi pengundi sebenar.
- Simulasi rasuah/lobi mesti memodelkan akibat (SPRM, mahkamah), bukan mengajar cara menyembunyikannya.

---

## 11. Arahan ringkas untuk AI Coding Agent

> Anda menyambung pembangunan **KERUSI: Jalan ke Putrajaya**, game vanilla JS yang sudah lengkap (80 modul).
> 1. Baca `docs/PANDUAN_INDUK_KERUSI.md`, `docs/REKA_BENTUK_GAME.md` dan `game/README.md`.
> 2. **Jangan tulis semula seni bina.** Tambah ciri melalui modul baharu dan corak pembalut; tambah modul dalam `index.html` dan `bina-artifak.sh` mengikut susunan.
> 3. Semak bahagian 4 (matriks status) sebelum membina; jangan duplikasi ciri yang ADA.
> 4. Ikut urutan 8.7. Satu pakej setiap pusingan.
> 5. Setiap perubahan struktur `S` perlu migrasi untuk simpanan lama.
> 6. Ikut Definisi Siap (bahagian 9). Laporkan hasil ujian sebenar, bukan andaian.
> 7. Ikut peraturan kandungan (bahagian 10).

---

## 12. Keputusan yang menunggu pemilik projek

Keputusan pemilik (20 Dis 2026):
1. **Sasaran wang:** tiada sasaran khusus.
2. **Gaji asas:** ikut kerjaya pilihan, minimum RM5,000 dan maksimum RM8,000 sebulan (dibayar sekali sebulan sejak 20 Dis 2026). ✅ Dibuat.
3. **Susut pengaruh melebihi 70:** setuju. ✅ Dibuat.
4. **Had kritik komponen:** tidak setuju; kekal seperti sedia ada.
5. **Butang masa:** "Minggu Seterusnya" diganti "Bulan Seterusnya". ✅ Dibuat.
6. **Masalah terkumpul:** semua masalah sebulan keluar pada awal bulan; setiap masalah bertempoh 3 bulan, jika diabaikan pengaruh/populariti turun. ✅ Dibuat (6.4.10.40).
7. **Tarikh di header:** bulan dan tahun sahaja, contohnya "April 2027". ✅ Dibuat (6.4.10.41).

Menunggu keputusan:
8. **Pencen jawatan kerajaan (SELESAI, 20 Dis 2026):** kadar pencen kini 60% gaji pokok bagi penggal pertama dan ditambah 10% bagi setiap penggal seterusnya, tanpa had. Setiap jawatan mempunyai satu rekod sendiri (Kaedah A): Exco dengan beberapa portfolio atau Menteri dengan beberapa kementerian dikira satu jawatan sahaja, dan rekod lama digabung secara automatik apabila simpanan lama dimuatkan. Pencen, gaji, elaun dan pendapatan sampingan semuanya dibayar sebulan sekali pada awal bulan. Kos operasi MB atau PM ialah RM15,000 sahaja (tidak lagi ditambah RM8,000 Exco), dan setiap jawatan parti dikira sekali sahaja.

Masih menunggu: mula pakej P0 (lejar wang).
