// ============================================================
// PARLIMEN, DUN & KEPUTUSAN KERAJAAN
// - Sidang Dewan Rakyat (Mac, Julai, Oktober) dan DUN negeri pemain (April, Ogos, November):
//   RUU / enakmen dibentang → dibahas & diundi → lulus / gagal (ikut kerusi kerajaan & pembangkang,
//   pindaan perlembagaan perlukan 2/3). Ahli Parlimen / ADUN boleh berbahas, bertanya & mengundi (ikut whip atau langgar).
// - Keputusan Mesyuarat Jemaah Menteri (Kabinet) & Majlis Mesyuarat Kerajaan Negeri (MMKN) setiap minggu,
//   untuk Persekutuan, negeri pemain dan negeri lain. PM / MB pemain memutuskan sendiri; Menteri / Exco boleh membawa kertas.
// - Semua keputusan direkod dalam suapan "📰 Parlimen & Keputusan" (tab Kerajaan).
// Dasar, RUU dan enakmen di bawah ialah contoh rekaan / generik untuk permainan.
// State: S.dewan { rekod[], sidang{id: {...}}, tunggu[], pilihan{} , bulan }
// ============================================================
const _K = (m, c, i) => ({ melayu: m, cina: c, india: i });
const DASAR_KABINET = [
  { t: "Naikkan kadar bantuan tunai isi rumah B40", p: 2, b: "Kewangan" },
  { t: "Rasionalisasi subsidi diesel secara bersasar", p: -1.5, b: "Kewangan" },
  { t: "Laksanakan subsidi petrol RON95 bersasar mengikut pendapatan", p: -1, b: "Kewangan" },
  { t: "Naikkan gaji minimum kebangsaan sebanyak RM200", p: 1.5, b: "Sumber Manusia" },
  { t: "Lanjutkan moratorium bayaran balik pinjaman pendidikan bagi graduan menganggur", p: 1, b: "Pendidikan Tinggi" },
  { t: "Bina tiga hospital baharu di kawasan luar bandar", p: 1.5, b: "Kesihatan" },
  { t: "Luluskan fasa seterusnya lebuh raya utama Borneo", p: 1, b: "Kerja Raya" },
  { t: "Tambah elaun bulanan guru kelas agama (KAFA)", p: 1, b: "Hal Ehwal Agama", gab: ["PN", "BN"], k: _K(0.3, 0, 0) },
  { t: "Tubuh Suruhanjaya Siasatan Diraja terhadap perolehan pertahanan", p: 0.5, b: "Pertahanan", gab: ["PH"] },
  { t: "Asingkan peranan Peguam Negara dan Pendakwa Raya", p: 0.5, b: "Undang-undang", gab: ["PH"] },
  { t: "Kenakan cukai jualan tambahan ke atas barangan mewah", p: -0.5, b: "Kewangan" },
  { t: "Bekukan pengambilan penjawat awam baharu tahun ini", p: -1, b: "Perkhidmatan Awam" },
  { t: "Tambah peruntukan sekolah tahfiz & sekolah agama rakyat", p: 1, b: "Pendidikan", gab: ["PN", "BN"], k: _K(0.4, -0.1, 0) },
  { t: "Iktiraf sijil peperiksaan bersepadu sekolah swasta untuk kemasukan IPTA (bersyarat)", p: 0, b: "Pendidikan Tinggi", gab: ["PH"], k: _K(-0.2, 0.5, 0.1) },
  { t: "Selaraskan kenaikan pencen penjawat awam mengikut inflasi", p: 1, b: "Perkhidmatan Awam" },
  { t: "Benarkan import beras tambahan untuk menstabilkan harga", p: 0.5, b: "Pertanian" },
  { t: "Lancar program 100,000 unit rumah mampu milik", p: 1.5, b: "Perumahan" },
  { t: "Tangguhkan fasa kedua projek rel pantai timur", p: -0.5, b: "Pengangkutan" },
  { t: "Wajibkan pelesenan platform media sosial", p: -0.4, b: "Komunikasi" },
  { t: "Naikkan tarif elektrik bagi pengguna domestik berpenggunaan tinggi", p: -1, b: "Tenaga" },
  { t: "Beri insentif cukai kenderaan elektrik & stesen pengecas", p: 0.3, b: "Pelaburan" },
  { t: "Mansuhkan kutipan tol di dua lebuh raya utama", p: 2, b: "Kerja Raya" },
  { t: "Tambah subsidi baja & benih padi", p: 1, b: "Pertanian", k: _K(0.4, 0, 0) },
  { t: "Perluas skim perlindungan kesihatan percuma B40", p: 1, b: "Kesihatan" },
  { t: "Tubuh jawatankuasa khas menangani kos sara hidup", p: 0.5, b: "Perdagangan Dalam Negeri" },
  { t: "Cadang had tempoh jawatan Perdana Menteri kepada 10 tahun", p: 0.5, b: "Undang-undang", gab: ["PH"] },
  { t: "Mulakan rundingan pemulangan hasil persekutuan kepada Sabah", p: 1, b: "Sabah & Sarawak" },
  { t: "Naikkan geran tahunan khas kepada Sarawak", p: 1, b: "Sabah & Sarawak" },
  { t: "Benarkan pengambilan pekerja asing tambahan sektor perladangan", p: -0.3, b: "Sumber Manusia" },
  { t: "Perintis minggu kerja empat hari bagi sebahagian penjawat awam", p: 0.5, b: "Perkhidmatan Awam" },
  { t: "Naikkan elaun bulanan anggota keselamatan", p: 1, b: "Dalam Negeri" },
  { t: "Perketat pemantauan dakwah & ajaran sesat", p: 0.3, b: "Hal Ehwal Agama", gab: ["PN"], k: _K(0.3, -0.1, -0.1) },
  { t: "Luluskan pelan transformasi sekolah vernakular", p: 0, b: "Pendidikan", k: _K(-0.2, 0.4, 0.4) },
  { t: "Tambah peruntukan pembangunan kuil & rumah ibadat bukan Islam berdaftar", p: 0, b: "Perpaduan", gab: ["PH"], k: _K(-0.2, 0.3, 0.5) },
];
const DASAR_MMKN = [
  { t: "Luluskan pembinaan 2,000 unit rumah mampu milik di {n}", p: 1.5 },
  { t: "Bayar bantuan khas perayaan kepada warga emas {n}", p: 1.5 },
  { t: "Naikkan cukai tanah pertanian", p: -1 },
  { t: "Kecualikan cukai pintu bagi isi rumah miskin tegar", p: 1 },
  { t: "Luluskan projek perlombongan nadir bumi", p: -0.5 },
  { t: "Wartakan hutan simpan kekal baharu", p: 0.3 },
  { t: "Nyahwarta sebahagian hutan simpan untuk ladang", p: -0.8 },
  { t: "Naikkan elaun imam, bilal & siak masjid", p: 1, gab: ["PN", "BN"], k: _K(0.4, 0, 0) },
  { t: "Bina pusat dialisis percuma di setiap daerah", p: 1.5 },
  { t: "Naik taraf bekalan air luar bandar", p: 1.5 },
  { t: "Naikkan tarif air domestik", p: -1.5 },
  { t: "Lancar kad bantuan keluarga negeri", p: 1.5 },
  { t: "Luluskan zon perindustrian baharu", p: 0.8 },
  { t: "Pindah milik tanah kerajaan kepada GLC negeri", p: -0.5 },
  { t: "Tubuh tabung pendidikan anak negeri {n}", p: 1 },
  { t: "Lanjutkan pajakan tanah perumahan kepada 99 tahun", p: 0.5 },
  { t: "Beri hak milik tanah kepada peneroka & penduduk kampung", p: 1.5 },
  { t: "Perketat syarat lesen premis hiburan", p: 0, gab: ["PN"], k: _K(0.3, -0.4, -0.2) },
  { t: "Luluskan tapak rumah ibadat bukan Islam baharu", p: 0, gab: ["PH"], k: _K(-0.2, 0.4, 0.4) },
  { t: "Basmi pengambilan pasir sungai haram", p: 0.3 },
  { t: "Percuma parkir majlis tempatan pada hujung minggu", p: 0.6 },
  { t: "Peruntukan khas baik pulih jalan kampung", p: 1.2 },
  { t: "Tambah laluan bas awam percuma", p: 1.2 },
  { t: "Naikkan bayaran lesen perniagaan kecil", p: -1 },
  { t: "Bantuan sewa gerai peniaga kecil selama 6 bulan", p: 1 },
];
const RUU_PUSAT = [
  { t: "RUU Perlembagaan (Pindaan) — Larangan Lompat Parti", p: 0.5, dp: 1, kt: 0.2 },
  { t: "RUU Perkhidmatan Parlimen", p: 0.3, kt: 0.1 },
  { t: "RUU Kebebasan Maklumat", p: 0.5, kt: 0.3 },
  { t: "RUU Pembiayaan Politik", p: 0.3, kt: 0.5 },
  { t: "RUU Mahkamah Syariah (Bidang Kuasa Jenayah) (Pindaan)", p: 0.4, kt: 0.6, gab: ["PN"], k: _K(0.4, -0.3, -0.2) },
  { t: "RUU Keselamatan Siber", p: 0, kt: 0.2 },
  { t: "RUU Ombudsman Malaysia", p: 0.5, kt: 0.2 },
  { t: "RUU Kawalan Produk Merokok untuk Kesihatan Awam", p: 0, kt: 0.3 },
  { t: "RUU Pekerja Ekonomi Gig", p: 1, kt: 0.1 },
  { t: "RUU Perlembagaan (Pindaan) — Had Tempoh Jawatan Perdana Menteri", p: 0.4, dp: 1, kt: 0.4 },
  { t: "RUU Perlembagaan (Pindaan) — Kewarganegaraan Anak Kelahiran Luar Negara", p: 0.5, dp: 1, kt: 0.3 },
  { t: "RUU Perolehan Kerajaan", p: 0.5, kt: 0.2 },
  { t: "RUU Cukai Jualan & Perkhidmatan (Pindaan)", p: -1, kt: 0.4 },
  { t: "RUU Hak Pengguna Pengangkutan Awam", p: 0.5, kt: 0.1 },
  { t: "RUU Pembaharuan Semula Bandar", p: -0.5, kt: 0.6 },
  { t: "RUU Perumahan Mampu Milik Nasional", p: 1, kt: 0.1 },
  { t: "RUU Perlindungan Data Peribadi (Pindaan)", p: 0.2, kt: 0.1 },
  { t: "RUU Antigangguan Seksual (Pindaan)", p: 0.4, kt: 0.1 },
  { t: "RUU Suruhanjaya Perkhidmatan Polis Bebas", p: 0.4, kt: 0.4, gab: ["PH"] },
  { t: "RUU Pendidikan (Pindaan) — Wajib Persekolahan Menengah", p: 0.6, kt: 0.1 },
];
const RUU_NEGERI = [
  { t: "Enakmen Kawalan Pembangunan Tanah Bukit", p: 0.3, kt: 0.2 },
  { t: "Enakmen Pentadbiran Zakat (Pindaan)", p: 0.3, kt: 0.1 },
  { t: "Enakmen Perbadanan Air Negeri (Pindaan)", p: -0.3, kt: 0.3 },
  { t: "Enakmen Kebajikan Warga Emas Negeri", p: 1, kt: 0.05 },
  { t: "Enakmen Kesalahan Jenayah Syariah (Pindaan)", p: 0.3, kt: 0.4, gab: ["PN"], k: _K(0.3, -0.2, -0.2) },
  { t: "Enakmen Undang-undang Tubuh Negeri (Pindaan) — Larangan Lompat Parti", p: 0.5, dp: 1, kt: 0.2 },
  { t: "Enakmen Pemuliharaan Warisan Negeri", p: 0.2, kt: 0.1 },
  { t: "Enakmen Perancangan Bandar & Desa (Pindaan)", p: 0, kt: 0.3 },
  { t: "Enakmen Tabung Amanah Generasi Negeri", p: 0.5, kt: 0.1 },
  { t: "Enakmen Kawalan Sewa Kediaman", p: 0.5, kt: 0.3 },
  { t: "Enakmen Penjagaan Kanak-kanak & Taska", p: 0.5, kt: 0.05 },
  { t: "Enakmen Pengurusan Sisa Pepejal Negeri", p: 0, kt: 0.2 },
];
const JADUAL_SIDANG = { pusat: [3, 7, 10], negeri: [4, 8, 11] };
const NAMA_BADAN = { kabinet: "🇲🇾 Kabinet", mmkn: "🏛️ MMKN", dr: "🏛️ Dewan Rakyat", dn: "🏛️ Dewan Negara", dun: "🏛️ DUN" };
const dewan = () => (S.dewan ??= { rekod: [], sidang: {}, tunggu: [], pilihan: {}, bulan: tarikh().bulan });
const namaLv = (lv) => (lv === "pusat" ? "Persekutuan" : cariNegeri(lv)?.nama || lv);
const adaDUN = (nid) => !!nasional().negeri?.[nid];
const negeriSaya = () => (adaDUN(S.kerusi.nid) ? S.kerusi.nid : null);
const ahliDewan = (id) => (id === "pusat" ? mp() : !!S.adun && jenisKerusi() === "dun" && id === S.kerusi.nid);
function rekodDewan(r) { const D = dewan(); D.rekod.unshift({ m: S.minggu, ...r }); if (D.rekod.length > 400) D.rekod.length = 400; }
const teksPop = (p) => (p >= 1 ? "disambut baik rakyat" : p >= 0.3 ? "reaksi positif" : p <= -1 ? "dibantah ramai" : p <= -0.3 ? "reaksi negatif" : "reaksi bercampur");
function pilihDasar(L, gov) {
  const w = L.map((x) => (!x.gab ? 1 : x.gab.some((g) => gov.includes(g)) ? 3 : 0.25));
  let r = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < L.length; i++) { r -= w[i]; if (r <= 0) return i; }
  return L.length - 1;
}
// Kesan keputusan kerajaan kepada rakyat & sokongan
function terapDasar(lv, d, skala = 1) {
  const N = nasional(), gov = juris(lv)?.kerajaan || [], kita = gov.includes(gab());
  if (lv === "pusat") gov.forEach((g) => (N.swing[g] = clamp((N.swing[g] || 0) + (d.p - 0.35) * 0.08 * skala, -10, 10)));
  if (lv === "pusat" || lv === S.kerusi.nid) {
    const f = lv === "pusat" ? 0.06 : 0.12;
    kesanSemua(kita ? d.p * f * skala : -d.p * f * 0.35 * skala);
    if (d.k && kita) kesanKaum(null, { melayu: d.k.melayu * 0.5 * skala, cina: d.k.cina * 0.5 * skala, india: d.k.india * 0.5 * skala });
  }
}

