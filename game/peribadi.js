// ============================================================
// KEMAHIRAN (tambahan), PERNIAGAAN PERIBADI & PELABURAN PERIBADI
// - Kelebihan kemahiran: tahap 5 dan 10 membuka kesan pasif setiap minggu.
// - Latihan tambahan: bengkel, mentor, buku, kursus luar negara, program pengajian (beberapa minggu).
// - Perniagaan: beli, naik taraf (tahap 1–3), urus, jual. Untung/rugi setiap minggu masuk duit sendiri.
// - Pelaburan: ASB, saham, emas, hartanah sewa, bon kerajaan, kripto; nilai turun naik setiap minggu.
// ============================================================

// ---------- Kelebihan kemahiran ----------
// t5 / t10: teks kelebihan; f(tahap): kesan mingguan (dipanggil setiap minggu)
const KELEBIHAN = {
  pidato: { t5: "Pengaruh parti +0.1 seminggu", t10: "Pengaruh parti +0.25 seminggu", f: (n) => tambahPengaruh(n >= 10 ? 0.25 : 0.1) },
  media: { t5: "Tular +0.3 seminggu", t10: "Tular +0.6 seminggu", f: (n) => (S.viral = clamp(S.viral + (n >= 10 ? 0.6 : 0.3), -50, 50)) },
  bahasa: { t5: "Sokongan pengundi Cina & India naik sedikit setiap minggu", t10: "Kesan berganda", f: (n) => kesanKaum(null, { cina: n >= 10 ? 0.04 : 0.02, india: n >= 10 ? 0.04 : 0.02, melayu: 0 }) },
  debat: { t5: "Isu negatif kurang menjejaskan (tular negatif dipulihkan +0.2/mgg)", t10: "+0.5/mgg", f: (n) => { if (S.viral < 0) S.viral = Math.min(0, S.viral + (n >= 10 ? 0.5 : 0.2)); } },
  krisis: { t5: "Risiko SPRM susut lebih cepat", t10: "Lebih cepat lagi", f: (n) => (S.sprm = Math.max(0, S.sprm - (n >= 10 ? 0.4 : 0.15))) },
  rangkaian: { t5: "Derma penyokong RM1,000 seminggu ke duit sendiri", t10: "RM3,000 seminggu", f: (n) => pendapatanPeribadi(n >= 10 ? 3000 : 1000, "Rangkaian penderma (kelebihan Rangkaian)") },
  rundingan: { t5: "Hubungan gabungan +0.3 seminggu", t10: "+0.6 seminggu", f: (n) => typeof ubahHub === "function" && ubahHub(n >= 10 ? 0.6 : 0.3) },
  kepimpinan: { t5: "Jentera bertambah sendiri sekali-sekala", t10: "Lebih kerap", f: (n) => { if (S.jentera < 10 && Math.random() < (n >= 10 ? 0.12 : 0.05)) S.jentera++; } },
  strategi: { t5: "Sokongan DM paling lemah naik +0.1 seminggu", t10: "+0.25 seminggu", f: (n) => { const i = DM.map((_, i) => i).sort((a, b) => sok(a) - sok(b))[0]; if (i != null) S.bonus[i] += n >= 10 ? 0.25 : 0.1; } },
  data: { t5: "Susutan sokongan mingguan berkurang", t10: "Berkurang lagi", f: (n) => kesanSemua(n >= 10 ? 0.05 : 0.02) },
  pentadbiran: { t5: "Peruntukan wakil rakyat +RM500 seminggu (kecekapan pejabat)", t10: "+RM2,000 seminggu", f: (n) => { if (S.adun) S.peruntukan += n >= 10 ? 2000 : 500; } },
  ekonomi: { t5: "Pulangan pelaburan peribadi +10%", t10: "+25%", f: () => {} },
  undang: { t5: "Integriti naik perlahan", t10: "Lebih cepat", f: (n) => (S.integ = clamp(S.integ + (n >= 10 ? 0.15 : 0.05), 0, 100)) },
  integriti: { t5: "Risiko SPRM daripada perniagaan berkurang separuh", t10: "Tiada risiko SPRM perniagaan", f: () => {} },
  antarabangsa: { t5: "Pelaburan & perniagaan luar negara dibuka", t10: "Pulangan luar negara +20%", f: () => {} },
  agama: { t5: "Sokongan pengundi Melayu naik sedikit setiap minggu", t10: "Kesan berganda", f: (n) => kesanKaum(null, { melayu: n >= 10 ? 0.04 : 0.02, cina: 0, india: 0, lain: 0 }) },
  kebajikan: { t5: "Sokongan semua DM +0.03 seminggu", t10: "+0.08 seminggu", f: (n) => kesanSemua(n >= 10 ? 0.08 : 0.03) },
  belia: { t5: "Ahli parti baru setiap minggu", t10: "Lebih ramai", f: (n) => { if (adaParti() && typeof ahliBaru === "function") ahliBaru(n >= 10 ? 5 : 2); } },
  budaya: { t5: "Sokongan pengundi lain-lain (Bumiputera) naik sedikit", t10: "Kesan berganda", f: (n) => kesanKaum(null, { lain: n >= 10 ? 0.05 : 0.02, melayu: 0, cina: 0, india: 0 }) },
  perniagaan: { t5: "Untung perniagaan peribadi +15%", t10: "+35%", f: () => {} },
  dana: { t5: "Tabung parti +RM2,000 seminggu", t10: "+RM6,000 seminggu", f: (n) => typeof masukDana === "function" && masukDana(n >= 10 ? 6000 : 2000, "kelebihan Kutipan Dana", true) },
  stamina: { t5: "+5 XP seminggu kepada satu kemahiran rawak", t10: "+12 XP seminggu", f: (n) => xp(KEMAHIRAN[rint(0, KEMAHIRAN.length - 1)].id, n >= 10 ? 12 : 5) },
  // Kemahiran tambahan
  penulisan: { t5: "Tular +0.2 seminggu", t10: "+0.5 seminggu", f: (n) => (S.viral = clamp(S.viral + (n >= 10 ? 0.5 : 0.2), -50, 50)) },
  pr: { t5: "Hubungan gabungan +0.15 & tular +0.1 seminggu", t10: "+0.3 & +0.2", f: (n) => { typeof ubahHub === "function" && ubahHub(n >= 10 ? 0.3 : 0.15); S.viral = clamp(S.viral + (n >= 10 ? 0.2 : 0.1), -50, 50); } },
  visual: { t5: "Tabung parti +RM1,000 seminggu (bahan kempen)", t10: "+RM3,000 seminggu", f: (n) => typeof masukDana === "function" && masukDana(n >= 10 ? 3000 : 1000, "kelebihan Reka Grafik & Video", true) },
  organisasi: { t5: "3 ahli baru seminggu", t10: "8 ahli baru seminggu", f: (n) => { if (adaParti() && typeof ahliBaru === "function") ahliBaru(n >= 10 ? 8 : 3); } },
  pengundi: { t5: "Sokongan semua DM +0.03 seminggu", t10: "+0.06 seminggu", f: (n) => kesanSemua(n >= 10 ? 0.06 : 0.03) },
  risikan: { t5: "Pengaruh +0.08 & hubungan gabungan +0.1 seminggu", t10: "+0.2 & +0.25", f: (n) => { tambahPengaruh(n >= 10 ? 0.2 : 0.08); typeof ubahHub === "function" && ubahHub(n >= 10 ? 0.25 : 0.1); } },
  protokol: { t5: "Pengaruh +0.08 seminggu", t10: "+0.2 seminggu", f: (n) => tambahPengaruh(n >= 10 ? 0.2 : 0.08) },
  kewangan: { t5: "Penjimatan RM800 seminggu ke duit sendiri", t10: "RM2,500 seminggu", f: (n) => pendapatanPeribadi(n >= 10 ? 2500 : 800, "Penjimatan perbelanjaan (kelebihan Kewangan Awam)") },
  teknologi: { t5: "+4 XP Media & +4 XP Analisis Data seminggu", t10: "+10 XP setiap satu", f: (n) => { xp("media", n >= 10 ? 10 : 4); xp("data", n >= 10 ? 10 : 4); } },
  alam: { t5: "Sokongan semua DM +0.02 seminggu", t10: "+0.05 seminggu", f: (n) => kesanSemua(n >= 10 ? 0.05 : 0.02) },
  kesihatan: { t5: "Sokongan semua DM +0.02 seminggu", t10: "+0.05 seminggu", f: (n) => kesanSemua(n >= 10 ? 0.05 : 0.02) },
  pendidikan: { t5: "2 ahli baru & +3 XP kemahiran rawak seminggu", t10: "4 ahli & +8 XP", f: (n) => { if (adaParti() && typeof ahliBaru === "function") ahliBaru(n >= 10 ? 4 : 2); xp(KEMAHIRAN[rint(0, KEMAHIRAN.length - 1)].id, n >= 10 ? 8 : 3); } },
  keselamatan: { t5: "Risiko SPRM -0.1 & integriti +0.03 seminggu", t10: "-0.25 & +0.08", f: (n) => { S.sprm = Math.max(0, S.sprm - (n >= 10 ? 0.25 : 0.1)); S.integ = clamp(S.integ + (n >= 10 ? 0.08 : 0.03), 0, 100); } },
  perancangan: { t5: "Peruntukan wakil rakyat +RM1,000 seminggu", t10: "+RM3,000 seminggu", f: (n) => { if (S.adun) S.peruntukan += n >= 10 ? 3000 : 1000; } },
  pertanian: { t5: "Sokongan Melayu & Bumiputera +0.02 seminggu", t10: "+0.04", f: (n) => kesanKaum(null, { melayu: n >= 10 ? 0.04 : 0.02, lain: n >= 10 ? 0.04 : 0.02, cina: 0, india: 0 }) },
  dakwah: { t5: "Pengaruh +0.05 & sokongan Melayu +0.02 seminggu", t10: "+0.12 & +0.04", f: (n) => { tambahPengaruh(n >= 10 ? 0.12 : 0.05); kesanKaum(null, { melayu: n >= 10 ? 0.04 : 0.02, cina: 0, india: 0, lain: 0 }); } },
  sukarelawan: { t5: "Jentera bertambah sendiri sekali-sekala", t10: "Lebih kerap", f: (n) => { if (S.jentera < 10 && Math.random() < (n >= 10 ? 0.1 : 0.04)) S.jentera++; } },
  wanita: { t5: "Sokongan semua DM +0.02 seminggu", t10: "+0.05 seminggu", f: (n) => kesanSemua(n >= 10 ? 0.05 : 0.02) },
  luarBandar: { t5: "Sokongan Melayu & Bumiputera +0.02 seminggu", t10: "+0.05", f: (n) => kesanKaum(null, { melayu: n >= 10 ? 0.05 : 0.02, lain: n >= 10 ? 0.05 : 0.02, cina: 0, india: 0 }) },
  pekerja: { t5: "Sokongan Cina & India +0.02 seminggu", t10: "+0.04", f: (n) => kesanKaum(null, { cina: n >= 10 ? 0.04 : 0.02, india: n >= 10 ? 0.04 : 0.02, melayu: 0, lain: 0 }) },
  emosi: { t5: "Hubungan gabungan +0.15 & integriti +0.03 seminggu", t10: "+0.35 & +0.08", f: (n) => { typeof ubahHub === "function" && ubahHub(n >= 10 ? 0.35 : 0.15); S.integ = clamp(S.integ + (n >= 10 ? 0.08 : 0.03), 0, 100); } },
  masa: { t5: "+5 XP seminggu kepada kemahiran paling lemah", t10: "+12 XP", f: (n) => { const k = [...KEMAHIRAN].sort((a, b) => lvl(a.id) - lvl(b.id))[0]; xp(k.id, n >= 10 ? 12 : 5); } },
  pelaburan: { t5: "Pulangan pelaburan peribadi +10%", t10: "+25%", f: () => {} },
};
// Kelebihan pasif bagi kemahiran tambahan A–K, ikut jenis
const _dua = (n, a, b) => (n >= 10 ? b : a);
const JENIS_KELEBIHAN = {
  pengaruh: { t5: "Pengaruh +0.05 seminggu", t10: "+0.12", f: (n) => tambahPengaruh(_dua(n, 0.05, 0.12)) },
  dm: { t5: "Sokongan semua DM +0.015 seminggu", t10: "+0.035", f: (n) => kesanSemua(_dua(n, 0.015, 0.035)) },
  lemah: { t5: "DM paling lemah +0.06 seminggu", t10: "+0.15", f: (n) => { const i = DM.map((_, i) => i).sort((a, b) => sok(a) - sok(b))[0]; if (i != null) S.bonus[i] += _dua(n, 0.06, 0.15); } },
  hub: { t5: "Hubungan gabungan +0.1 seminggu", t10: "+0.25", f: (n) => typeof ubahHub === "function" && ubahHub(_dua(n, 0.1, 0.25)) },
  jentera: { t5: "Jentera bertambah sekali-sekala", t10: "Lebih kerap", f: (n) => { if (S.jentera < 10 && Math.random() < _dua(n, 0.02, 0.05)) S.jentera++; } },
  xpLemah: { t5: "+3 XP seminggu kepada kemahiran paling lemah", t10: "+7 XP", f: (n) => { const k = KEMAHIRAN.reduce((a, b) => (lvl(b.id) < lvl(a.id) ? b : a)); xp(k.id, _dua(n, 3, 7)); } },
  viral: { t5: "Tular +0.1 seminggu", t10: "+0.25", f: (n) => (S.viral = clamp(S.viral + _dua(n, 0.1, 0.25), -50, 50)) },
  viralPulih: { t5: "Tular negatif dipulihkan +0.2 seminggu", t10: "+0.5", f: (n) => { if (S.viral < 0) S.viral = Math.min(0, S.viral + _dua(n, 0.2, 0.5)); } },
  integ: { t5: "Integriti +0.03 seminggu", t10: "+0.08", f: (n) => (S.integ = clamp(S.integ + _dua(n, 0.03, 0.08), 0, 100)) },
  sprm: { t5: "Risiko SPRM -0.08 seminggu", t10: "-0.2", f: (n) => (S.sprm = Math.max(0, S.sprm - _dua(n, 0.08, 0.2))) },
  peruntukan: { t5: "Peruntukan wakil rakyat +RM500 seminggu", t10: "+RM1,500", f: (n) => { if (S.adun) S.peruntukan += _dua(n, 500, 1500); } },
  ahli: { t5: "2 ahli baru seminggu", t10: "5 ahli baru", f: (n) => { if (adaParti() && typeof ahliBaru === "function") ahliBaru(_dua(n, 2, 5)); } },
  wang: { t5: "RM500 seminggu ke duit sendiri", t10: "RM1,500", f: (n) => pendapatanPeribadi(_dua(n, 500, 1500), "Kelebihan kemahiran kewangan") },
  dana: { t5: "Tabung parti +RM800 seminggu", t10: "+RM2,500", f: (n) => typeof masukDana === "function" && masukDana(_dua(n, 800, 2500), "kelebihan kertas kerja", true) },
  bukanMelayu: { t5: "Sokongan Cina, India & lain-lain +0.015", t10: "+0.035", f: (n) => kesanKaum(null, { melayu: 0, cina: _dua(n, 0.015, 0.035), india: _dua(n, 0.015, 0.035), lain: _dua(n, 0.015, 0.035) }) },
};
KEMAHIRAN.forEach((k) => { if (!KELEBIHAN[k.id] && k.jenis) KELEBIHAN[k.id] = JENIS_KELEBIHAN[k.jenis]; });
const gandaKelebihan = (id, a5, a10) => (lvl(id) >= 10 ? a10 : lvl(id) >= 5 ? a5 : 1);
function pendapatanPeribadi(amt, ket) { amt = Math.round(amt); if (!amt) return; S.wang += amt; catatAkaun(amt > 0 ? "masuk" : "keluar", Math.abs(amt), ket, "mingguan"); }

