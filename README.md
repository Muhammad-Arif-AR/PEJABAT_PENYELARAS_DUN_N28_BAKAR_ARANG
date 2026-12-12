# Pejabat Virtual — Pejabat Penyelaras DUN N28 Bakar Arang

Laman web pejabat virtual supaya rakyat boleh berurusan dengan pejabat penyelaras secara online.

## Kaunter
- **Lobi** — sambutan, waktu operasi, dan status kaunter fizikal (dibuka/ditutup) secara langsung
- **Aduan & Bantuan** — borang aduan/permohonan yang memberi nombor rujukan (cth `N28-A-XXXXXX`)
- **Semak Status** — jejak aduan atau temujanji guna nombor rujukan, dengan garis masa tindakan
- **Temujanji** — tempah slot; slot yang sudah diambil dan hari tutup disekat
- **Program**, **Direktori Agensi**, **Hubungi** (termasuk butang WhatsApp)
- **Panel Staf** — senarai aduan dan temujanji, tukar status dan tambah nota, statistik, eksport CSV

## Cara guna
Buka `index.html` dalam pelayar. Tiada pemasangan diperlukan. Boleh dihoskan percuma di GitHub Pages.

## Tetapan
Ubah maklumat pejabat di `assets/config.js`, iaitu nama penyelaras, alamat, telefon, WhatsApp, waktu operasi, slot temujanji, kawasan, program, agensi dan kata laluan staf. Gantikan semua teks bertanda `[ISI]`.

## ⚠️ Had prototaip
Data disimpan dalam `localStorage` pelayar, jadi aduan rakyat **hanya kelihatan pada peranti yang menghantarnya**. Kata laluan staf juga tidak selamat. Untuk kegunaan sebenar, perlu sambungkan ke pangkalan data atau pelayan (cth Supabase, Firebase atau Google Sheets) dan log masuk staf yang sebenar.