// ---------- Keputusan Kabinet & MMKN ----------
function keputusanKerajaan(lv, paksa) {
  const J = juris(lv); if (!J) return;
  const pusat = lv === "pusat", L = pusat ? DASAR_KABINET : DASAR_MMKN, i = pilihDasar(L, J.kerajaan), d = L[i];
  const t = d.t.replace("{n}", namaLv(lv)), badan = pusat ? "kabinet" : "mmkn";
  const sementara = sudahBubar(lv);
  if (!paksa && ((pusat && kabinet() === "pm") || (!pusat && S.mb && lv === S.kerusi.nid))) {
    if (dewan().tunggu.some((x) => x.lv === lv && x.i === i)) return;
    dewan().tunggu.push({ id: (S.nextId = (S.nextId || 1) + 1), lv, i, m: S.minggu });
    return;
  }
  if (sementara && Math.abs(d.p) > 0.8) return; // kerajaan sementara tidak membuat dasar besar
  const lulus = Math.random() < 0.85;
  rekodDewan({ lv, b: badan, t, h: lulus ? "Diluluskan" : "Ditangguhkan untuk kajian lanjut", k: lulus ? teksPop(d.p) : "", p: lulus ? d.p : 0 });
  if (lulus) terapDasar(lv, d);
}
function putusKertas(id, setuju) {
  const D = dewan(), x = D.tunggu.find((y) => y.id === id); if (!x) return;
  D.tunggu = D.tunggu.filter((y) => y !== x);
  const pusat = x.lv === "pusat", d = (pusat ? DASAR_KABINET : DASAR_MMKN)[x.i], t = d.t.replace("{n}", namaLv(x.lv));
  rekodDewan({ lv: x.lv, b: pusat ? "kabinet" : "mmkn", t, h: setuju ? `Diluluskan (dipengerusikan anda)` : "Ditolak oleh anda", k: setuju ? teksPop(d.p) : "", p: setuju ? d.p : 0, saya: 1 });
  if (setuju) { terapDasar(x.lv, d, 1.3); tambahPengaruh(d.p > 0 ? 0.6 : 0.2); xp("pentadbiran", 5); log(`📰 ${pusat ? "Kabinet" : "MMKN"} di bawah pimpinan anda meluluskan: ${t} (${teksPop(d.p)}).`, d.p >= 0 ? "baik" : "buruk"); }
  else { xp("pentadbiran", 3); log(`📰 Anda menolak kertas: ${t}.`); }
  simpan(); render();
}
// Menteri / Exco membawa kertas cadangan
function pilihanKertas(lv) {
  const D = dewan(), k = lv === "pusat" ? "pusat" : "negeri";
  if (D.pilihan[k]?.m !== S.minggu) {
    const L = lv === "pusat" ? DASAR_KABINET : DASAR_MMKN, gov = juris(lv)?.kerajaan || [], ids = new Set();
    let n = 0; while (ids.size < 4 && n++ < 40) ids.add(pilihDasar(L, gov));
    D.pilihan[k] = { m: S.minggu, ids: [...ids] };
  }
  return D.pilihan[k].ids;
}
function bawaKertas(lv, i) {
  const pusat = lv === "pusat";
  if (sejukLagi("kertas_" + (pusat ? "p" : "n"), 6)) return;
  if (!bayar(5000, "sendiri")) { delete S.cd["kertas_" + (pusat ? "p" : "n")]; return render(); }
  const d = (pusat ? DASAR_KABINET : DASAR_MMKN)[i], t = d.t.replace("{n}", namaLv(lv));
  const p = clamp(45 + S.pengaruh * 0.3 + lvl("rundingan") * 3 + lvl("pentadbiran") * 2 + (d.gab?.includes(gab()) ? 10 : 0), 10, 92);
  const lulus = Math.random() * 100 < p;
  rekodDewan({ lv, b: pusat ? "kabinet" : "mmkn", t, h: lulus ? "Diluluskan (kertas dibawa anda)" : "Ditolak (kertas dibawa anda)", k: lulus ? teksPop(d.p) : "", p: lulus ? d.p : 0, saya: 1 });
  if (lulus) { terapDasar(lv, d, 1.2); tambahPengaruh(1.5); xp("pentadbiran", 8); xp("rundingan", 5); }
  else { tambahPengaruh(-0.5); xp("rundingan", 3); }
  modal(lulus ? "✅ Kertas diluluskan" : "❌ Kertas ditolak", `<p>${pusat ? "Mesyuarat Jemaah Menteri" : "Majlis Mesyuarat Kerajaan Negeri"} ${lulus ? "meluluskan" : "menolak"} kertas anda: <b>${esc(t)}</b>.</p>${lulus ? `<p class="kecil">Reaksi: ${teksPop(d.p)}.</p>` : ""}`);
  simpan(); render();
}