// ---------- Latihan tambahan ----------
const LATIHAN = [
  { id: "buku", ikon: "📚", nama: "Baca buku & kertas kajian", kos: 500, xp: 20, cd: 1, teks: "+20 XP satu kemahiran" },
  { id: "bengkel", ikon: "🛠️", nama: "Bengkel intensif 2 hari", kos: 5000, xp: 60, cd: 2, teks: "+60 XP satu kemahiran" },
  { id: "mentor", ikon: "🧓", nama: "Bimbingan pemimpin senior", kos: 8000, xp: 50, dua: true, cd: 4, min: 25, teks: "+50 XP kemahiran pilihan & +50 XP Kepimpinan (perlu pengaruh 25)" },
  { id: "luar", ikon: "✈️", nama: "Kursus eksekutif luar negara", kos: 40000, xp: 150, cd: 12, teks: "+150 XP kemahiran pilihan, +30 XP Antarabangsa" },
];
// Program pengajian: setiap bidang ada 4 tahap (Diploma → Ijazah Sarjana Muda → Sarjana → PhD).
// Syarat: Sarjana perlu mana-mana Ijazah; PhD perlu mana-mana Sarjana. Tamat PhD = gelaran "Dr.".
const BIDANG_PENGAJIAN = [
  { id: "politik", nama: "Sains Politik", skill: ["strategi", "pidato", "data"] },
  { id: "undang", nama: "Undang-undang", skill: ["undang", "integriti", "debat"], gelar: { ijazah: "Ijazah Sarjana Muda Undang-undang (LLB)", sarjana: "Sarjana Undang-undang (LLM)" } },
  { id: "ekonomi", nama: "Ekonomi", skill: ["ekonomi", "data", "strategi"] },
  { id: "pentadbiran", nama: "Pentadbiran Awam", skill: ["pentadbiran", "undang", "kepimpinan"] },
  { id: "islam", nama: "Pengajian Islam", skill: ["agama", "pidato", "integriti"] },
  { id: "media", nama: "Komunikasi & Media", skill: ["media", "pidato", "bahasa"] },
  { id: "perniagaan", nama: "Pentadbiran Perniagaan", skill: ["perniagaan", "ekonomi", "kepimpinan"], gelar: { sarjana: "Sarjana Pentadbiran Perniagaan (MBA)" } },
  { id: "kewangan", nama: "Kewangan & Perakaunan", skill: ["dana", "ekonomi", "integriti"] },
  { id: "antarabangsa", nama: "Hubungan Antarabangsa", skill: ["antarabangsa", "bahasa", "rundingan"] },
  { id: "data", nama: "Sains Data & Teknologi", skill: ["data", "strategi", "media"] },
  { id: "sosial", nama: "Kerja Sosial & Pembangunan Masyarakat", skill: ["kebajikan", "belia", "budaya"] },
  { id: "pendidikan", nama: "Pendidikan", skill: ["pidato", "belia", "kepimpinan"] },
  { id: "krisis", nama: "Pengurusan Keselamatan & Krisis", skill: ["krisis", "kepimpinan", "strategi"] },
  { id: "budaya", nama: "Sejarah & Kebudayaan", skill: ["budaya", "bahasa", "agama"] },
  { id: "sukan", nama: "Sains Sukan & Rekreasi", skill: ["stamina", "belia", "kepimpinan"] },
  { id: "rundingan", nama: "Pengurusan Konflik & Rundingan", skill: ["rundingan", "rangkaian", "debat"] },
  { id: "alam", nama: "Sains Alam Sekitar", skill: ["alam", "pertanian", "luarBandar"] },
  { id: "kesihatan", nama: "Kesihatan Awam", skill: ["kesihatan", "kebajikan", "wanita"] },
  { id: "perancangan", nama: "Perancangan Bandar & Wilayah", skill: ["perancangan", "pentadbiran", "luarBandar"] },
  { id: "kejuruteraan", nama: "Kejuruteraan & Teknologi", skill: ["teknologi", "perancangan", "data"] },
  { id: "pertanian", nama: "Sains Pertanian", skill: ["pertanian", "luarBandar", "ekonomi"] },
  { id: "dakwah", nama: "Dakwah & Kepimpinan Islam", skill: ["dakwah", "agama", "pidato"] },
  { id: "kewanganAwam", nama: "Perakaunan & Kewangan Awam", skill: ["kewangan", "pelaburan", "integriti"] },
  { id: "pr", nama: "Perhubungan Awam & Pengiklanan", skill: ["pr", "penulisan", "visual"] },
  { id: "sosiologi", nama: "Sosiologi & Antropologi", skill: ["sosiologi", "demografi", "kajianMasyarakat"] },
  { id: "psikologi", nama: "Psikologi", skill: ["psikologi", "urusEmosi", "dengar"] },
  { id: "statistik", nama: "Statistik & Kaedah Penyelidikan", skill: ["statistik", "penyelidikan", "kumpulData"] },
  { id: "strategik", nama: "Pengajian Strategik & Keselamatan", skill: ["geopolitik", "pemikiranStrategik", "risiko"] },
  { id: "projek", nama: "Pengurusan Projek & Acara", skill: ["projek", "acara", "logistik"] },
  { id: "ai", nama: "Kecerdasan Buatan & Sains Komputer", skill: ["ai", "data", "teknologi"] },
  { id: "dasarAwam", nama: "Dasar Awam & Tadbir Urus", skill: ["analisisDasar", "prestasi", "sistemMalaysia"] },
  { id: "perlembagaan", nama: "Undang-undang Perlembagaan", skill: ["perlembagaan", "parlimen", "persekutuan"] },
];
const TAHAP_PENGAJIAN = [
  { id: "diploma", nama: "Diploma", kos: 25000, mgg: 8, naik: 1, bil: 2, pengaruh: 1 },
  { id: "ijazah", nama: "Ijazah Sarjana Muda", kos: 60000, mgg: 14, naik: 1, bil: 3, pengaruh: 2 },
  { id: "sarjana", nama: "Sarjana", kos: 100000, mgg: 18, naik: 1, bil: 3, pengaruh: 3, xp: 50, perlu: "ijazah" },
  { id: "phd", nama: "PhD (Doktor Falsafah)", kos: 200000, mgg: 36, naik: 2, bil: 3, pengaruh: 5, integ: 2, perlu: "sarjana" },
];
const PENGAJIAN = TAHAP_PENGAJIAN.flatMap((T) => BIDANG_PENGAJIAN.map((B) => ({
  id: `${T.id}_${B.id}`, tahap: T.id, bidang: B.id, nama: B.gelar?.[T.id] || (T.id === "phd" ? `PhD ${B.nama}` : `${T.nama} ${B.nama}`),
  kos: T.kos, mgg: T.mgg, skill: B.skill.slice(0, T.bil), naik: T.naik, pengaruh: T.pengaruh, xp: T.xp, integ: T.integ, perlu: T.perlu,
})));
const KAEDAH_PENGAJIAN = { penuh: { nama: "Sepenuh masa", kos: 1, mgg: 1 }, separuh: { nama: "Separuh masa", kos: 0.75, mgg: 1.6 } };
function ijazahSaya() {
  const lama = { diploma: "diploma_pentadbiran", ijazah: "ijazah_politik", mba: "sarjana_perniagaan", phd: "phd_pentadbiran" }; // migrasi simpanan lama
  S.ijazah = (S.ijazah || []).map((x) => lama[x] || x);
  pengajianSaya().forEach((G) => { if (lama[G.id]) G.id = lama[G.id]; });
  return S.ijazah;
}
// Pengajian serentak tanpa had: S.pengajianL [{id, mula, tamat, kaedah}] (migrasi daripada S.pengajian tunggal)
function pengajianSaya() {
  S.pengajianL ??= [];
  if (S.pengajian) { S.pengajianL.push(S.pengajian); S.pengajian = null; }
  return S.pengajianL;
}
const adaTahap = (t) => ijazahSaya().some((x) => x.startsWith(t + "_") || (t === "ijazah" && /^(sarjana|phd)_/.test(x)) || (t === "sarjana" && x.startsWith("phd_")));
const bilPhD = () => ijazahSaya().filter((x) => x.startsWith("phd_")).length;
function gelaranAkademik() { const n = bilPhD(); return n ? "Dr." : ""; }
function sebabTakLayakPengajian(P) {
  if (ijazahSaya().includes(P.id)) return "sudah tamat";
  if (pengajianSaya().some((G) => G.id === P.id)) return "sedang dipelajari";
  if (P.perlu && !adaTahap(P.perlu)) return `perlu ${P.perlu === "ijazah" ? "Ijazah Sarjana Muda" : "Sarjana"} dahulu (mana-mana bidang)`;
  return null;
}
function latihTambahan(id) {
  const L = LATIHAN.find((x) => x.id === id), sk = $("#latih-skill")?.value;
  if (!L || !sk) return;
  if (L.min && S.pengaruh < L.min) return toast(`Perlu pengaruh ${L.min}.`);
  if (sejukLagi("latih_" + id, L.cd)) return render();
  if (!bayar(L.kos, "sendiri")) { S.cd["latih_" + id] = -99; return render(); }
  xp(sk, L.xp); if (L.dua) xp("kepimpinan", 50); if (id === "luar") xp("antarabangsa", 30);
  log(`${L.ikon} ${L.nama}: +${L.xp} XP ${KEMAHIRAN.find((k) => k.id === sk).nama}.`, "baik");
  simpan(); render();
}
function daftarPengajian(id) {
  id ??= `${$("#pj-tahap")?.value}_${$("#pj-bidang")?.value}`;
  const P = PENGAJIAN.find((x) => x.id === id); if (!P) return;
  const sebab = sebabTakLayakPengajian(P); if (sebab) return toast(`${P.nama}: ${sebab}.`);
  const K = KAEDAH_PENGAJIAN[$("#pj-kaedah")?.value || "penuh"], kos = Math.round(P.kos * K.kos), mgg = Math.round(P.mgg * K.mgg);
  if (!bayar(kos, "sendiri")) return render();
  pengajianSaya().push({ id, mula: S.minggu, tamat: S.minggu + mgg, kaedah: K === KAEDAH_PENGAJIAN.separuh ? "separuh" : "penuh" });
  log(`🎓 Mendaftar ${P.nama} (${K.nama.toLowerCase()}, ${mgg} minggu, ${RM(kos)}).`, "baik"); simpan(); render();
}
function semakPengajian() {
  ijazahSaya();
  [...pengajianSaya()].forEach(semakSatuPengajian);
}
function semakSatuPengajian(G) {
  const buang = () => { S.pengajianL = pengajianSaya().filter((x) => x !== G); };
  const P = PENGAJIAN.find((x) => x.id === G.id); if (!P) return buang();
  P.skill.forEach((s) => xp(s, G.kaedah === "separuh" ? 2 : 4)); // belajar setiap minggu
  if (S.minggu >= G.tamat) {
    const drBaru = P.tahap === "phd" && !bilPhD();
    P.skill.forEach((s) => { lvl(s); S.skill[s].lvl = Math.min(10, S.skill[s].lvl + P.naik); if (P.xp) xp(s, P.xp); });
    S.ijazah.push(G.id); buang(); tambahPengaruh(P.pengaruh);
    if (P.integ) S.integ = clamp(S.integ + P.integ, 0, 100);
    const naikTeks = `${P.skill.map((s) => KEMAHIRAN.find((k) => k.id === s).nama).join(", ")} naik ${P.naik} tahap`;
    log(`🎓 Tamat ${P.nama}! ${naikTeks}.${drBaru ? " Anda kini bergelar Dr." : ""}`, "baik penting");
    modal("🎓 Konvokesyen", `<p>Tahniah, anda tamat <b>${esc(P.nama)}</b>.</p>${drBaru ? `<p>🎓 Anda kini bergelar <b>Dr.</b> — nama anda: <b>${esc(namaPenuh())}</b></p>` : P.tahap === "phd" ? `<p>Ini PhD anda yang ke-${bilPhD()}.</p>` : ""}<p class="kecil">${esc(naikTeks)} · pengaruh +${P.pengaruh}${P.integ ? ` · integriti +${P.integ}` : ""}.</p>`);
    if (drBaru) { S.viral = clamp(S.viral + 2, -50, 50); kesanSemua(0.3); }
  }
}

