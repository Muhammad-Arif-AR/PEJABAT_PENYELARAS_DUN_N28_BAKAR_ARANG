# Panduan sambung Klip Melayu (supaya boleh guna betul-betul)

Sekarang app berjalan dalam **mod demo**. Mod demo tiada log masuk sebenar dan tiada bayaran sebenar, dan video tidak diproses. Panduan ini sambungkan app kepada akaun anda sendiri, satu fasa demi satu fasa.

Semua kunci rahsia anda masukkan sendiri di Vercel. **Jangan tampal kunci dalam chat.**

---

## Fasa 1: log masuk sebenar dan bayaran TNG (lebih kurang 20 minit)

Selepas fasa ini, orang boleh daftar dengan e-mel, nampak pakej, dan bayar melalui QR TNG anda. Anda pula boleh luluskan bayaran di halaman "Sahkan bayaran".

### 1. Buat projek Supabase (percuma)
1. Pergi ke **supabase.com** dan daftar, kemudian tekan **New project**.
2. Isi borang projek:
   - **Name:** `klip-melayu`
   - **Database password:** tekan *Generate*, dan simpan kata laluan itu di tempat selamat.
   - **Region:** **Southeast Asia (Singapore)**
3. Tekan **Create new project** dan tunggu sehingga siap (1 hingga 2 minit).

### 2. Pasang pangkalan data (sekali sahaja)
1. Di GitHub, buka repo ini, kemudian tukar *branch* kepada `claude/replica-skill-install-qx2xhn`.
2. Buka fail `supabase/pasang-sekali.sql`, kemudian tekan butang **Copy raw file** (ikon dua segi empat).
3. Di Supabase, buka menu kiri **SQL Editor**, kemudian **New query**.
4. Tampal semua teks itu, kemudian tekan **Run**.
5. Mesej yang betul ialah **"Success. No rows returned"**.
   - Kalau keluar ralat merah, ambil screenshot dan hantar kepada saya.
   - **Jangan Run kali kedua.**
   - Kalau anda sudah Run fail ini sebelum ini, dan saya kemudian beritahu ada kemas kini pangkalan data, jangan Run semula fail ini. Saya akan beri fail kecil yang berasingan untuk kemas kini itu.

### 3. Tetapkan alamat log masuk
Di Supabase, buka **Authentication → URL Configuration**, kemudian isi:
- **Site URL:**
  `https://pejabatpenyelarasdunn28baka-git-2593b5-muhammad-arif-s-projects.vercel.app`
- **Redirect URLs:** tekan *Add URL* dan masukkan dua alamat ini:
  - `https://pejabatpenyelarasdunn28baka-git-2593b5-muhammad-arif-s-projects.vercel.app/auth/callback`
  - `https://*-muhammad-arif-s-projects.vercel.app/auth/callback`

Bila anda ada domain sendiri nanti, tambah juga `https://domain-anda/auth/callback`.

### 4. Muat naik gambar QR TNG anda
1. Dalam app TNG, buka **Terima / DuitNow QR** dan simpan QR itu sebagai gambar (screenshot pun boleh, tapi potong supaya QR sahaja yang tinggal).
2. Namakan fail itu `qr-tng.png`.
3. Di GitHub, pada branch yang sama, buka folder `public/bayar/`, kemudian tekan **Add file → Upload files**.
4. Pilih `qr-tng.png`, kemudian tekan **Commit changes**.

Nota: QR ini akan dilihat oleh semua orang yang membuka halaman bayaran, dan memang begitu caranya.

### 5. Masukkan tetapan di Vercel
1. Di **Supabase**, buka **Project Settings → API**. Di situ ada tiga nilai untuk disalin: *Project URL*, kunci *anon public*, dan kunci *service_role*.
2. Di **Vercel**, buka projek anda, kemudian **Settings → Environment Variables**.
3. Tambah setiap baris dalam jadual di bawah. Tandakan **Production** dan **Preview**.

| Nama | Nilai |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | *Project URL* dari Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | kunci *anon public* |
| `SUPABASE_SERVICE_ROLE_KEY` | kunci *service_role*. **Rahsia: jangan kongsi dengan sesiapa.** |
| `NEXT_PUBLIC_SITE_URL` | alamat Site URL di langkah 3 |
| `TNG_QR_FILE` | `bayar/qr-tng.png` |
| `TNG_PAY_NAME` | nama anda seperti yang tertera dalam TNG |
| `ADMIN_EMAILS` | e-mel yang anda akan guna untuk log masuk |
| `CRON_SECRET` | sebarang teks rawak panjang (32 aksara atau lebih), contohnya dari penjana kata laluan |

### 6. Deploy semula
Di Vercel, buka **Deployments**, kemudian pilih deployment teratas → **⋯ → Redeploy**. Tetapan baharu hanya berkuat kuasa selepas langkah ini.

### 7. Cuba
1. Buka alamat Site URL, kemudian pergi ke **/masuk**.
2. Masukkan e-mel anda (yang sama dengan `ADMIN_EMAILS`), kemudian buka pautan yang dihantar ke e-mel.
   - **Buka pautan itu dalam pelayar yang sama** dengan tempat anda minta pautan. Kalau buka di pelayar lain, log masuk akan gagal.
   - E-mel percuma Supabase hanya boleh hantar beberapa e-mel sejam. Untuk ujian, itu sudah cukup.
3. Halaman **Bil** sepatutnya menunjukkan 4 pakej dan butang bayar TNG.
4. Cuba "beli" pakej Asas. Anda akan nampak QR dan nombor rujukan **KM-XXXXXX**.
5. Buka menu **Sahkan bayaran**. Bayaran tadi sepatutnya ada di situ untuk diluluskan.

Bila ada yang tak menjadi, hantar screenshot berserta nombor langkah.

---

## Fasa 2: proses video sebenar (selepas fasa 1 berjaya)

Fasa ini perlukan tiga akaun lagi. Saya akan pandu satu persatu bila anda sedia.

1. **Cloudflare R2:** tempat simpan video. Ada kuota percuma 10 GB.
2. **Anthropic API:** untuk betulkan transkrip dan pilih klip. Bayar ikut guna.
3. **Modal:** pelayan GPU yang memproses video. Ada kredit percuma setiap bulan. Langkah ini perlu dibuat dari komputer anda (satu arahan `modal deploy`).

## Fasa 3: sebelum buka kepada orang ramai

1. **Resend:** e-mel daripada nama dan domain anda sendiri (ganti e-mel percuma Supabase yang terhad).
2. **Domain sendiri:** contohnya `.my` atau `.com`.
3. **Halaman terma dan privasi:** isi nama syarikat dan alamat, dan minta peguam semak (PDPA 2010).