// ---------- Sidang Dewan ----------
function bukaSidang(id) {
  const D = dewan(), t = tarikh(), pusat = id === "pusat";
  const L = pusat ? RUU_PUSAT : RUU_NEGERI, gov = juris(id).kerajaan, ids = new Set();
  let n = 0; while (ids.size < 3 && n++ < 40) ids.add(pilihDasar(L, gov));
  const ke = { 3: "Pertama", 4: "Pertama", 7: "Kedua", 8: "Kedua", 10: "Ketiga", 11: "Ketiga" }[t.bulan];
  D.sidang[id] = { nama: pusat ? `Mesyuarat ${ke} Dewan Rakyat ${t.tahun}` : `Persidangan ${ke} DUN ${namaLv(id)} ${t.tahun}`, mula: S.minggu,
    ruu: [...ids].map((i, n) => ({ i, mula: S.minggu + n, tahap: 0, blok: null, undiSaya: null, bahas: false })) };
  rekodDewan({ lv: id, b: pusat ? "dr" : "dun", t: `${D.sidang[id].nama} bersidang`, h: `${ids.size} rang undang-undang akan dibentang`, k: "", p: 0 });
  if (ahliDewan(id)) log(`🏛️ ${D.sidang[id].nama} bermula. Anda boleh berbahas, bertanya & mengundi (Kerajaan → Parlimen / DUN).`, "penting");
}
const ruuData = (id, r) => (id === "pusat" ? RUU_PUSAT : RUU_NEGERI)[r.i];
function kerusiDewan(id) { const K = kerusiSemasa(senaraiJuris(id)); return { K: K.kiraan, jum: K.jumlah }; }
// Pendirian blok ditetapkan apabila RUU masuk bacaan kali kedua (arahan whip)
function tetapBlok(id, r) {
  const d = ruuData(id, r), gov = juris(id).kerajaan, { K } = kerusiDewan(id), blok = {};
  Object.keys(K).forEach((g) => {
    if (gov.includes(g)) blok[g] = Math.random() < 0.97 - d.kt * 0.1;
    else blok[g] = Math.random() < clamp(0.08 + (d.p > 0 ? 0.25 : 0) + serasi(g, gov[0] || g) * 0.25 - d.kt * 0.25 + (d.gab?.includes(g) ? 0.5 : 0), 0.02, 0.95);
  });
  r.blok = blok;
}
function kiraUndi(id, r) {
  const d = ruuData(id, r), gov = juris(id).kerajaan, { K, jum } = kerusiDewan(id);
  let ya = 0, tidak = 0;
  Object.entries(K).forEach(([g, n]) => {
    const sok = r.blok?.[g] ?? gov.includes(g), lari = Math.round(n * Math.random() * d.kt * (gov.includes(g) ? 0.08 : 0.15)), hadir = n - Math.round(n * Math.random() * 0.06);
    if (sok) { ya += hadir - lari; tidak += lari; } else { tidak += hadir - lari; ya += lari; }
  });
  // Undi pemain menggantikan undinya mengikut blok
  if (ahliDewan(id) && r.undiSaya && r.undiSaya !== "ikut") {
    const ikutBlok = r.blok?.[gab()] ?? gov.includes(gab());
    if (r.undiSaya === "ya" && !ikutBlok) { ya++; tidak--; } else if (r.undiSaya === "tidak" && ikutBlok) { ya--; tidak++; } else if (r.undiSaya === "kecuali") { if (ikutBlok) ya--; else tidak--; }
  }
  const perlu = d.dp ? Math.ceil((jum * 2) / 3) : null;
  return { ya: Math.max(0, ya), tidak: Math.max(0, tidak), jum, perlu, lulus: d.dp ? ya >= perlu : ya > tidak };
}
function majuSidang(id) {
  const D = dewan(), sd = D.sidang[id]; if (!sd || sd.akhir === S.minggu) return;
  sd.akhir = S.minggu;
  if (sudahBubar(id)) { rekodDewan({ lv: id, b: id === "pusat" ? "dr" : "dun", t: `${sd.nama} terhenti`, h: "Dewan telah dibubarkan", k: "", p: 0 }); delete D.sidang[id]; return; }
  const pusat = id === "pusat", badan = pusat ? "dr" : "dun";
  sd.ruu.forEach((r) => {
    if (r.tahap >= 3 || S.minggu < r.mula) return;
    const d = ruuData(id, r);
    if (r.tahap === 0) { r.tahap = 1; rekodDewan({ lv: id, b: badan, t: d.t, h: "Dibentang untuk bacaan kali pertama", k: "", p: 0 }); }
    else if (r.tahap === 1) { r.tahap = 2; tetapBlok(id, r); rekodDewan({ lv: id, b: badan, t: d.t, h: "Bacaan kali kedua: perbahasan & undian minggu ini", k: "", p: 0 }); }
    else if (r.tahap === 2) {
      const u = kiraUndi(id, r); r.tahap = 3; r.hasil = u;
      if (ahliDewan(id)) nilaiUndiSaya(id, r);
      rekodDewan({ lv: id, b: badan, t: d.t, h: `${u.lulus ? "LULUS" : "GAGAL"}: ${u.ya} setuju, ${u.tidak} menentang${u.perlu ? ` (perlu ${u.perlu} — majoriti 2/3)` : ""}`, k: u.lulus ? teksPop(d.p) : "", p: u.lulus ? d.p : 0, saya: ahliDewan(id) && r.undiSaya ? 1 : 0 });
      log(`🏛️ ${pusat ? "Dewan Rakyat" : "DUN " + namaLv(id)}: ${d.t} ${u.lulus ? "DILULUSKAN" : "GAGAL"} (${u.ya}–${u.tidak}).`, u.lulus ? "" : "penting");
      if (u.lulus) { terapDasar(id, d, 0.8); if (pusat) r.dn = S.minggu + 2; }
      else { const gov = juris(id).kerajaan; gov.forEach((g) => (nasional().swing[g] = clamp((nasional().swing[g] || 0) - 0.15, -10, 10))); }
    }
  });
  // Dewan Negara & perkenan
  sd.ruu.forEach((r) => { if (r.dn && S.minggu >= r.dn) { r.dn = null; rekodDewan({ lv: "pusat", b: "dn", t: ruuData(id, r).t, h: "Diluluskan Dewan Negara, menunggu perkenan diraja & diwartakan", k: "", p: 0 }); } });
  const t = tarikh();
  if (sd.ruu.every((r) => r.tahap >= 3 && !r.dn) && !JADUAL_SIDANG[pusat ? "pusat" : "negeri"].includes(t.bulan)) {
    rekodDewan({ lv: id, b: badan, t: `${sd.nama} ditangguhkan`, h: `${sd.ruu.filter((r) => r.hasil?.lulus).length}/${sd.ruu.length} rang undang-undang lulus`, k: "", p: 0 });
    delete D.sidang[id];
  }
}
function nilaiUndiSaya(id, r) {
  const gov = juris(id).kerajaan, ikut = r.blok?.[gab()] ?? gov.includes(gab()), u = r.undiSaya || "ikut", d = ruuData(id, r);
  if (u === "ikut" || (u === "ya") === ikut && u !== "kecuali") { tambahPengaruh(0.3); ubahHub(0.5); if (!r.undiSaya) log(`🗳️ Anda tidak mengundi secara khusus; undi anda dikira mengikut arahan whip ${gab()}.`); return; }
  if (u === "kecuali") { tambahPengaruh(-0.5); return; }
  // Langgar whip
  tambahPengaruh(-2); ubahHub(-3); S.viral = clamp(S.viral + 1.5, -50, 50);
  if ((u === "tidak" && d.p < 0) || (u === "ya" && d.p > 0)) kesanSemua(0.2);
  log(`⚠️ Anda mengundi menentang arahan whip ${gab()} bagi ${d.t}. Pimpinan tidak senang (pengaruh −2), tetapi media memberi perhatian.`, "buruk");
}
function undiRUU(id, n, pilih) {
  const r = dewan().sidang[id]?.ruu[n]; if (!r || r.tahap !== 2) return;
  r.undiSaya = pilih; xp("debat", 2);
  toast(pilih === "ikut" ? "Anda akan mengundi mengikut whip." : `Undi anda direkod: ${pilih === "ya" ? "SETUJU" : pilih === "tidak" ? "MENENTANG" : "BERKECUALI"}.`);
  simpan(); render();
}
function bahasRUU(id, n) {
  const r = dewan().sidang[id]?.ruu[n]; if (!r || r.tahap < 1 || r.tahap > 2 || r.bahas) return;
  r.bahas = true;
  const mutu = clamp(40 + lvl("pidato") * 5 + lvl("debat") * 5 + rint(-15, 15), 5, 100);
  tambahPengaruh(0.3 + mutu / 100); S.viral = clamp(S.viral + mutu / 60, -50, 50); kesanSemua(mutu / 1000);
  xp("pidato", 8); xp("debat", 8);
  toast(mutu >= 70 ? "🎤 Ucapan anda tular & dipuji!" : mutu >= 45 ? "🎤 Ucapan anda diterima baik." : "🎤 Ucapan anda kurang mendapat perhatian.");
  rekodDewan({ lv: id, b: id === "pusat" ? "dr" : "dun", t: ruuData(id, r).t, h: `Anda berbahas (${mutu >= 70 ? "cemerlang" : mutu >= 45 ? "baik" : "biasa"})`, k: "", p: 0, saya: 1 });
  simpan(); render();
}
function soalanLisan(id) {
  if (sejukLagi("soalan_" + id, 2)) return;
  const isu = (S.aduan || [])[0]?.t || "masalah infrastruktur & kos sara hidup di kawasan";
  kesanSemua(0.08 + lvl("penulisan") * 0.01); S.viral = clamp(S.viral + 0.5, -50, 50); xp("debat", 5); xp("penulisan", 4);
  rekodDewan({ lv: id, b: id === "pusat" ? "dr" : "dun", t: `Soalan lisan anda: ${String(isu).slice(0, 80)}`, h: "Dijawab oleh " + (id === "pusat" ? "Menteri" : "Exco") + " berkaitan", k: "", p: 0, saya: 1 });
  toast("❓ Soalan anda dijawab dan dilaporkan media tempatan."); simpan(); render();
}