// ---------- Perniagaan peribadi ----------
const PERNIAGAAN = [
  { id: "makan", ikon: "🍜", nama: "Kedai makan", modal: 50000, kadar: 0.3, risiko: 0.5 },
  { id: "runcit", ikon: "🏪", nama: "Kedai runcit / mini market", modal: 80000, kadar: 0.25, risiko: 0.3 },
  { id: "butik", ikon: "👗", nama: "Butik pakaian", modal: 60000, kadar: 0.28, risiko: 0.5 },
  { id: "bengkel", ikon: "🔧", nama: "Bengkel kereta", modal: 120000, kadar: 0.24, risiko: 0.35 },
  { id: "tuisyen", ikon: "📖", nama: "Pusat tuisyen", modal: 90000, kadar: 0.22, risiko: 0.25 },
  { id: "homestay", ikon: "🏡", nama: "Homestay & chalet", modal: 250000, kadar: 0.18, risiko: 0.3 },
  { id: "durian", ikon: "🌳", nama: "Ladang durian", modal: 200000, kadar: 0.2, risiko: 0.6 },
  { id: "pelancongan", ikon: "🧳", nama: "Agensi pelancongan & umrah", modal: 150000, kadar: 0.22, risiko: 0.45 },
  { id: "it", ikon: "💻", nama: "Syarikat IT & aplikasi", modal: 300000, kadar: 0.3, risiko: 0.7, syarat: ["data", 3] },
  { id: "pembinaan", ikon: "🏗️", nama: "Syarikat pembinaan (kontrak kerajaan)", modal: 500000, kadar: 0.28, risiko: 0.4, kontrak: true },
  { id: "eksport", ikon: "🚢", nama: "Syarikat import-eksport", modal: 400000, kadar: 0.24, risiko: 0.5, syarat: ["antarabangsa", 5] },
];
const NAIK_TARAF = [0, 1, 1.8, 3]; // pengganda untung ikut tahap
function bisnesData() { return (S.bisnes ??= {}); }
function bukaBisnes(id) {
  const P = PERNIAGAAN.find((x) => x.id === id), B = bisnesData(); if (!P || B[id]) return;
  if (P.syarat && lvl(P.syarat[0]) < P.syarat[1]) return toast(`Perlu kemahiran ${P.syarat[0]} tahap ${P.syarat[1]}.`);
  if (!bayar(P.modal, "sendiri")) return render();
  B[id] = { tahap: 1, mula: S.minggu, untung: 0, urus: -99 };
  xp("perniagaan", 15); log(`${P.ikon} Anda membuka ${P.nama} (modal ${RM(P.modal)}).`, "baik"); simpan(); render();
}
const kosNaik = (P, t) => Math.round(P.modal * (t === 1 ? 0.8 : 1.5));
function naikBisnes(id) {
  const P = PERNIAGAAN.find((x) => x.id === id), b = bisnesData()[id]; if (!b || b.tahap >= 3) return;
  if (!bayar(kosNaik(P, b.tahap), "sendiri")) return render();
  b.tahap++; xp("perniagaan", 12); log(`${P.ikon} ${P.nama} dinaik taraf ke tahap ${b.tahap}.`, "baik"); simpan(); render();
}
function urusBisnes(id) {
  const b = bisnesData()[id]; if (!b) return;
  if (b.urus === S.minggu) return toast("Sudah diurus minggu ini.");
  b.urus = S.minggu; xp("perniagaan", 6); xp("ekonomi", 3); toast("Untung minggu ini naik 25% (urus sendiri)."); simpan(); render();
}
function jualBisnes(id) {
  const P = PERNIAGAAN.find((x) => x.id === id), b = bisnesData()[id]; if (!b) return;
  const nilai = Math.round((P.modal + (b.tahap > 1 ? kosNaik(P, 1) : 0) + (b.tahap > 2 ? kosNaik(P, 2) : 0)) * rnd(0.7, 1.2) * naik("perniagaan", 0.03));
  delete bisnesData()[id]; pendapatanPeribadi(nilai, `Jual ${P.nama}`);
  log(`${P.ikon} ${P.nama} dijual pada ${RM(nilai)}.`); simpan(); render();
}
function untungBisnes(id, anggar) {
  const P = PERNIAGAAN.find((x) => x.id === id), b = bisnesData()[id];
  let u = (P.modal * P.kadar / 52) * NAIK_TARAF[b.tahap] * naik("perniagaan", 0.05) * gandaKelebihan("perniagaan", 1.15, 1.35) * (1 + 0.1 * ganda("ekonomiPeg"));
  if (P.kontrak && (kerajaanNegeri() || kerajaanPusatKita())) u *= 1.6;
  if (!anggar) { u *= 1 + rnd(-P.risiko, P.risiko) * 1.4; if (b.urus === S.minggu - 1) u *= 1.25; }
  return u;
}
function bisnesMingguan() {
  const B = bisnesData(); let jum = 0;
  Object.keys(B).forEach((id) => {
    const P = PERNIAGAAN.find((x) => x.id === id); if (!P) return;
    const u = untungBisnes(id); B[id].untung += u; jum += u;
    // Kontrak kerajaan semasa berkuasa: risiko konflik kepentingan
    if (P.kontrak && (kerajaanNegeri() || kerajaanPusatKita())) S.sprm += lvl("integriti") >= 10 ? 0 : lvl("integriti") >= 5 ? 0.1 : 0.25;
    if (Math.random() < 0.01 * P.risiko) { const r = Math.round(P.modal * rnd(0.05, 0.2)); jum -= r; log(`⚠️ ${P.nama}: kerugian luar jangka ${RM(r)} (banjir / kecurian / pelanggan lari).`, "buruk"); }
  });
  if (jum) pendapatanPeribadi(jum, `Untung/rugi perniagaan peribadi (${Object.keys(B).length})`);
  return jum;
}

