# Ketepatan Bahasa Melayu tinggi: pelan

Tarikh: 2026-12-07
Untuk: klon OpusClip (lihat `recon.md`). Ini ialah sudut jualan utama produk: transkrip dan kapsyen Bahasa Melayu yang betul tanpa perlu dibetulkan dengan tangan.

## Kenapa ini penting

Klip pendek hidup atau mati dengan kapsyennya. Penonton membaca kapsyen tanpa bunyi. Satu perkataan salah dalam kapsyen besar beranimasi lebih memalukan daripada video yang kabur. Alat global dilatih kebanyakannya dalam bahasa Inggeris. Pertuturan Malaysia pula bercampur: BM baku, loghat (utara, Kelantan, Terengganu, Sabah, Sarawak), Manglish, serta nama orang dan tempat tempatan.

## Sasaran (diukur, bukan dijanjikan)

| jenis audio | sasaran WER | contoh |
| --- | --- | --- |
| BM baku, satu penceramah, bunyi bersih | ≤ 8% | ucapan rasmi, berita |
| BM santai / podcast, 2-3 orang | ≤ 12% | sembang, temu bual |
| Campur kod BM-Inggeris (Manglish) | ≤ 15% | vlog, podcast muda |
| Loghat kuat (utara, Kelantan, dll.) | ≤ 20%, dilaporkan berasingan | ceramah kampung |
| Nama khas dalam kamus pengguna | ≥ 95% dieja betul | nama YB, tempat, jenama |
| Masa perkataan (untuk kapsyen) | ≤ 150 ms purata sisihan | sync kapsyen |

WER ialah peratus perkataan yang salah (ganti, hilang, tambah) berbanding transkrip yang disemak manusia. Ia diukur dengan `asr-eval/wer.py`.

## Langkah 1: set ujian sendiri (minggu 1)

Tanpa set ujian, "ketepatan tinggi" hanyalah slogan.

- Kumpul **40-60 klip, 2-5 minit setiap satu (kira-kira 2-3 jam audio)**, yang mewakili pelanggan sasaran: ceramah, podcast, vlog, siaran langsung, kuliah, sembang loghat. Hanya gunakan audio yang anda miliki atau ada kebenaran bertulis.
- Bahagikan mengikut kategori dalam jadual sasaran, supaya setiap kategori dilaporkan berasingan.
- Transkrip setiap klip **dengan tangan** (atau betulkan output mesin dengan teliti). Ejaan ikut DBP, dan simpan perkataan loghat seperti yang disebut (`tak`, `nak`, `hang`, `depa`).
- Simpan dalam `asr-eval/reference/<klip>.txt`. Jangan sekali-kali guna klip set ujian untuk melatih atau menala model.

## Langkah 2: pertandingan enjin (minggu 2)

Jalankan semua klip ujian melalui setiap calon, simpan output dalam `asr-eval/hypotheses/<enjin>/<klip>.txt`, kemudian jalankan:

```bash
python3 asr-eval/wer.py --show-errors 10
```

Calon untuk diuji (semuanya mengiklankan sokongan Bahasa Melayu; dakwaan vendor, belum disahkan):

| enjin | jenis | nota |
| --- | --- | --- |
| Whisper large-v3 / v3-turbo | model terbuka, hos sendiri | asas perbandingan |
| Mesolitica Malaysian Whisper | Whisper ditala untuk BM + Manglish | dilatih dengan data Malaysia; hos sendiri pada GPU |
| ElevenLabs Scribe | API | timestamp tahap perkataan, diarization |
| Speechmatics | API | Melayu termasuk loghat Malaysia/Singapura, model campuran EN-MS |
| Deepgram (`language=ms`) | API | timestamp, diarization |
| Azure Speech `ms-MY` | API | Custom Speech boleh dilatih dengan data berlabel |
| Soniox | API | harga rendah setiap jam |

Pilih berdasarkan **WER mengikut kategori + kos setiap minit + timestamp perkataan**, bukan purata keseluruhan sahaja. Sangat mungkin keputusannya hibrid: satu enjin untuk BM baku, satu lagi untuk Manglish.

