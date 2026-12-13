# Pejabat Virtual — Pejabat Penyelaras DUN N28 Bakar Arang

Laman web pejabat virtual supaya rakyat boleh berurusan dengan pejabat penyelaras secara online.

## Kaunter
- **Lobi** — sambutan, waktu operasi, dan status kaunter fizikal (dibuka/ditutup) secara langsung
- **Aduan & Bantuan** — borang aduan/permohonan yang memberi nombor rujukan (cth `N28-A-XXXXXX`)
- **Semak Status** — jejak aduan atau temujanji guna nombor rujukan, dengan garis masa tindakan
- **Temujanji** — tempah slot; slot yang sudah diambil dan hari tutup disekat
- **Program**, **Direktori Agensi**, **Hubungi** (termasuk butang WhatsApp)
- **Panel Staf** — senarai aduan dan temujanji, tukar status dan tambah nota, statistik, eksport CSV

## Pembantu Harian (chatbot staf)
Tab **Pembantu** (selepas log masuk staf). Anda hanya beri arahan kepada **Imran** (Ketua Setiausaha Sulit), dan Imran mengagihkan kepada pegawai yang berkenaan mengikut bidang tugas. Contohnya, `sediakan kenyataan media isu banjir esok` akan diserahkan kepada Nurin dan `buat poster program` kepada Adam. Jika tiada pegawai yang sesuai, Imran uruskan sendiri. Butang **Tukar pegawai** membolehkan anda menukar pegawai.

Arahan lain yang difahami:

| Arahan | Fungsi |
|---|---|
| `hari ini` · `esok` · `minggu ini` | Ringkasan tugasan, temujanji, program, aduan baru |
| `tambah tugas hantar surat JKM esok` | Simpan tugasan (faham *esok, lusa, Isnin, 20/12, pukul 3 petang*) |
| `ingatkan saya call En. Ali pukul 3 petang` | Peringatan (notifikasi pelayar) |
| *(apa-apa arahan)* · `tambah tugas ...` | Imran agih kepada pegawai yang sesuai |
| `tukar 2 kepada Hana` · `minta Nurin ...` | Pilih atau tukar pegawai sendiri |
| `tugas` · `tugas Hana` · `pasukan` | Senarai tugasan, tugasan seorang staf, beban tugas pasukan |
| `staf` · `siapa urus poster?` | Carta organisasi, cari pegawai yang sesuai |
| `siap 2` · `padam 3` · `tunda 1 esok` | Urus tugasan |
| `nota ...` · `senarai nota` · `cari longkang` | Nota dan carian |
| `aduan baru` · `aduan tertunggak` · `temujanji` | Data dari kaunter rakyat |
| `N28-A-XXXXXX` · `status N28-A-XXXXXX selesai` | Lihat atau kemas kini aduan |

Imran memilih pegawai berdasarkan `kunci` (kata kunci) bagi setiap staf dalam `assets/config.js`. Tambah kata kunci di situ jika ada tugasan yang tersalah agih.

### Carta Organisasi
Tab **Carta** (selepas log masuk staf) memaparkan carta organisasi dan senarai tugasan 21 staf, termasuk bilangan tugasan aktif setiap pegawai. Butang **Cetak / PDF** menghasilkan versi cetakan. Salinan siap ada di `docs/carta-organisasi.png` dan `docs/carta-organisasi.pdf`.

### Pejabat Politik (21 orang)
Senarai staf, jawatan, unit dan tugasan disimpan dalam `assets/config.js` (`staf`). Terdapat 7 unit: Ketua Setiausaha Sulit (Imran), Setiausaha Politik (Zahra), Setiausaha Akhbar (Nurin), Pegawai Khas (Faris), Komunikasi Strategik (Yusuf), Penyelidikan dan Dasar (Harith), dan Pentadbiran (Salmah).

## Cara guna
Buka `index.html` dalam pelayar. Tiada pemasangan diperlukan. Boleh dihoskan percuma di GitHub Pages.

## Tetapan
Ubah maklumat pejabat di `assets/config.js`, iaitu nama penyelaras, alamat, telefon, WhatsApp, waktu operasi, slot temujanji, kawasan, program, agensi dan kata laluan staf. Gantikan semua teks bertanda `[ISI]`.

## ⚠️ Had prototaip
Data disimpan dalam `localStorage` pelayar, jadi aduan rakyat **hanya kelihatan pada peranti yang menghantarnya**. Kata laluan staf juga tidak selamat. Untuk kegunaan sebenar, perlu sambungkan ke pangkalan data atau pelayan (cth Supabase, Firebase atau Google Sheets) dan log masuk staf yang sebenar.