// ---------- Pelaburan peribadi ----------
const PELABURAN = [
  { id: "asb", ikon: "🏦", nama: "ASB / unit amanah", drift: 0.05, vol: 0.002, had: 300000, teks: "Stabil ~5% setahun, had RM300,000" },
  { id: "bon", ikon: "📜", nama: "Bon / sukuk kerajaan", drift: 0.04, vol: 0.001, teks: "Sangat stabil ~4% setahun" },
  { id: "saham", ikon: "📈", nama: "Saham Bursa Malaysia", drift: 0.08, vol: 0.03, teks: "~8% setahun, turun naik sederhana" },
  { id: "emas", ikon: "🥇", nama: "Emas", drift: 0.06, vol: 0.015, teks: "~6% setahun, pelindung nilai" },
  { id: "hartanah", ikon: "🏢", nama: "Hartanah sewaan", drift: 0.04, vol: 0.004, sewa: 0.05, teks: "Nilai naik ~4% + sewa ~5% setahun" },
  { id: "kripto", ikon: "🪙", nama: "Aset kripto", drift: 0.12, vol: 0.09, teks: "Risiko sangat tinggi" },
  { id: "luar", ikon: "🌐", nama: "Dana ekuiti global", drift: 0.09, vol: 0.025, syarat: ["antarabangsa", 5], teks: "~9% setahun (perlu Antarabangsa tahap 5)" },
];
function laburData() { return (S.laburSaya ??= {}); }
function beliLabur(id) {
  const P = PELABURAN.find((x) => x.id === id); if (!P) return;
  if (P.syarat && lvl(P.syarat[0]) < P.syarat[1]) return toast(`Perlu kemahiran ${P.syarat[0]} tahap ${P.syarat[1]}.`);
  const amt = Math.round(+$("#lb-" + id)?.value || 0); if (amt < 1000) return toast("Minimum RM1,000.");
  const L = laburData(), x = (L[id] ??= { modal: 0, nilai: 0 });
  if (P.had && x.modal + amt > P.had) return toast(`Had pelaburan ${RM(P.had)}.`);
  if (!bayar(amt, "sendiri")) return render();
  x.modal += amt; x.nilai += amt; xp("ekonomi", 4);
  log(`${P.ikon} Melabur ${RM(amt)} dalam ${P.nama}.`); simpan(); render();
}
function jualLaburSaya(id, semua) {
  const P = PELABURAN.find((x) => x.id === id), x = laburData()[id]; if (!x) return;
  const amt = semua ? x.nilai : Math.min(x.nilai, Math.round(+$("#lb-" + id)?.value || 0));
  if (amt <= 0) return;
  const nisbah = amt / x.nilai; x.modal -= x.modal * nisbah; x.nilai -= amt;
  pendapatanPeribadi(amt, `Jual ${P.nama}`);
  if (x.nilai < 1) delete laburData()[id];
  log(`${P.ikon} Menjual ${P.nama}: ${RM(amt)} masuk duit sendiri.`); simpan(); render();
}
function laburMingguan(bulanBaru) {
  const L = laburData(), g = gandaKelebihan("ekonomi", 1.1, 1.25) * gandaKelebihan("pelaburan", 1.1, 1.25) * (lvl("antarabangsa") >= 10 ? 1.2 : 1) * (1 + 0.1 * ganda("ekonomiPeg"));
  let sewa = 0;
  Object.entries(L).forEach(([id, x]) => {
    const P = PELABURAN.find((p) => p.id === id); if (!P) return;
    const gauss = (Math.random() + Math.random() + Math.random() - 1.5) * 2;
    x.nilai = Math.max(0, x.nilai * (1 + (P.drift * g) / 52 + P.vol * gauss));
    if (P.sewa && bulanBaru) sewa += x.nilai * P.sewa / 12;
  });
  if (sewa) pendapatanPeribadi(sewa, "Sewa hartanah pelaburan");
}