// ---------- Kitaran mingguan ----------
function dewanMingguan() {
  const D = dewan(), t = tarikh(), N = nasional();
  if (D.bulan !== t.bulan) {
    D.bulan = t.bulan;
    if (JADUAL_SIDANG.pusat.includes(t.bulan) && !D.sidang.pusat && !sudahBubar("pusat")) bukaSidang("pusat");
    const ns = negeriSaya();
    if (ns && JADUAL_SIDANG.negeri.includes(t.bulan) && !D.sidang[ns] && !sudahBubar(ns)) bukaSidang(ns);
  }
  Object.keys(D.sidang).forEach(majuSidang);
  // Kertas yang tidak diputuskan PM/MB dalam 2 minggu diluluskan secara automatik oleh Ketua Setiausaha / SUK
  D.tunggu.filter((x) => S.minggu - x.m >= 2).forEach((x) => { D.tunggu = D.tunggu.filter((y) => y !== x); const d = (x.lv === "pusat" ? DASAR_KABINET : DASAR_MMKN)[x.i]; rekodDewan({ lv: x.lv, b: x.lv === "pusat" ? "kabinet" : "mmkn", t: d.t.replace("{n}", namaLv(x.lv)), h: "Diluluskan tanpa keputusan anda (lewat)", k: teksPop(d.p), p: d.p }); terapDasar(x.lv, d, 0.6); tambahPengaruh(-0.5); });
  if (D.tunggu.length > 6) D.tunggu = D.tunggu.slice(-6);
  if (Math.random() < 0.7) keputusanKerajaan("pusat");
  const ns = negeriSaya(); if (ns && Math.random() < 0.6) keputusanKerajaan(ns);
  const lain = Object.keys(N.negeri || {}).filter((x) => x !== ns);
  for (let n = 0; n < 2 && lain.length; n++) keputusanKerajaan(lain.splice(rint(0, lain.length - 1), 1)[0], true);
  if (lain.length && Math.random() < 0.3) enakmenNegeriLain(lain[rint(0, lain.length - 1)]);
}
{
  const _tm = tambahanMingguan;
  tambahanMingguan = function tambahanMingguan__dewan() { const r = _tm.apply(this, arguments); try { dewanMingguan(); } catch (e) { console.error(e); } return r; };
}