## Langkah 3: lapisan pembetulan (minggu 3-4)

Enjin terbaik pun akan salah eja nama dan istilah tempatan. Tiga lapisan di atas ASR:

1. **Kamus pengguna (custom vocabulary).** Setiap ruang kerja ada senarai nama khas: nama orang, tempat, jenama, istilah. Ia dihantar sebagai *prompt* / *keyword boost* kepada enjin yang menyokongnya. Contoh: nama kawasan, nama wakil rakyat, nama program.
2. **Pembetulan LLM yang terkawal.** Hantar transkrip, bersama kamus dan konteks video (tajuk, genre), kepada LLM dengan arahan ketat: betulkan ejaan dan nama sahaja, **jangan ubah makna, susunan atau loghat**, dan kekalkan ID setiap perkataan supaya timestamp tidak rosak. Tolak sebarang output yang mengubah lebih daripada X% perkataan, dan kembali kepada transkrip asal.
3. **Penormal ejaan untuk kapsyen.** Pilihan pengguna: "Ejaan baku" (`tidak`, `hendak`) atau "Ikut sebutan" (`tak`, `nak`). Nombor ditulis sebagai angka atau perkataan. Singkatan: `yg` → `yang`.

Setiap lapisan mesti **menurunkan WER pada set ujian**, atau ia dibuang.

## Langkah 4: belajar daripada pembetulan pengguna (berterusan)

- Setiap kali pengguna membetulkan perkataan dalam editor kapsyen (S08), simpan pasangan *salah → betul* dengan kebenaran pengguna (tetapan privasi yang jelas).
- Perkataan yang kerap dibetulkan dalam satu ruang kerja ditambah secara automatik ke kamus pengguna itu.
- Data yang dipersetujui boleh digunakan kemudian untuk menala model sendiri (Mesolitica Whisper ialah titik mula yang baik). Ukur semula pada set ujian yang sama selepas setiap penalaan.

## Langkah 5: kawalan kualiti dalam produk

- **Skor keyakinan setiap perkataan.** Gariskan perkataan yang enjin kurang yakin dalam editor, supaya pengguna tahu di mana perlu semak.
- **Pengesanan bahasa setiap segmen,** supaya campur kod BM-Inggeris tidak dipaksa menjadi satu bahasa.
- **Papan pemuka dalaman.** WER mingguan pada set ujian, serta kadar pembetulan pengguna (perkataan dibetulkan ÷ jumlah perkataan) dalam produk sebenar. Inilah nombor yang anda jual: "pengguna kami membetulkan kurang daripada 1 dalam 20 perkataan".

## Apa yang boleh dijual

> "Kapsyen Bahasa Melayu yang betul, termasuk loghat dan Manglish, diuji pada X jam audio Malaysia sebenar."

Hanya buat dakwaan ini selepas nombornya diukur. Terbitkan kaedah ujian, bukan audio pelanggan.

## Kesan pada senarai ciri

`features.csv` dikemas kini: ketepatan BM, kamus pengguna, pembetulan LLM, dan pilihan ejaan kapsyen kini berstatus `must`. Pembelajaran daripada pembetulan pengguna dan penalaan model sendiri berstatus `should`.

## Sumber

- Mesolitica Malaysian Whisper: https://huggingface.co/mesolitica/malaysian-whisper-small
- AsyncSwitch, campur kod BM-Inggeris: https://arxiv.org/html/2506.14190v1
- ElevenLabs Scribe, Melayu: https://elevenlabs.io/speech-to-text/malay
- Speechmatics, Melayu: https://www.speechmatics.com/speech-to-text/malay
- Speechmatics EN-ZH-MS-TA: https://www.speechmatics.com/speech-to-text/english-mandarin-malay-tamil
- Deepgram, Melayu: https://deepgram.com/product/speech-to-text/malay
- Azure, sokongan bahasa: https://learn.microsoft.com/ms-my/azure/ai-services/speech-service/language-support
- Soniox, Melayu: https://soniox.com/speech-to-text/malay