// ---------- Mingguan ----------
function peribadiMingguan(bulanBaru) {
  KEMAHIRAN.forEach((k) => { const n = lvl(k.id); if (n >= 5 && KELEBIHAN[k.id]) KELEBIHAN[k.id].f(n); });
  semakPengajian();
  bisnesMingguan();
  laburMingguan(bulanBaru);
}

// ---------- Paparan ----------
function vLatihan() {
  const pilih = `<select id="latih-skill">${KEMAHIRAN.filter((k) => lvl(k.id) < 10).map((k) => `<option value="${k.id}">${esc(k.nama)} (${lvl(k.id)})</option>`).join("")}</select>`;
  let h = `<section class="kad"><h3>🎯 Latihan Tambahan</h3><div class="baris">Kemahiran: ${pilih}</div><div class="dana-grid">${LATIHAN.map((L) => `<button onclick="latihTambahan('${L.id}')">${L.ikon} ${L.nama}${labelCd("latih_" + L.id, L.cd)}<br><span class="kecil">${RM(L.kos)} · ${esc(L.teks)}</span></button>`).join("")}</div></section>
  ${kadPengajian()}
  <section class="kad"><h3>🏅 Kelebihan Kemahiran</h3><p class="kecil">Tahap <b>5</b> dan <b>10</b> membuka kelebihan pasif (berkuat kuasa setiap minggu).</p>
    ${KEMAHIRAN.map((k) => { const n = lvl(k.id), K = KELEBIHAN[k.id]; if (!K) return ""; return `<div class="baris-s"><span><b>${esc(k.nama)}</b> <span class="kecil">tahap ${n}</span><br><span class="kecil">${n >= 5 ? "✅" : "🔒"} T5: ${esc(K.t5)} · ${n >= 10 ? "✅" : "🔒"} T10: ${esc(K.t10)}</span></span></div>`; }).join("")}</section>`;
  return h;
}
function vPerniagaan() {
  const B = bisnesData(), ada = Object.keys(B);
  const anggar = ada.reduce((a, id) => a + untungBisnes(id, true), 0);
  let h = `<section class="kad"><h3>💼 Perniagaan Anda (${ada.length})</h3><p class="kecil">Untung (atau rugi) masuk ke duit sendiri setiap minggu. Anggaran sekarang <b>${RM(anggar)}</b> seminggu. Kemahiran Perniagaan menaikkan untung; "Urus sendiri" menambah 25% untung minggu depan.${(kerajaanNegeri() || kerajaanPusatKita()) ? " ⚠️ Kontrak kerajaan semasa parti berkuasa menaikkan risiko SPRM." : ""}</p>`;
  ada.forEach((id) => {
    const P = PERNIAGAAN.find((x) => x.id === id), b = B[id];
    h += `<div class="baris-s" style="flex-wrap:wrap"><span>${P.ikon} <b>${esc(P.nama)}</b> · tahap ${b.tahap}/3<br><span class="kecil">~${RM(untungBisnes(id, true))}/mgg · jumlah untung ${RM(b.untung)}</span></span>
      <span><button class="kecil" onclick="urusBisnes('${id}')" ${b.urus === S.minggu ? "disabled" : ""}>Urus</button>${b.tahap < 3 ? `<button class="kecil" onclick="naikBisnes('${id}')">Naik taraf ${RM(kosNaik(P, b.tahap))}</button>` : ""}<button class="kecil kedua" onclick="jualBisnes('${id}')">Jual</button></span></div>`;
  });
  h += `</section><section class="kad"><h3>🏗️ Buka Perniagaan Baru</h3>${PERNIAGAAN.filter((P) => !B[P.id]).map((P) => { const kunci = P.syarat && lvl(P.syarat[0]) < P.syarat[1];
    return `<div class="baris-s"><span>${P.ikon} <b>${esc(P.nama)}</b><br><span class="kecil">Modal ${RM(P.modal)} · ~${Math.round(P.kadar * 100)}% setahun (≈ ${RM(Math.round(P.modal * P.kadar / 52))}/mgg) · risiko ${P.risiko >= 0.5 ? "tinggi" : P.risiko >= 0.35 ? "sederhana" : "rendah"}${P.kontrak ? " · untung ×1.6 jika parti berkuasa" : ""}${kunci ? ` · perlu ${P.syarat[0]} tahap ${P.syarat[1]}` : ""}</span></span><button ${kunci ? "disabled" : ""} onclick="bukaBisnes('${P.id}')">Buka</button></div>`; }).join("")}</section>`;
  return h;
}
function vPelaburan() {
  const L = laburData(), nilai = Object.values(L).reduce((a, x) => a + x.nilai, 0), modal = Object.values(L).reduce((a, x) => a + x.modal, 0);
  return `<section class="kad"><h3>📈 Portfolio Pelaburan</h3><p>Nilai semasa: <b>${RM(nilai)}</b> · modal ${RM(modal)} · <b class="${nilai >= modal ? "hijau" : "merah"}">${nilai >= modal ? "+" : ""}${RM(nilai - modal)}</b></p>
    <p class="kecil">Nilai berubah setiap minggu. Jual untuk tunaikan ke duit sendiri. Kemahiran Ekonomi tahap 5/10 menaikkan pulangan.</p>
    ${PELABURAN.map((P) => { const x = L[P.id], kunci = P.syarat && lvl(P.syarat[0]) < P.syarat[1];
      return `<div class="info-kerusi"><div class="baris-s"><span>${P.ikon} <b>${esc(P.nama)}</b><br><span class="kecil">${esc(P.teks)}</span></span><span>${x ? `<b>${RM(x.nilai)}</b><br><span class="kecil ${x.nilai >= x.modal ? "hijau" : "merah"}">${x.nilai >= x.modal ? "+" : ""}${(((x.nilai - x.modal) / Math.max(1, x.modal)) * 100).toFixed(1)}%</span>` : ""}</span></div>
      ${kunci ? `<p class="kecil">🔒 Perlu ${P.syarat[0]} tahap ${P.syarat[1]}</p>` : `<div class="baris"><input id="lb-${P.id}" type="number" min="1000" step="1000" value="10000" style="width:110px"><button class="kecil" onclick="beliLabur('${P.id}')">Labur</button>${x ? `<button class="kecil kedua" onclick="jualLaburSaya('${P.id}')">Jual jumlah ini</button><button class="kecil kedua" onclick="jualLaburSaya('${P.id}',true)">Jual semua</button>` : ""}</div>`}</div>`; }).join("")}</section>`;
}