// ---------- Paparan ----------
const TAHAP_RUU = ["Menunggu dibentang", "Bacaan kali pertama", "Bacaan kali kedua — undian minggu ini", "Selesai"];
function kadSidang(id) {
  const D = dewan(), sd = D.sidang[id], pusat = id === "pusat", ahli = ahliDewan(id);
  const nm = pusat ? "Dewan Rakyat" : `DUN ${namaLv(id)}`;
  if (!juris(id)) return "";
  const { K, jum } = kerusiDewan(id), gov = juris(id).kerajaan, kk = gov.reduce((a, g) => a + (K[g] || 0), 0);
  let h = `<section class="kad"><h3>🏛️ ${esc(nm)}</h3><p class="kecil">Kerajaan ${esc(gov.join(" + "))}: <b>${kk}/${jum}</b> kerusi${kk * 3 >= jum * 2 ? " (majoriti 2/3)" : kk * 2 > jum ? " (majoriti mudah)" : " (tiada majoriti)"} · ${Object.entries(K).sort((a, b) => b[1] - a[1]).map(([g, n]) => `<span style="color:${WARNA_GAB[g] || "inherit"}">${esc(g)} ${n}</span>`).join(" · ")}</p>`;
  if (sudahBubar(id)) return h + `<p>⚠️ Dewan telah dibubarkan; tiada persidangan sehingga pilihan raya.</p></section>`;
  if (!sd) {
    const bl = JADUAL_SIDANG[pusat ? "pusat" : "negeri"], t = tarikh(), nx = bl.find((b) => b > t.bulan) ?? bl[0];
    return h + `<p class="kecil">Tidak bersidang. Persidangan seterusnya: <b>${["", "Januari", "Februari", "Mac", "April", "Mei", "Jun", "Julai", "Ogos", "September", "Oktober", "November", "Disember"][nx]}</b>${nx <= t.bulan ? " tahun depan" : ""}.</p></section>`;
  }
  h += `<p><b>${esc(sd.nama)}</b> sedang bersidang.${ahli ? "" : ` <span class="kecil">(Anda bukan ahli dewan ini: hanya memerhati.)</span>`}</p>`;
  sd.ruu.forEach((r, n) => {
    const d = ruuData(id, r), wajib = r.blok?.[gab()];
    h += `<div class="info-kerusi"><b>📜 ${esc(d.t)}</b>${d.dp ? ` <span class="lencana">perlu 2/3</span>` : ""}<br><span class="kecil">${r.tahap >= 3 ? (r.hasil ? `${r.hasil.lulus ? "✅ LULUS" : "❌ GAGAL"} (${r.hasil.ya}–${r.hasil.tidak})` : "Selesai") : TAHAP_RUU[S.minggu < r.mula ? 0 : r.tahap]} · jangkaan reaksi rakyat: ${teksPop(d.p)}</span>`;
    if (ahli && r.tahap === 2) {
      h += `<p class="kecil">Arahan whip ${esc(gab())}: <b>${wajib == null ? (gov.includes(gab()) ? "SOKONG" : "BANTAH") : wajib ? "SOKONG" : "BANTAH"}</b>${r.undiSaya ? ` · undi anda: <b>${{ ya: "SETUJU", tidak: "MENENTANG", kecuali: "BERKECUALI", ikut: "ikut whip" }[r.undiSaya]}</b>` : ""}</p>
        <div class="baris"><button onclick="undiRUU('${id}',${n},'ya')">✅ Setuju</button><button class="kedua" onclick="undiRUU('${id}',${n},'tidak')">❌ Menentang</button><button class="kedua" onclick="undiRUU('${id}',${n},'kecuali')">➖ Berkecuali</button><button class="kedua" onclick="undiRUU('${id}',${n},'ikut')">📋 Ikut whip</button></div>`;
    }
    if (ahli && (r.tahap === 1 || r.tahap === 2) && S.minggu >= r.mula) h += `<button class="kedua" ${r.bahas ? "disabled" : ""} onclick="bahasRUU('${id}',${n})">🎤 ${r.bahas ? "Sudah berbahas" : "Bahas RUU ini"}</button>`;
    h += `</div>`;
  });
  if (ahli) h += `<button class="kedua" onclick="soalanLisan('${id}')">❓ Kemukakan soalan lisan${labelCd("soalan_" + id, 2)}</button>`;
  return h + `</section>`;
}
function kadKertasSaya(pusatSahaja) {
  const D = dewan(), T = D.tunggu.filter((x) => (x.lv === "pusat") === pusatSahaja); let h = "";
  if (T.length) h += `<section class="kad"><h3>📋 Kertas ${pusatSahaja ? "Kabinet" : "MMKN"} Menunggu Keputusan Anda (${T.length})</h3><p class="kecil">Sebagai ${pusatSahaja ? "Perdana Menteri" : gelaranKetua()}, anda mempengerusikan mesyuarat. Kertas yang tidak diputuskan dalam 2 minggu akan diluluskan secara automatik.</p>`
    + T.map((x) => { const d = (x.lv === "pusat" ? DASAR_KABINET : DASAR_MMKN)[x.i]; return `<div class="baris-s" style="flex-wrap:wrap"><span><b>${esc(d.t.replace("{n}", namaLv(x.lv)))}</b><br><span class="kecil">${x.lv === "pusat" ? "Kabinet" : "MMKN"} · jangkaan: ${teksPop(d.p)}${d.b ? " · " + esc(d.b) : ""}</span></span><span><button onclick="putusKertas(${x.id},true)">✅ Lulus</button><button class="kedua" onclick="putusKertas(${x.id},false)">❌ Tolak</button></span></div>`; }).join("") + `</section>`;
  const peluang = [];
  if (pusatSahaja && kabinet() && kabinet() !== "pm") peluang.push("pusat");
  if (!pusatSahaja && S.exco && !S.mb && negeriSaya()) peluang.push(negeriSaya());
  peluang.forEach((lv) => {
    const L = lv === "pusat" ? DASAR_KABINET : DASAR_MMKN, k = "kertas_" + (lv === "pusat" ? "p" : "n");
    h += `<section class="kad"><h3>📝 Bawa Kertas ke ${lv === "pusat" ? "Mesyuarat Jemaah Menteri" : "MMKN " + esc(namaLv(lv))}</h3><p class="kecil">Kos RM5,000 · sekali setiap 6 minggu${labelCd(k, 6)}. Peluang lulus bergantung pada pengaruh, Rundingan & Pentadbiran.</p>
      <div class="dana-grid">${pilihanKertas(lv).map((i) => `<button onclick="bawaKertas('${lv}',${i})">${esc(L[i].t.replace("{n}", namaLv(lv)))}<br><span class="kecil">${teksPop(L[i].p)}</span></button>`).join("")}</div></section>`;
  });
  return h;
}
function rekodHTML(L) {
  if (!L.length) return `<p class="kecil">Belum ada rekod.</p>`;
  let mg = null;
  return L.map((r) => {
    const tj = r.m !== mg ? `<p class="kecil" style="margin:10px 0 2px"><b>Minggu ${r.m + 1}</b> · ${esc(tarikh(r.m).teks)}</p>` : ""; mg = r.m;
    return tj + `<div class="baris-s"><span>${NAMA_BADAN[r.b] || ""} <span class="kecil">${esc(r.b === "kabinet" || r.b === "dr" || r.b === "dn" ? "" : namaLv(r.lv))}</span><br><b>${esc(r.t)}</b>${r.saya ? " ⭐" : ""}<br><span class="kecil">${esc(r.h)}${r.k ? " · " + esc(r.k) : ""}</span></span></div>`;
  }).join("");
}
const butangTapis = (kunci, L, f) => `<div class="baris">${L.map(([k, l]) => `<button class="${f === k ? "" : "kedua"}" onclick="SUBTAB['${kunci}']='${k}';render()">${esc(l)}</button>`).join("")}</div>`;
// Subtab PARLIMEN: Dewan Rakyat, Dewan Negara & Kabinet
function vParlimen() {
  const D = dewan(), f = SUBTAB._parF || "semua";
  const tapis = { semua: (r) => r.lv === "pusat", kabinet: (r) => r.b === "kabinet", dewan: (r) => r.b === "dr" || r.b === "dn", saya: (r) => r.lv === "pusat" && r.saya };
  const L = D.rekod.filter(tapis[f] || tapis.semua).slice(0, 50);
  return kadKertasSaya(true) + kadSidang("pusat")
    + `<section class="kad"><h3>📰 Keputusan Kerajaan Persekutuan & Parlimen</h3><p class="kecil">Keputusan Mesyuarat Jemaah Menteri, Dewan Rakyat dan Dewan Negara. ⭐ = melibatkan anda.</p>
      ${butangTapis("_parF", [["semua", "Semua"], ["kabinet", "🇲🇾 Kabinet"], ["dewan", "🏛️ Dewan Rakyat & Negara"], ["saya", "⭐ Saya"]], f)}${rekodHTML(L)}</section>`;
}
// Subtab DUN: DUN & MMKN negeri sendiri, serta negeri lain
function vDUN() {
  const D = dewan(), N = nasional(), ns = negeriSaya(), semua = Object.keys(N.negeri || {});
  if (!semua.length) return "";
  const nid = semua.includes(SUBTAB._dunN) ? SUBTAB._dunN : ns || semua[0], sendiri = nid === ns, f = SUBTAB._dunF || "semua";
  const tapis = { semua: (r) => r.lv === nid, mmkn: (r) => r.lv === nid && r.b === "mmkn", dun: (r) => r.lv === nid && r.b === "dun", saya: (r) => r.lv === nid && r.saya };
  const L = D.rekod.filter(tapis[f] || tapis.semua).slice(0, 50);
  const pilih = `<section class="kad"><div class="baris">Negeri: <select onchange="SUBTAB._dunN=this.value;render()">${semua.map((x) => `<option value="${x}" ${x === nid ? "selected" : ""}>${esc(namaLv(x))}${x === ns ? " (negeri anda)" : ""}</option>`).join("")}</select></div>
    <p class="kecil">${sendiri ? "Negeri anda: persidangan DUN penuh, undian & keputusan MMKN." : "Negeri lain: keputusan MMKN & enakmen yang diluluskan DUN negeri ini."}</p></section>`;
  return (sendiri ? kadKertasSaya(false) : "") + pilih + (sendiri ? kadSidang(nid) : kadSidangRingkas(nid))
    + `<section class="kad"><h3>📰 Keputusan Kerajaan Negeri & DUN ${esc(namaLv(nid))}</h3><p class="kecil">Keputusan Majlis Mesyuarat Kerajaan Negeri (MMKN) dan Dewan Undangan Negeri. ⭐ = melibatkan anda.</p>
      ${butangTapis("_dunF", [["semua", "Semua"], ["mmkn", "🏛️ MMKN"], ["dun", "📜 DUN"], ...(sendiri ? [["saya", "⭐ Saya"]] : [])], f)}${rekodHTML(L)}</section>`;
}
function kadSidangRingkas(nid) {
  if (!juris(nid)) return "";
  const { K, jum } = kerusiDewan(nid), gov = juris(nid).kerajaan, kk = gov.reduce((a, g) => a + (K[g] || 0), 0);
  return `<section class="kad"><h3>🏛️ DUN ${esc(namaLv(nid))}</h3><p>Kerajaan negeri: <b>${esc(gov.join(" + "))}</b> · ${kk}/${jum} kerusi${kk * 3 >= jum * 2 ? " (majoriti 2/3)" : kk * 2 > jum ? " (majoriti mudah)" : " (tiada majoriti)"}</p>
    <p class="kecil">${Object.entries(K).sort((a, b) => b[1] - a[1]).map(([g, n]) => `<span style="color:${WARNA_GAB[g] || "inherit"}">${esc(g)} ${n}</span>`).join(" · ")}${sudahBubar(nid) ? " · ⚠️ DUN telah dibubarkan" : ""}</p></section>`;
}
// Enakmen negeri lain: diluluskan / gagal secara automatik (dengan kiraan undi)
function enakmenNegeriLain(nid) {
  if (sudahBubar(nid) || !juris(nid)) return;
  const r = { i: pilihDasar(RUU_NEGERI, juris(nid).kerajaan) }; tetapBlok(nid, r);
  const u = kiraUndi(nid, r), d = RUU_NEGERI[r.i];
  rekodDewan({ lv: nid, b: "dun", t: d.t, h: `${u.lulus ? "LULUS" : "GAGAL"}: ${u.ya} setuju, ${u.tidak} menentang${u.perlu ? ` (perlu ${u.perlu} — majoriti 2/3)` : ""}`, k: u.lulus ? teksPop(d.p) : "", p: u.lulus ? d.p : 0 });
}
function kadRingkasDewan(lv) {
  if (!S || !juris(lv)) return "";
  const L = dewan().rekod.filter((r) => r.lv === lv && r.b !== "dn").slice(0, 4), sd = dewan().sidang[lv];
  return `<section class="kad"><h3>📰 Keputusan Terkini ${lv === "pusat" ? "Kerajaan Persekutuan" : esc(namaLv(lv))}</h3>${sd ? `<p>🏛️ <b>${esc(sd.nama)}</b> sedang bersidang.</p>` : ""}${rekodHTML(L)}
    <button class="kedua" onclick="SUBTAB.kerajaan='${lv === "pusat" ? "parlimen" : "dun"}';SUBTAB._dunN='${lv}';render()">Lihat semua & sidang ${lv === "pusat" ? "Parlimen" : "DUN"} →</button></section>`;
}
{
  const _vn = vKerajaanNegara;
  vKerajaanNegara = function vKerajaanNegara__dewan() { return kadRingkasDewan("pusat") + _vn.apply(this, arguments); };
  const _vg = vKerajaanNegeri;
  vKerajaanNegeri = function vKerajaanNegeri__dewan(adaDun) { return (adaDun && negeriSaya() ? kadRingkasDewan(negeriSaya()) : "") + _vg.apply(this, arguments); };
}
