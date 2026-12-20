// ============================================================
// FASA 3: ISU & ADUAN PINTAR
// - ~50% masa nyata: banjir/musim, DM rendah, projek lewat, harga naik, kerusi baharu, kerajaan bertukar,
//   perayaan, aduan susulan (lebih marah), isu portfolio Exco/Menteri.
// - ~50% kombinasi: ciri kawasan (bandar / luar bandar / pantai), kaum, dan jawatan (Ahli Majlis / ADUN /
//   MP / Exco / pembangkang). Senarai lama kekal dalam campuran.
// - Aduan tidak berulang dalam 6 bulan di DM yang sama. Pilihan penyelesaian pintar ikut jawatan & dana.
// ============================================================
function ciriKawasan() {
  const n = DM.map((d) => d.nama).join(" ");
  const pantai = /Kuala|Pantai|Tanjung|Pulau|Teluk|Batu Maung|Pengkalan|Muara/i.test(n + " " + (S.kerusi.dnama || S.kerusi.pnama));
  const kampung = (n.match(/Kg\.?|Kampung|Felda|Ladang|Sungai|Bukit/gi) || []).length, bandar = (n.match(/Taman|Bandar|Jalan|Pekan|Seksyen|Pusat/gi) || []).length;
  return { pantai, jenis: bandar > kampung ? "bandar" : "luar" };
}
const _kK = (m, c, i, l = 0) => ({ melayu: m, cina: c, india: i, lain: l });
function kesanIkutKaum(v) {
  const K = S.kerusi.kaum || {};
  return _kK(+(v * (0.6 + (K.melayu || 0) / 100)).toFixed(1), +(v * (0.6 + (K.cina || 0) / 100)).toFixed(1), +(v * (0.6 + (K.india || 0) / 100)).toFixed(1));
}
// Tindakan utama yang sepadan dengan isu (bukan "turun padang" umum untuk semua isu)
const TINDAKAN_ISU = [
  [/harga (?:hasil tani|getah|padi).*jatuh|hasil tani jatuh/i, "Sumbang input pertanian & desak harga lantai", "pertanian"],
  [/jeti/i, "Baiki jeti sementara & mohon peruntukan naik taraf", "projek"],
  [/nelayan/i, "Sumbang bantuan diesel & peralatan kepada nelayan", "kebajikan"],
  [/harga .*naik/i, "Agih bantuan barang keperluan di DM terjejas", "kebajikan"],
  [/sewa kedai/i, "Rundingkan sewa dengan pemilik & beri geran kecil peniaga", "perniagaan"],
  [/banjir|air pasang/i, "Turun padang, buka pusat pemindahan & agih bantuan", "kebajikan"],
  [/hakisan|benteng/i, "Pasang benteng sementara & desak JPS bertindak", "projek"],
  [/kenal wakil baharu/i, "Adakan jelajah kenal wakil & kumpul senarai keutamaan", "komuniti"],
  [/peralihan kerajaan/i, "Jumpa pegawai daerah pastikan projek diteruskan", "rundingan"],
  [/menjelang .*(?:kesesakan|keselamatan)|kesesakan dan keselamatan/i, "Sumbang kon & gerakkan sukarelawan kawal lalu lintas", "sukarelawan"],
  [/kesesakan/i, "Sumbang kajian trafik & desak lampu isyarat baharu", "perancangan"],
  [/lampu isyarat/i, "Desak PBT baiki segera & pasang lampu sementara", "rundingan"],
  [/pecah rumah|samun|kecurian/i, "Sumbang CCTV & anjur rondaan Rukun Tetangga", "keselamatan"],
  [/portfolio/i, "Arah semakan prestasi jabatan & umum pelan tindakan", "pentadbiran"],
  [/lewat siap/i, "Desak kontraktor & pantau tapak projek setiap minggu", "projek"],
  [/dipinggirkan pembangunan/i, "Lancar projek kecil segera di DM itu", "projek"],
  [/sampah/i, "Gotong-royong pembersihan & sediakan tong sampah", "komuniti"],
  [/letak kereta/i, "Sewa tapak letak kereta sementara & mohon PBT bina baharu", "perancangan"],
  [/klinik/i, "Anjur klinik bergerak bersama doktor sukarelawan", "kesihatan"],
  [/sekolah kekurangan|kelas dan guru/i, "Sumbang kelas tambahan & desak PPD tambah guru", "pendidikan"],
  [/bas sekolah/i, "Sewa bas sekolah tambahan sementara", "pendidikan"],
  [/warga emas/i, "Lancar program ziarah & bantuan bulanan warga emas", "kebajikan"],
  [/geran tanah|tanah pusaka/i, "Bantu waris berurusan dengan pejabat tanah & peguam", "undang"],
  [/internet/i, "Desak penyedia telco & pasang WiFi komuniti sementara", "teknologi"],
  [/jalan kampung|jalan raya rosak|jalan .*rosak/i, "Tampal jalan segera & mohon peruntukan baik pulih", "projek"],
  [/bekalan air/i, "Hantar lori tangki air & desak syarikat air baiki paip", "rundingan"],
  [/aduan ".*" .*belum selesai/i, "Turun padang & selesaikan aduan itu segera", "aduanRakyat"],
];
function pilihanPintar(kos, kat, teks) {
  const kerajaan = S.adun ? kerajaanNegeri() : typeof kerajaanPusatKita === "function" && kerajaanPusatKita();
  const T = TINDAKAN_ISU.find(([rx]) => rx.test(teks || "")) || [null, "Turun padang & selesaikan segera", "kebajikan"];
  const P = [
    { t: `${T[1]} (${RM(kos)})`, kos, kesan: kesanIkutKaum(3), xp: KEMAHIRAN.some((k) => k.id === T[2]) ? T[2] : "kebajikan" },
    { t: "Adakan dialog bersama penduduk", kos: Math.round(kos * 0.2 / 100) * 100, kesan: kesanIkutKaum(1.5), pengaruh: 0.3, xp: "pidato" },
  ];
  if (typeof ahliMajlis === "function" && ahliMajlis() && /Infrastruktur|Alam Sekitar|Pembangunan/.test(kat)) P.push({ t: "Bawa ke Mesyuarat Penuh Majlis (PBT)", kos: 0, kesan: kesanIkutKaum(1.2), xp: "pentadbiran" });
  if (S.exco || (typeof kabinet === "function" && kabinet())) P.push({ t: "Arah agensi di bawah portfolio bertindak", kos: 0, kesan: kesanIkutKaum(2), pengaruh: 0.5, xp: "pentadbiran" });
  if (kerajaan === false) P.push({ t: "Salahkan kerajaan & desak tindakan", kos: 0, kesan: kesanIkutKaum(1), vir: 1, cond: "pembangkang" });
  else if (kerajaan) P.push({ t: "Umum peruntukan kerajaan untuk isu ini", kos: Math.round(kos * 0.5 / 100) * 100, kesan: kesanIkutKaum(2.2), cond: "kerajaan" });
  P.push({ t: "Diam", kos: 0, kesan: kesanIkutKaum(-1.2) });
  return P;
}
function isuNyata() {
  const L = [], t = tarikh(), dmL = DM.map((d, i) => ({ d, i, v: sok(i) })).sort((a, b) => a.v - b.v)[0];
  if ([10, 11, 12, 1].includes(t.bulan)) L.push({ k: "Bencana", t: `Banjir kilat melanda ${pick(DM).nama} selepas hujan lebat musim monsun`, kos: 9000 });
  if (dmL && dmL.v < 42) L.push({ k: "Pembangunan", t: `Penduduk ${dmL.d.nama} dakwa kawasan mereka dipinggirkan pembangunan`, kos: 7000 });
  if (Math.random() < 0.4) L.push({ k: "Ekonomi", t: `Harga ${pick(["beras", "minyak masak", "sayur", "ikan", "gas memasak", "tepung"])} naik, peniaga dan pembeli di ${(S.kerusi.dnama || S.kerusi.pnama)} merungut`, kos: 6000 });
  if (S.minggu - (S.kerusiBaruW ?? -99) < 8) L.push({ k: "Pentadbiran", t: `Penduduk ${(S.kerusi.dnama || S.kerusi.pnama)} mahu kenal wakil baharu dan senarai keutamaan kawasan`, kos: 3000 });
  if (S.minggu - (S.kerajaanBerubahW ?? -99) < 8) L.push({ k: "Pentadbiran", t: `Peralihan kerajaan: projek di ${(S.kerusi.dnama || S.kerusi.pnama)} dikhuatiri tergendala`, kos: 5000 });
  if (typeof musimSemasa === "function") musimSemasa().slice(0, 1).forEach((m) => L.push({ k: "Keselamatan", t: `Kesesakan dan keselamatan jalan raya menjelang ${m.nama} di ${(S.kerusi.dnama || S.kerusi.pnama)}`, kos: 4000 }));
  (S.aduan || []).filter((a) => a.umur >= a.had - 1 && !a.selesai).slice(0, 1).forEach((a) => L.push({ k: a.k in AGENSI ? a.k : "Pentadbiran", t: `Aduan "${a.t}" di ${DM[a.dm]?.nama || "kawasan"} belum selesai, penduduk semakin marah`, kos: Math.round(a.kos * 1.3 / 100) * 100 }));
  if (S.exco && typeof portfolioSaya === "function") { const p = portfolioSaya(); if (p) L.push({ k: "Pentadbiran", t: `Isu portfolio ${p}: rakyat persoal prestasi jabatan`, kos: 6000 }); }
  if (Math.random() < 0.3) L.push({ k: "Pembangunan", t: `Projek ${pick(["dewan orang ramai", "jalan raya", "sistem perparitan", "padang bola", "gerai penjaja", "klinik desa"])} di ${pick(DM).nama} lewat siap`, kos: 8000 });
  return L;
}
const ISU_KOMBO = {
  bandar: [["Infrastruktur", "Kesesakan teruk di persimpangan utama"], ["Keselamatan", "Kes pecah rumah meningkat di kawasan perumahan"], ["Alam Sekitar", "Sampah haram dibuang di tepi jalan"], ["Pembangunan", "Tempat letak kereta tidak mencukupi"], ["Kesihatan", "Klinik kesihatan sesak, waktu menunggu lama"], ["Ekonomi", "Sewa kedai naik, peniaga kecil tutup kedai"], ["Infrastruktur", "Lampu isyarat rosak berhari-hari"], ["Pendidikan", "Sekolah kekurangan kelas dan guru"]],
  luar: [["Infrastruktur", "Jalan kampung rosak teruk"], ["Ekonomi", "Harga hasil tani jatuh, pekebun kecil terjejas"], ["Infrastruktur", "Bekalan air tidak stabil"], ["Kesihatan", "Klinik desa tiada doktor tetap"], ["Pendidikan", "Bas sekolah tidak mencukupi"], ["Kebajikan", "Warga emas tinggal bersendirian tidak terbela"], ["Tanah", "Pertikaian geran tanah pusaka"], ["Infrastruktur", "Liputan internet lemah"]],
  pantai: [["Ekonomi", "Nelayan terjejas cuaca buruk dan harga diesel"], ["Alam Sekitar", "Hakisan pantai ancam rumah penduduk"], ["Bencana", "Air pasang besar masuk ke rumah"], ["Ekonomi", "Jeti nelayan usang"]],
};
const PUNCA_ISU = ["sejak beberapa bulan lalu", "selepas aduan tidak dilayan", "dan tular di media sosial", "menjelang musim perayaan", "menurut penduduk setempat", "sejak projek berdekatan bermula"];
function isuKombinasi() {
  const C = ciriKawasan(), pool = [...ISU_KOMBO[C.jenis], ...(C.pantai ? ISU_KOMBO.pantai : [])];
  const [k, t] = pick(pool);
  return { k, t: `${t} di ${pick(DM).nama} ${pick(PUNCA_ISU)}`, kos: pick([4000, 5000, 6000, 8000]) };
}
function isuPintar() {
  const N = isuNyata(), asas = Math.random() < 0.5 && N.length ? pick(N) : isuKombinasi();
  const p = pilihanPintar(asas.kos, asas.k, asas.t).filter((x) => !x.cond || (x.cond === "kerajaan") === !!(S.adun && kerajaanNegeri()) || x.cond === "pembangkang");
  const i = { k: asas.k, t: asas.t, p, pintar: true };
  const ag = asas.k in AGENSI_ISU ? AGENSI_ISU[asas.k] : AGENSI[asas.k];
  if (ag) { const iD = i.p.findIndex((x) => /^Diam/.test(x.t)); i.p.splice(iD < 0 ? i.p.length : iD, 0, { t: `📨 Rujuk ${ag} untuk tindakan`, kos: 0, kesan: {}, rujuk: ag }); }
  return i;
}
// ---------- Aduan pintar ----------
const ADUAN_PINTAR = {
  bandar: ["Longkang tersumbat di depan rumah kedai", "Lampu jalan padam di lorong belakang", "Pokok tumbang menghalang laluan pejalan kaki", "Bau busuk dari tong sampah awam", "Penghuni flat minta lif dibaiki", "Kenderaan terbiar di tempat letak kereta"],
  luar: ["Jambatan kayu reput di laluan ke kebun", "Paip air pecah di hujung kampung", "Rumah warga emas bocor bila hujan", "Jalan ladang berlumpur tidak boleh dilalui", "Anjing liar serang ternakan penduduk", "Surau perlukan baik pulih bumbung"],
  pantai: ["Benteng pantai runtuh dipukul ombak", "Lampu jeti nelayan rosak", "Bot nelayan rosak dipukul ribut"],
};
const KAT_ADUAN = { "Longkang": "Infrastruktur", "Lampu": "Infrastruktur", "Pokok": "Alam Sekitar", "Bau": "Alam Sekitar", "Penghuni": "Infrastruktur", "Kenderaan": "Keselamatan", "Jambatan": "Infrastruktur", "Paip": "Infrastruktur", "Rumah": "Kebajikan", "Jalan": "Infrastruktur", "Anjing": "Keselamatan", "Surau": "Agama", "Benteng": "Bencana", "Bot": "Ekonomi" };
function aduanPintar() {
  S.adHist ??= {};
  const C = ciriKawasan(), pool = [...ADUAN_PINTAR[C.jenis], ...(C.pantai ? ADUAN_PINTAR.pantai : [])];
  for (let c = 0; c < 10; c++) {
    const dm = rint(0, DM.length - 1), H = (S.adHist[dm] ??= []).filter((x) => S.minggu - x.w < 26);
    S.adHist[dm] = H;
    // susulan: aduan lama yang gagal → lebih marah
    const gagal = (S.aduanGagal || []).find((x) => x.dm === dm && S.minggu - x.w < 12 && !H.some((h) => h.t === "S:" + x.t));
    const t = gagal ? `SUSULAN (penduduk marah): ${gagal.t}` : pick(pool);
    if (!gagal && H.some((h) => h.t === t)) continue;
    H.push({ t: gagal ? "S:" + gagal.t : t, w: S.minggu });
    const k = gagal?.k || KAT_ADUAN[t.split(" ")[0]] || "Infrastruktur";
    const kos = gagal ? Math.round((gagal.kos || 6000) * 1.4 / 100) * 100 : Math.round(rnd(2500, 12000) / 100) * 100;
    S.aduan.push({ id: S.nextId++, k, t, dm, kos, had: TEMPOH_MASALAH, umur: 0, rujuk: 0, nama: typeof namaRawak === "function" ? namaRawak() : pick(NAMA_NPC), pintar: true, susulan: !!gagal });
    return true;
  }
  return false;
}
{
  const _ib = isuBaru;
  isuBaru = function isuBaru__isupintar() {
    if (Math.random() < 0.5 && DM.length) {
      const L = isuL(); if (L.length >= MAKS_ISU) return;
      const i = isuPintar(); if (!L.some((x) => x.t === i.t)) { L.push({ ...i, w: S.minggu }); return; }
    }
    return _ib.apply(this, arguments);
  };
  const _ab = aduanBaru;
  aduanBaru = function aduanBaru__isupintar() {
    if (S.aduan.length >= HAD_ADUAN) return;
    if (Math.random() < 0.5 && DM.length && aduanPintar()) return;
    return _ab.apply(this, arguments);
  };
}

// Pengesan perubahan: kerajaan bertukar / wakil baharu (untuk isu pintar)
{
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__isupintar(...a) {
    const kerLama = (S.kerajaan || []).join(), wakilLama = !!S.adun;
    const r = _ms.apply(this, a);
    if (typeof S === "object" && S) {
      const kerBaru = (S.kerajaan || []).join();
      if (S._kerJejak !== undefined && kerBaru !== kerLama) S.kerajaanBerubahW = S.minggu;
      S._kerJejak = kerBaru;
      if (!wakilLama && S.adun) S.kerusiBaruW = S.minggu;
    }
    return r;
  };
}