function kadPengajian() {
  const sudah = ijazahSaya(), L = pengajianSaya();
  const tahapPilih = $("#pj-tahap")?.value || "diploma", bidangPilih = $("#pj-bidang")?.value || BIDANG_PENGAJIAN[0].id, kaedahPilih = $("#pj-kaedah")?.value || "penuh";
  const P = PENGAJIAN.find((x) => x.id === `${tahapPilih}_${bidangPilih}`), K = KAEDAH_PENGAJIAN[kaedahPilih], sebab = sebabTakLayakPengajian(P);
  let h = `<section class="kad"><h3>🎓 Program Pengajian</h3><p class="kecil">${BIDANG_PENGAJIAN.length} bidang × 4 tahap: <b>Diploma → Ijazah Sarjana Muda → Sarjana → PhD</b>. Sarjana perlu mana-mana Ijazah; PhD perlu mana-mana Sarjana. Boleh mengikuti <b>banyak program serentak</b> (tiada had) dan tamat banyak program dalam bidang berlainan. Tamat <b>PhD</b> = gelaran <b>Dr.</b></p>`;
  L.forEach((G) => {
    const GP = PENGAJIAN.find((p) => p.id === G.id); if (!GP) return;
    const jum = G.tamat - (G.mula ?? G.tamat - GP.mgg), lalu = S.minggu - (G.mula ?? G.tamat - GP.mgg);
    h += `<div class="info-kerusi"><b>📖 Sedang belajar: ${esc(GP.nama)}</b> <span class="kecil">(${G.kaedah === "separuh" ? "separuh masa" : "sepenuh masa"})</span>${bar(clamp((lalu / Math.max(1, jum)) * 100, 0, 100), "#3f6ad8")}<p class="kecil">Tamat ${tarikh(G.tamat).teks} (${Math.max(0, G.tamat - S.minggu)} minggu lagi) · +${G.kaedah === "separuh" ? 2 : 4} XP seminggu untuk ${GP.skill.map((s) => esc(KEMAHIRAN.find((k) => k.id === s).nama)).join(", ")}</p></div>`;
  });
  {
    h += `<h4>➕ Daftar program ${L.length ? "tambahan" : ""}</h4><div class="baris">Tahap: <select id="pj-tahap" onchange="render()">${TAHAP_PENGAJIAN.map((T) => `<option value="${T.id}" ${T.id === tahapPilih ? "selected" : ""}>${T.nama}</option>`).join("")}</select>
      Bidang: <select id="pj-bidang" onchange="render()">${BIDANG_PENGAJIAN.map((B) => `<option value="${B.id}" ${B.id === bidangPilih ? "selected" : ""}>${esc(B.nama)}${sudah.includes(`${tahapPilih}_${B.id}`) ? " ✅" : ""}</option>`).join("")}</select>
      Kaedah: <select id="pj-kaedah" onchange="render()">${Object.entries(KAEDAH_PENGAJIAN).map(([k, x]) => `<option value="${k}" ${k === kaedahPilih ? "selected" : ""}>${x.nama}</option>`).join("")}</select></div>
      <div class="info-kerusi"><b>${esc(P.nama)}</b><p class="kecil">${RM(Math.round(P.kos * K.kos))} · ${Math.round(P.mgg * K.mgg)} minggu · tamat: ${P.skill.map((s) => esc(KEMAHIRAN.find((k) => k.id === s).nama)).join(", ")} +${P.naik} tahap, pengaruh +${P.pengaruh}${P.integ ? `, integriti +${P.integ}` : ""}${P.tahap === "phd" ? ", gelaran <b>Dr.</b>" : ""}</p>
      ${sebab ? `<p class="kecil merah">${esc(sebab)}</p>` : `<button onclick="daftarPengajian()">🎓 Daftar</button>`}</div>`;
  }
  h += `<h4>📜 Transkrip anda (${sudah.length})${bilPhD() ? ` · <b>Dr.</b>${bilPhD() > 1 ? ` (${bilPhD()} PhD)` : ""}` : ""}</h4>`;
  h += sudah.length ? TAHAP_PENGAJIAN.map((T) => { const s = sudah.filter((x) => x.startsWith(T.id + "_")); return s.length ? `<div class="baris-s"><span class="kecil">${T.nama}</span><span class="kecil">${s.map((x) => esc(PENGAJIAN.find((p) => p.id === x)?.nama || x)).join("<br>")}</span></div>` : ""; }).join("") : `<p class="kecil">Belum ada kelulusan.</p>`;
  return h + `</section>`;
}
