// ============================================================
// PROJEK PEMBANGUNAN (Fasa 7, perkara 52): 570 jenis ikut jawatan.
// Ahli Majlis 50 · ADUN 100 · Ahli Parlimen 90 · Exco 90 (ikut portfolio) · MB 80 ·
// Projek mega 100 (MB/Menteri/TM) · Mega nasional 60 (TPM/PM). PDT untuk pembangkang (senarai kecil–sederhana).
// - Dana ikut jawatan, atau mohon Kerajaan Negeri/Pusat (2–8 minggu: lulus penuh / sebahagian / tolak).
// - Projek mega berperingkat: kajian → EIA → reka bentuk & tanah → tender → bina → siap; dana dibayar ikut tahun.
// - Risiko: lewat, kos naik, kontraktor lari (terbengkalai), rasuah, bantahan. Siap → perasmian, sokongan, berita.
// - Susun semula: percepat / perlahan / kurang skop / tambah skop / runding semula / tangguh / batal.
// - Kerajaan bertukar → projek disemak semula. Petunjuk ekonomi mengawal kemampuan.
// State: S.projek[], S.mohonProjek[], S.ekonomi { indeks, hutang }
// ============================================================
const BID_PROJEK = {
  jalan: ["Kerja Raya", "Infrastruktur", "Pengangkutan"], kesihatan: ["Kesihatan"], pendidikan: ["Pendidikan", "Pengajian Tinggi", "Pendidikan Tinggi"],
  agama: ["Agama"], sukan: ["Belia", "Sukan"], tani: ["Pertanian", "Asas Tani", "Luar Bandar"], rumah: ["Perumahan", "Kerajaan Tempatan"],
  air: ["Sumber Air", "Alam Sekitar", "Sumber Asli"], industri: ["Perindustrian", "Pelaburan", "Perdagangan", "Ekonomi"], pelancongan: ["Pelancongan", "Kebudayaan"],
  kebajikan: ["Kebajikan", "Wanita", "Keluarga"], keselamatan: ["Dalam Negeri", "Pertahanan"], umum: [],
};
const TAHAP_PROJEK = {
  majlis: { nama: "🏘️ Ahli Majlis (PBT)", min: 10000, max: 100000, mgg: [3, 10], src: "majlis", skala: "kecil" },
  adun: { nama: "📍 ADUN (DUN sendiri)", min: 50000, max: 500000, mgg: [6, 20], src: "adun", skala: "kecil" },
  mp: { nama: "🏛️ Ahli Parlimen (Parlimen sendiri)", min: 200000, max: 3e6, mgg: [10, 40], src: "adun", skala: "sederhana" },
  exco: { nama: "📁 Exco (ikut portfolio)", min: 1e6, max: 20e6, mgg: [20, 60], src: "negeri", skala: "besar" },
  mb: { nama: "👑 Menteri Besar (seluruh negeri)", min: 20e6, max: 500e6, mgg: [40, 120], src: "kerajaanNegeri", skala: "besar" },
  mega: { nama: "🏗️ Projek Mega", min: 100e6, max: 5e9, mgg: [104, 260], src: "kementerian", skala: "mega" },
  nasional: { nama: "🇲🇾 Mega Nasional", min: 1e9, max: 50e9, mgg: [156, 416], src: "khas", skala: "nasional" },
};
// [nama, bid] — setiap senarai digandakan dengan varian supaya jumlah tepat
const _P = (s) => s.split("|").map((x) => { const [n, b] = x.split("@"); return [n.trim(), (b || "umum").trim()]; });
const ASAS_PROJEK = {
  majlis: _P("Lampu jalan@jalan|Longkang konkrit@jalan|Taman permainan kanak-kanak@sukan|Gerai penjaja@industri|Tempat letak kereta@jalan|Bonggol jalan@jalan|Tong sampah komunal@air|Lampu taman@sukan|Papan tanda jalan@jalan|Wakaf rehat@umum|Laluan pejalan kaki@jalan|Pondok menunggu bas@jalan|Tandas awam@kesihatan|Gelanggang sepak takraw@sukan|Pasar malam berbumbung@industri|Kawasan rekreasi kecil@sukan|Pagar keselamatan@keselamatan|Lampu isyarat pejalan kaki@jalan|Papan notis komuniti@umum|Pokok teduhan@air|Tempat basuh tangan awam@kesihatan|Ruang niaga belia@industri|Laluan basikal@sukan|Kamera CCTV kejiranan@keselamatan|Perangkap sampah sungai@air"),
  adun: _P("Balai raya@umum|Surau@agama|Padang bola@sukan|Jalan kampung@jalan|Jambatan kecil@jalan|Tadika komuniti@pendidikan|Gelanggang futsal@sukan|Tebatan banjir kecil@air|Jalan ladang@tani|Bekalan air kampung@air|Dewan orang ramai@umum|Gelanggang badminton@sukan|Pusat komuniti@kebajikan|Pondok polis kampung@keselamatan|Klinik desa kecil@kesihatan|Rumah asnaf@kebajikan|Pasar tani@tani|Jeti nelayan kecil@tani|Taman rekreasi@sukan|Perpustakaan desa@pendidikan|Tanah perkuburan@agama|Medan selera@industri|Pusat internet desa@pendidikan|Saliran ladang@tani|Benteng sungai@air|Bengkel kemahiran belia@pendidikan|Rumah transit bencana@kebajikan|Laluan sikal kampung@sukan|Kolam takungan air@air|Gerai usahawan desa@industri|Pusat jagaan harian@kebajikan|Madrasah@agama|Kandang ternakan komuniti@tani|Jalan masuk sekolah@jalan|Lampu solar kampung@jalan|Pusat kitar semula@air|Rumah sewa rakyat kecil@rumah|Pondok bas sekolah@jalan|Taman herba komuniti@tani|Pusat sukan desa@sukan|Galeri warisan kampung@pelancongan|Chalet homestay komuniti@pelancongan|Tempat parkir masjid@agama|Pagar sekolah@pendidikan|Klinik pergigian bergerak@kesihatan|Rumah sukan@sukan|Kedai koperasi kampung@industri|Pembetungan kampung@air|Lorong belakang berturap@jalan|Balai bomba sukarela@keselamatan"),
  mp: _P("Klinik kesihatan@kesihatan|Dewan serbaguna besar@umum|Sekolah tambahan@pendidikan|Jejantas@jalan|Pasar awam@industri|Kolej komuniti@pendidikan|Kompleks sukan@sukan|Jalan penghubung@jalan|Balai polis@keselamatan|Hospital daerah kecil@kesihatan|Pusat aktiviti warga emas@kebajikan|Kompleks belia@sukan|Perpustakaan awam@pendidikan|Terminal bas@jalan|Masjid daerah@agama|Pusat dialisis@kesihatan|Kolam renang awam@sukan|Taman perindustrian kecil@industri|Pusat transformasi luar bandar@tani|Rumah mampu milik@rumah|Stadium mini@sukan|Pusat latihan vokasional@pendidikan|Balai bomba@keselamatan|Jambatan sungai@jalan|Rawatan air sisa@air|Pusat pemulihan dalam komuniti@kebajikan|Kompleks penjaja@industri|Pusat kraf tangan@pelancongan|Lebuh raya kecil daerah@jalan|Projek tebatan banjir daerah@air|Hab digital@pendidikan|Pusat kesihatan ibu & anak@kesihatan|Pusat penempatan semula banjir@kebajikan|Kawasan rekreasi tasik@pelancongan|Pusat pengumpulan hasil tani@tani|Kompleks mahkamah kecil@keselamatan|Pusat zakat@agama|Asrama pelajar@pendidikan|Gelanggang sukan tertutup@sukan|Pusat inkubator usahawan@industri|Klinik 1Malaysia@kesihatan|Rumah orang tua@kebajikan|Jalan pintas pekan@jalan|Pusat sehenti agensi@umum|Taman eko-rimba@air"),
  exco: _P("Tali air ladang@tani|Ladang kontrak@tani|Agro-taman@tani|Pusat benih@tani|Kompleks belia negeri@sukan|Akademi sukan negeri@sukan|Chalet pelancongan@pelancongan|Jeti pelancongan@pelancongan|Muzium negeri@pelancongan|Perumahan rakyat negeri@rumah|Pusat inkubator usahawan@industri|Kawasan perindustrian IKS@industri|Jeti nelayan@tani|Kompleks pendaratan ikan@tani|Masjid negeri@agama|Maahad tahfiz negeri@agama|Klinik pakar negeri@kesihatan|Sekolah agama negeri@pendidikan|Kolej negeri@pendidikan|Loji rawatan air@air|Empangan kecil@air|Taman paya bakau@air|Jalan negeri@jalan|Jambatan negeri@jalan|Pusat kebajikan wanita@kebajikan|Rumah perlindungan@kebajikan|Kompleks keluarga@kebajikan|Pusat kebudayaan@pelancongan|Pusat sukan air@sukan|Pusat pemprosesan hasil tani@tani|Pusat pengumpulan getah@tani|Ladang ternakan negeri@tani|Bandar perindustrian halal@industri|Taman teknologi@industri|Kompleks perumahan penjawat awam@rumah|Hospital daerah@kesihatan|Pusat rawatan dadah@kesihatan|Lebuh raya akses pelancongan@pelancongan|Taman negeri@air|Kompleks kebajikan bersepadu@kebajikan|Kompleks Islam@agama|Pusat latihan teknikal@pendidikan|Stadium tertutup@sukan|Perumahan mampu milik negeri@rumah|Pusat inovasi pertanian@tani"),
  mb: _P("Hospital pakar negeri@kesihatan|Kompleks pentadbiran negeri@umum|Lebuh raya negeri@jalan|Empangan@air|Taman perindustrian@industri|Bandar baharu@rumah|Stadium negeri@sukan|Universiti negeri@pendidikan|Pusat konvensyen negeri@pelancongan|Pelabuhan negeri@industri|Lapangan terbang kecil@jalan|Monorel bandar@jalan|Projek tebatan banjir negeri@air|Loji janakuasa solar@industri|Zon ekonomi khas@industri|Bandar pelancongan pantai@pelancongan|Kompleks sukan negeri@sukan|Hab logistik@industri|Masjid negeri baharu@agama|Perumahan rakyat besar@rumah|Jambatan merentas sungai@jalan|Lebuh raya pesisir@jalan|Pusat perubatan negeri@kesihatan|Kota ilmu@pendidikan|Taman sains@industri|Loji air serantau@air|Agropolitan@tani|Hab halal negeri@industri|Pusat bandar baharu@rumah|Kompleks kebudayaan negeri@pelancongan|Lebuh raya pantai@jalan|Kawasan pelancongan eko@pelancongan|Terminal bas bersepadu@jalan|Pusat kecemerlangan sukan@sukan|Hospital wanita & kanak-kanak@kesihatan|Kampus teknikal negeri@pendidikan|Pusat kitar semula negeri@air|Taman industri hijau@industri|Bandar satelit@rumah|Pelabuhan perikanan@tani"),
  mega: _P("Universiti awam baharu@pendidikan|Hospital besar@kesihatan|Lapangan terbang serantau@jalan|Pusat latihan polis@keselamatan|Pangkalan tentera@keselamatan|Lebuh raya utara–selatan kedua@jalan|Landasan kereta api serantau@jalan|Pelabuhan kontena@industri|Empangan hidroelektrik@air|Loji tenaga gas@industri|Taman perindustrian berat@industri|Bandar universiti@pendidikan|Hab penerbangan@jalan|Hospital rujukan@kesihatan|Institut penyelidikan@pendidikan|Hab teknologi digital@industri|Projek tebatan banjir lembangan@air|Loji penyahgaraman@air|Kompleks sukan nasional serantau@sukan|Perumahan rakyat berskala besar@rumah|Lebuh raya bandar@jalan|Sistem rel bandar@jalan|Pusat pemprosesan makanan nasional@tani|Taman agroteknologi@tani|Zon perdagangan bebas@industri|Pelabuhan pelancongan kapal persiaran@pelancongan|Pusat kanser@kesihatan|Akademi tentera@keselamatan|Pusat kawalan sempadan@keselamatan|Loji rawatan sisa pepejal@air|Jambatan laut@jalan|Kompleks mahkamah@keselamatan|Pusat pelancongan warisan@pelancongan|Bandar aeroangkasa@industri|Pusat data nasional@industri|Taman tenaga boleh baharu@industri|Hab halal antarabangsa@industri|Kampus perubatan@kesihatan|Terowong lebuh raya@jalan|Rangkaian pengairan padi@tani|Kota kesihatan@kesihatan|Kompleks penjara@keselamatan|Pusat pemulihan banjir@kebajikan|Pusat kebajikan bersepadu nasional@kebajikan|Lebuh raya timur@jalan|Pusat pengajian Islam antarabangsa@agama|Kompleks pentadbiran persekutuan@umum|Stadium serantau@sukan|Pelabuhan minyak & gas@industri|Rangkaian jalur lebar luar bandar@pendidikan"),
  nasional: _P("Landasan kereta api merentas negeri@jalan|Lebuh raya timur–barat baharu@jalan|Pelabuhan antarabangsa@industri|Empangan nasional@air|Bandar pintar@rumah|Terowong banjir bandar@air|Loji tenaga nuklear awam@industri|Rel laju antara bandar@jalan|Lapangan terbang antarabangsa baharu@jalan|Jambatan merentas selat@jalan|Grid tenaga nasional@industri|Bandar pentadbiran baharu@umum|Koridor ekonomi wilayah@industri|Rangkaian lebuh raya Borneo@jalan|Program perumahan sejuta rumah@rumah|Rangkaian 5G nasional@pendidikan|Projek pemindahan air antara negeri@air|Hab maritim nasional@industri|Taman sains nasional@pendidikan|Sistem rel pantai timur@jalan|Bandar kewangan antarabangsa@industri|Rangkaian hospital nasional@kesihatan|Pusat angkasa nasional@industri|Kota ilmu nasional@pendidikan|Projek tebatan banjir nasional@air|Pelabuhan transhipment@industri|Lebuh raya pesisir nasional@jalan|Taman tenaga solar nasional@industri|Bandar perindustrian pintar@industri|Rangkaian keselamatan makanan nasional@tani"),
};
const VARIAN_PROJEK = { majlis: ["", " (naik taraf)"], adun: ["", " (naik taraf)"], mp: ["", " (fasa 2)"], exco: ["", " (fasa 2)"], mb: ["", " (fasa 2)"], mega: ["", " — fasa lanjutan"], nasional: ["", " — sambungan"] };
const JENIS_PROJEK = [];
Object.entries(ASAS_PROJEK).forEach(([tp, L]) => {
  const T = TAHAP_PROJEK[tp], n = L.length;
  VARIAN_PROJEK[tp].forEach((v, vi) => L.forEach(([nama, bid], i) => {
    const f = n > 1 ? i / (n - 1) : 0.5, kos = Math.round((T.min + (T.max - T.min) * Math.pow((f * 7 + 3) % 10 / 10, 1.6)) * (vi ? 0.7 : 1) / 1000) * 1000;
    JENIS_PROJEK.push({ id: `${tp}_${i}_${vi}`, tp, nama: nama + v, bid, kos: Math.max(T.min, kos), mgg: Math.round(T.mgg[0] + (T.mgg[1] - T.mgg[0]) * ((kos - T.min) / (T.max - T.min || 1))) });
  }));
});
// Exco 90: 45 asas × 2; MB 80: 40 × 2 — jumlah semua = 50+100+90+90+80+100+60 = 570
const PERINGKAT_MEGA = [["kajian", "🔍 Kajian kemungkinan", 13, 26], ["eia", "🌿 Kajian EIA & sosial", 13, 26], ["tanah", "📐 Reka bentuk & pengambilan tanah", 26, 52], ["tender", "📝 Tender & lantikan kontraktor", 8, 16], ["bina", "🏗️ Pembinaan", 0, 0]];
const ST_PROJEK = { jalan: "🚧 Berjalan", gendala: "⏸️ Tergendala", tangguh: "⏳ Ditangguh", siap: "✅ Siap", batal: "❌ Dibatal", bengkalai: "🏚️ Terbengkalai" };

// ---------- Siapa boleh ----------
function tahapProjekSaya() {
  const L = [];
  if (typeof ahliMajlis === "function" && ahliMajlis()) L.push("majlis");
  if (S.adun && jenisKerusi() === "dun") L.push("adun");
  if (S.adun && jenisKerusi() === "parlimen") L.push("mp");
  if (S.exco && S.exco.length) L.push("exco");
  if (S.mb) L.push("mb", "mega");
  const kb = typeof kabinet === "function" ? kabinet() : null;
  if (kb === "menteri" || kb === "tmenteri") L.push("mega");
  if (kb === "pm" || kb === "tpm") L.push("mega", "nasional");
  return [...new Set(L)];
}
const bolehPDT = () => !!(S.adun || ahliMajlis?.()) && !(typeof kerajaanNegeri === "function" && kerajaanNegeri());
function padanPortfolio(J) {
  if (J.tp === "exco") { const ks = BID_PROJEK[J.bid] || []; return J.bid === "umum" || (S.exco || []).some((p) => ks.some((k) => p.includes(k))); }
  if (J.tp === "mega" && !S.mb && ["menteri", "tmenteri"].includes(kabinet?.())) { const ks = BID_PROJEK[J.bid] || []; return J.bid === "umum" || (S.kabinet?.kem || []).some((p) => ks.some((k) => p.includes(k))); }
  return true;
}
const berperingkat = (tp) => tp === "mega" || tp === "nasional" || tp === "mb";
function ekonomi() { return (S.ekonomi ??= { indeks: 60, hutang: 0 }); }
const projek = () => (S.projek ??= []);
function sumberProjek(tp) { if (tp === "mega") return S.mb ? "kerajaanNegeri" : ["pm", "tpm"].includes(kabinet?.()) ? "khas" : "kementerian"; return TAHAP_PROJEK[tp].src; }
const srcBayar = (p) => (["negeri", "pusat", "pdt", "geran"].includes(p.dana) ? "sendiri" : p.dana);
const projekAktif = () => projek().filter((p) => ["jalan", "gendala", "tangguh"].includes(p.st));

// ---------- Mula projek ----------
function mulaProjek(id, dana) {
  const J = JENIS_PROJEK.find((x) => x.id === id); if (!J) return;
  if (!tahapProjekSaya().includes(J.tp) || !padanPortfolio(J)) return toast("Jawatan anda tidak boleh memulakan projek ini.");
  if (projek().some((p) => p.id === id && ["jalan", "gendala", "tangguh"].includes(p.st))) return toast("Projek jenis ini sedang berjalan.");
  const dm = ["majlis", "adun", "mp"].includes(J.tp) ? +($("#pj-dm")?.value ?? S.dmPilih ?? 0) : null;
  const ber = berperingkat(J.tp) && J.kos >= 100e6, tahun = Math.max(1, Math.ceil(J.mgg / 52));
  const bayarAwal = dana ? 0 : ber ? Math.round(J.kos / tahun) : J.kos;
  if (!dana && !bayar(bayarAwal, sumberProjek(J.tp))) return render();
  if (!dana && ber && ekonomi().indeks < 35 && Math.random() < 0.5) log(`📉 Ekonomi lemah: pengkritik mempersoal projek ${J.nama}.`, "buruk");
  const tender = $("#pj-tender")?.value || "terbuka";
  const p = { uid: (S.projekUid = (S.projekUid || 0) + 1), id, nama: J.nama, tp: J.tp, dm, kos: J.kos, dibayar: bayarAwal + (dana || 0), kemajuan: 0, st: "jalan",
    mula: S.minggu, binaMgg: J.mgg * (tender === "terus" ? 0.9 : 1), ker: (S.kerajaan || []).join(), manfaat: 1, tender, dana: dana ? "geran" : sumberProjek(J.tp),
    peringkat: ber ? 0 : 4, bakiPer: ber ? rint(PERINGKAT_MEGA[0][2], PERINGKAT_MEGA[0][3]) : 0, tahunBayar: tarikh().tahun };
  projek().push(p);
  if (ber) { ekonomi().hutang += J.kos / 1e9 * 0.2; }
  xp("analisisDasar", 6); xp("rangkaian", 3);
  log(`🏗️ Projek dimulakan: ${J.nama}${dm != null && DM[dm] ? ` di ${DM[dm].nama}` : ""} (${RM(J.kos)}${ber ? `, berperingkat; peruntukan tahun ini ${RM(bayarAwal)}` : ""}).`, "baik");
  if (ber && typeof beritaBaru === "function") beritaBaru({ sek: J.tp === "nasional" ? "nasional" : "negeri", jenis: "puji", pemain: true, tajuk: `${namaPenuh()} umum projek ${J.nama} bernilai ${RM(J.kos)}` });
  simpan(); render();
}
// ---------- Mohon dana Negeri / Pusat / PDT ----------
function mohonDanaProjek(id, ke) {
  const J = JENIS_PROJEK.find((x) => x.id === id); if (!J) return;
  const pdt = ke === "pdt";
  if (pdt && !bolehPDT()) return toast("PDT hanya untuk wakil/Ahli Majlis pembangkang.");
  if (!pdt && !tahapProjekSaya().includes(J.tp)) return toast("Jawatan anda tidak boleh memohon projek ini.");
  if ((S.mohonProjek ||= []).some((m) => m.id === id)) return toast("Permohonan projek ini sedang diproses.");
  const dm = ["majlis", "adun", "mp"].includes(J.tp) ? +($("#pj-dm")?.value ?? 0) : null;
  S.mohonProjek.push({ id, ke, dm, siap: S.minggu + rint(2, 8), w: S.minggu });
  log(`📨 Permohonan dana ${pdt ? "Pejabat Daerah & Tanah" : ke === "pusat" ? "Kerajaan Pusat" : "Kerajaan Negeri"} untuk ${J.nama} dihantar (keputusan 2–8 minggu).`);
  simpan(); render();
}
function prosesMohonProjek() {
  (S.mohonProjek || []).filter((m) => S.minggu >= m.siap).forEach((m) => {
    const J = JENIS_PROJEK.find((x) => x.id === m.id); if (!J) return;
    const kerajaan = m.ke === "pusat" ? kerajaanPusatKita() : kerajaanNegeri();
    let pel = 40 + lvl("rangkaian") * 3 + lvl("rundingan") * 2 + S.pengaruh * 0.2 + (kerajaan ? 20 : -15) + (ekonomi().indeks - 60) * 0.3;
    if (m.ke === "pdt") pel = 30 + lvl("rundingan") * 3 + Math.max(0, S.viral) * 0.8 + (m.dm != null && DM[m.dm] ? Math.max(0, 50 - sok(m.dm)) * 0.5 : 0);
    const r = Math.random() * 100;
    if (r < pel * 0.6) { const dana = J.kos; mulaGeran(J, m, dana, "penuh"); }
    else if (r < pel) { mulaGeran(J, m, Math.round(J.kos * 0.6), "sebahagian"); }
    else {
      log(`❌ Permohonan dana ${J.nama} ditolak.`, "buruk");
      if (m.ke === "pdt") S.pdtTolak = { nama: J.nama, w: S.minggu };
    }
  });
  S.mohonProjek = (S.mohonProjek || []).filter((m) => S.minggu < m.siap);
}
function mulaGeran(J, m, dana, jenis) {
  const p = { uid: (S.projekUid = (S.projekUid || 0) + 1), id: J.id, nama: J.nama, tp: J.tp, dm: m.dm, kos: jenis === "penuh" ? J.kos : dana, dibayar: dana, kemajuan: 0, st: "jalan", mula: S.minggu,
    binaMgg: J.mgg * (jenis === "penuh" ? 1 : 0.8), ker: (S.kerajaan || []).join(), manfaat: jenis === "penuh" ? 1 : 0.6, tender: "terbuka", dana: m.ke, peringkat: 4, bakiPer: 0, tahunBayar: 9999, pdt: m.ke === "pdt" };
  projek().push(p);
  log(`✅ Permohonan dana ${J.nama} diluluskan ${jenis === "penuh" ? "penuh" : "sebahagian (skop dikurangkan)"}: ${RM(dana)}. Projek dimulakan.`, "baik penting");
}
function jadikanIsuPDT() {
  const t = S.pdtTolak; if (!t) return;
  S.pdtTolak = null; kesanSemua(0.25); _vir(1.5);
  if (typeof beritaBaru === "function") beritaBaru({ sek: "kawasan", jenis: "isu", pemain: true, tajuk: `"Kerajaan anaktirikan kawasan pembangkang": ${namaPenuh()} bangkitkan penolakan projek ${t.nama}` });
  log(`📣 Anda menjadikan penolakan projek ${t.nama} sebagai isu. Penduduk bersimpati.`, "baik"); simpan(); render();
}

// ---------- Mingguan ----------
function siapProjek(p) {
  p.st = "siap"; p.kemajuan = 100; p.siapW = S.minggu;
  const g = p.manfaat, T = p.tp;
  if (["majlis", "adun", "mp"].includes(T) && p.dm != null && DM[p.dm]) { S.bonus[p.dm] += clamp(p.kos / 60000 * 0.3, 0.3, 3) * g; if (T === "mp") kesanSemua(0.1 * g); }
  else kesanSemua((T === "exco" ? 0.3 : T === "mb" ? 0.8 : 1.2) * g);
  tambahPengaruh((T === "nasional" ? 6 : T === "mega" ? 4 : T === "mb" ? 2.5 : T === "exco" ? 1.5 : 0.6) * g);
  if (berperingkat(T)) ekonomi().indeks = clamp(ekonomi().indeks + (T === "nasional" ? 3 : 1.5) * g, 0, 100);
  if (p.pdt && Math.random() < 0.5) log(`🤝 Kerajaan turut mendakwa projek ${p.nama} sebagai usaha mereka ("berebut kredit").`);
  log(`🎀 Majlis perasmian ${p.nama}${p.dm != null && DM[p.dm] ? ` di ${DM[p.dm].nama}` : ""}! Rakyat gembira.`, "baik penting");
  if (typeof beritaBaru === "function") beritaBaru({ sek: T === "nasional" || T === "mega" ? "nasional" : "kawasan", jenis: "puji", pemain: true, tajuk: `${p.nama} dirasmikan oleh ${namaPenuh()}` });
}
function projekMingguan(tahunBaru) {
  const E = ekonomi();
  E.indeks = clamp(E.indeks + rnd(-0.6, 0.6) - Math.max(0, projekAktif().filter((p) => berperingkat(p.tp)).length - 5) * 0.15 + (60 - E.indeks) * 0.01, 5, 95);
  E.hutang = Math.max(0, E.hutang * 0.999);
  prosesMohonProjek();
  projekAktif().forEach((p) => {
    // Bayaran tahunan projek berperingkat
    if (tahunBaru && p.st !== "tangguh" && p.dibayar < p.kos && p.tahunBayar !== tarikh().tahun) {
      const syer = Math.min(p.kos - p.dibayar, Math.round(p.kos / Math.max(1, Math.ceil(p.binaMgg / 52))));
      if (bayar(syer, srcBayar(p))) { p.dibayar += syer; p.tahunBayar = tarikh().tahun; if (p.st === "gendala") p.st = "jalan"; log(`📊 Peruntukan tahunan ${RM(syer)} untuk ${p.nama} dimasukkan dalam belanjawan.`); }
      else { p.st = "gendala"; log(`⏸️ Peruntukan tahunan ${p.nama} tidak mencukupi. Projek tergendala.`, "buruk"); }
      document.querySelectorAll(".toast").forEach((t) => t.remove());
    }
    if (p.st !== "jalan") return;
    // Peringkat awal projek mega
    if (p.peringkat < 4) {
      if (--p.bakiPer > 0) return;
      const P = PERINGKAT_MEGA[p.peringkat][0];
      if (P === "kajian" && Math.random() < 0.08) { p.st = "batal"; log(`🔍 Kajian kemungkinan mendapati ${p.nama} tidak berdaya maju. Projek dibatalkan.`, "buruk"); return; }
      if (P === "eia" && Math.random() < 0.2) { p.bakiPer = 8; kesanSemua(-0.1); log(`🌿 NGO dan penduduk membantah ${p.nama} semasa kajian EIA. Tempoh bertambah.`, "buruk"); return; }
      if (P === "tanah" && Math.random() < 0.15) { p.bakiPer = 13; p.kos = Math.round(p.kos * 1.05); log(`📐 Pertikaian pampasan tanah untuk ${p.nama}. Tempoh & kos bertambah.`, "buruk"); return; }
      if (P === "tender" && p.tender === "terus") S.sprm += 0.5;
      p.peringkat++;
      if (p.peringkat < 4) p.bakiPer = rint(PERINGKAT_MEGA[p.peringkat][2], PERINGKAT_MEGA[p.peringkat][3]);
      log(`➡️ ${p.nama}: masuk peringkat ${PERINGKAT_MEGA[p.peringkat][1]}.`);
      return;
    }
    // Pembinaan
    let laju = 100 / Math.max(1, p.binaMgg) * rnd(0.7, 1.2);
    if (berperingkat(p.tp) && p.dibayar < p.kos * Math.min(1, (p.kemajuan + 15) / 100)) laju *= 0.4; // dana tahunan belum masuk
    if (Math.random() < 0.02) { laju = 0; log(`🌧️ ${p.nama}: kerja terhenti seminggu (cuaca / bahan lewat).`); }
    if (Math.random() < 0.006) { const n = Math.round(p.kos * 0.08); p.kos += n; log(`💸 Kos bahan naik: ${p.nama} bertambah ${RM(n)}.`, "buruk"); }
    if (p.tender === "terus" && Math.random() < 0.004) { S.sprm += 3; _int(-2); log(`🔎 SPRM menyiasat tender rundingan terus ${p.nama}.`, "buruk penting"); }
    if (Math.random() < 0.002 * (p.tender === "terus" ? 2 : 1)) {
      p.st = "bengkalai"; _vir(-2); kesanSemua(-0.15);
      log(`🏚️ Kontraktor ${p.nama} lari! Projek terbengkalai.`, "buruk penting");
      if (typeof beritaBaru === "function") beritaBaru({ sek: "kawasan", jenis: "kritik", pemain: true, tajuk: `Projek ${p.nama} terbengkalai, penduduk marah` });
      if (p.dm != null && DM[p.dm]) S.aduan.push({ id: S.nextId++, k: "Pembangunan", t: `Projek ${p.nama} terbengkalai`, dm: p.dm, kos: Math.round(Math.min(p.kos * 0.2, 200000) / 100) * 100, had: TEMPOH_MASALAH, umur: 0, rujuk: 0, nama: pick(NAMA_NPC) });
      return;
    }
    p.kemajuan = Math.min(100, p.kemajuan + laju);
    if (p.kemajuan >= 100) siapProjek(p);
  });
  // Kerajaan bertukar → semakan semula projek kerajaan lama
  const ker = (S.kerajaan || []).join();
  projekAktif().filter((p) => p.ker !== ker && ["exco", "mb", "mega", "nasional"].includes(p.tp)).forEach((p) => {
    p.ker = ker;
    if (tahapProjekSaya().includes(p.tp)) { p.semak = true; return; }
    const r = Math.random();
    if (r < 0.35) { p.st = "batal"; log(`❌ Kerajaan baharu membatalkan ${p.nama}. Pampasan dibayar kepada kontraktor.`, "buruk penting"); if (typeof beritaBaru === "function") beritaBaru({ sek: "politik", jenis: "kritik", pemain: true, tajuk: `Kerajaan baharu batal ${p.nama}; bekas penaja kecewa` }); }
    else if (r < 0.7) { p.kos = Math.round(p.kos * 0.6); p.manfaat *= 0.6; log(`✂️ Kerajaan baharu mengurangkan skop ${p.nama}.`, "buruk"); }
    else log(`🤝 Kerajaan baharu meneruskan ${p.nama}.`);
  });
}
// ---------- Susun semula (perkara 52.3) ----------
const UBAH_PROJEK = {
  percepat: ["⏩ Percepat", "Tempoh −25%, kos tahunan lebih tinggi"],
  perlahan: ["🐢 Perlahankan", "Tempoh +30%, kos tahunan rendah"],
  kurang: ["✂️ Kurangkan skop", "Kos −40%, tempoh −30%, manfaat −50%; kawasan terjejas kecewa"],
  tambah: ["➕ Tambah skop", "Kos +30%, tempoh +20%, manfaat +40%"],
  runding: ["🤝 Runding semula kontrak", "Cuba turunkan kos 10%; gagal → pampasan 3%"],
  tangguh: ["⏳ Tangguh", "Tiada kemajuan; kos +8% bila disambung"],
  sambung: ["▶️ Sambung semula", "Teruskan projek"],
  batal: ["❌ Batal", "Pampasan 10% baki kos; berita besar"],
};
function ubahProjek(uid, cara) {
  const p = projek().find((x) => x.uid === uid); if (!p || !UBAH_PROJEK[cara]) return;
  if (!tahapProjekSaya().includes(p.tp) && !["majlis", "adun", "mp"].includes(p.tp)) return toast("Anda tiada kuasa ke atas projek ini.");
  const baki = Math.max(0, p.kos - p.dibayar);
  if (cara === "percepat") p.binaMgg *= 0.75;
  if (cara === "perlahan") p.binaMgg *= 1.3;
  if (cara === "kurang") { p.kos = Math.round(p.dibayar + baki * 0.6); p.binaMgg *= 0.7; p.manfaat *= 0.5; kesanSemua(-0.1); if (typeof beritaBaru === "function") beritaBaru({ sek: "politik", jenis: "kritik", pemain: true, tajuk: `Skop ${p.nama} dikurangkan; penduduk kawasan terjejas kecewa` }); }
  if (cara === "tambah") { p.kos = Math.round(p.kos * 1.3); p.binaMgg *= 1.2; p.manfaat *= 1.4; }
  if (cara === "runding") { if (Math.random() * 100 < 40 + lvl("rundingan") * 5) { p.kos = Math.round(p.dibayar + baki * 0.9); toast("Rundingan berjaya: kos turun 10%."); } else { const pm = Math.round(baki * 0.03); if (!bayar(pm, srcBayar(p))) bayar(pm, "sendiri"); toast("Rundingan gagal: kontraktor menuntut pampasan."); } }
  if (cara === "tangguh") p.st = "tangguh";
  if (cara === "sambung") { if (p.st === "tangguh") p.kos = Math.round(p.kos * 1.08); p.st = "jalan"; }
  if (cara === "batal") {
    const pm = Math.round(baki * 0.1); if (pm && !bayar(pm, srcBayar(p))) return render();
    p.st = "batal"; _vir(-1);
    if (typeof beritaBaru === "function") beritaBaru({ sek: "politik", jenis: "kritik", pemain: true, tajuk: `${namaPenuh()} batal ${p.nama}; pampasan ${RM(pm)} kepada kontraktor` });
  }
  p.semak = false;
  log(`🗂️ ${p.nama}: ${UBAH_PROJEK[cara][0]}.`); simpan(); render();
}
// Panel DM: projek di DM ini
function projekDM(i) {
  const L = projek().filter((p) => p.dm === i && p.st !== "batal").slice(-5);
  return L.length ? `<h3>🏗️ Projek di DM ini</h3>${L.map((p) => `<div class="kecil">${ST_PROJEK[p.st]} ${esc(p.nama)} · ${Math.round(p.kemajuan)}%</div>`).join("")}` : "";
}

// ---------- Paparan ----------
function kadProjekSaya(p) {
  const per = p.peringkat < 4 ? PERINGKAT_MEGA[p.peringkat][1] : "🏗️ Pembinaan";
  const sisa = p.peringkat < 4 ? p.bakiPer + p.binaMgg : (100 - p.kemajuan) / 100 * p.binaMgg;
  const kuasa = tahapProjekSaya().includes(p.tp) || ["majlis", "adun", "mp"].includes(p.tp);
  const pil = !["jalan", "gendala", "tangguh"].includes(p.st) || !kuasa ? [] : p.st === "tangguh" ? ["sambung", "batal"] : berperingkat(p.tp) ? ["percepat", "perlahan", "kurang", "tambah", "runding", "tangguh", "batal"] : ["percepat", "runding", "batal"];
  return `<details class="harta-i"${p.semak ? " open" : ""}><summary><span>${ST_PROJEK[p.st]} <b>${esc(p.nama)}</b>${p.semak ? ` <span class="lencana">semak semula</span>` : ""}</span><span class="kecil">${Math.round(p.kemajuan)}% ▾</span></summary>
    ${bar(p.kemajuan, p.st === "jalan" ? "#3f6ad8" : "#c0392b")}
    <div class="kecil">${esc(TAHAP_PROJEK[p.tp].nama)}${p.dm != null && DM[p.dm] ? ` · ${esc(DM[p.dm].nama)}` : ""} · peringkat: ${per} · kos ${RM(p.kos)} · dibayar ${RM(p.dibayar)}${["jalan", "gendala"].includes(p.st) ? ` · anggaran siap ${tarikh(S.minggu + Math.ceil(sisa)).teks}` : ""}${p.tender === "terus" ? " · tender rundingan terus" : ""}${p.pdt ? " · melalui PDT" : ""}</div>
    ${p.st === "gendala" ? `<div class="baris"><button class="kecil" onclick="bayarTahunProjek(${p.uid})">💰 Bayar peruntukan tahun ini</button></div>` : ""}
    ${pil.length ? `<div class="baris">${pil.map((c) => `<button class="kecil ${c === "batal" ? "kedua" : ""}" title="${esc(UBAH_PROJEK[c][1])}" onclick="ubahProjek(${p.uid},'${c}')">${UBAH_PROJEK[c][0]}</button>`).join("")}</div>` : ""}</details>`;
}
function bayarTahunProjek(uid) {
  const p = projek().find((x) => x.uid === uid); if (!p) return;
  const syer = Math.min(p.kos - p.dibayar, Math.round(p.kos / Math.max(1, Math.ceil(p.binaMgg / 52))));
  if (!bayar(syer, srcBayar(p))) return render();
  p.dibayar += syer; p.tahunBayar = tarikh().tahun; p.st = "jalan"; log(`💰 Peruntukan ${RM(syer)} dibayar; ${p.nama} disambung.`, "baik"); simpan(); render();
}
function vProjek() {
  const T = tahapProjekSaya(), E = ekonomi(), A = projekAktif(), siap = projek().filter((p) => p.st === "siap").length;
  let h = `<section class="kad"><h3>🏗️ Projek Pembangunan</h3><div class="harta-ring"><div><span class="kecil">Aktif</span><b>${A.length}</b></div><div><span class="kecil">Siap</span><b>${siap}</b></div><div><span class="kecil">Indeks ekonomi</span><b class="${E.indeks >= 55 ? "hijau" : E.indeks < 40 ? "merah" : ""}">${E.indeks.toFixed(0)}</b></div><div><span class="kecil">Jenis projek</span><b>${JENIS_PROJEK.length}</b></div></div>
    <p class="kecil">${T.length ? `Anda boleh memulakan: ${T.map((t) => TAHAP_PROJEK[t].nama).join(", ")}.` : "Anda belum memegang jawatan yang membolehkan projek pembangunan."}${bolehPDT() ? " Sebagai pembangkang, anda boleh memohon projek melalui <b>Pejabat Daerah & Tanah (PDT)</b>." : ""} ${E.indeks < 40 ? "⚠️ Ekonomi lemah: projek besar dikritik dan dana sukar diluluskan." : ""}</p>
    ${S.pdtTolak ? `<div class="baris"><button onclick="jadikanIsuPDT()">📣 Jadikan isu: penolakan projek ${esc(S.pdtTolak.nama)}</button></div>` : ""}</section>`;
  h += subTab("projek", [
    ["saya", `🚧 Projek Saya (${A.length})`, () => `<section class="kad">${projek().length ? [...projek()].reverse().slice(0, 40).map(kadProjekSaya).join("") : `<p class="kecil">Belum ada projek.</p>`}</section>`
      + ((S.mohonProjek || []).length ? `<section class="kad"><h3>📨 Permohonan dana</h3>${S.mohonProjek.map((m) => { const J = JENIS_PROJEK.find((x) => x.id === m.id); return `<div class="kecil">${esc(J?.nama || "")} · ${m.ke === "pdt" ? "PDT" : m.ke === "pusat" ? "Kerajaan Pusat" : "Kerajaan Negeri"} · keputusan ${tarikh(m.siap).teks}</div>`; }).join("")}</section>` : "")],
    ["mula", "➕ Mula Projek", vMulaProjek, true],
  ]);
  return h;
}
function vMulaProjek() {
  const T = tahapProjekSaya(), pdt = bolehPDT();
  const pilihan = [...T, ...(pdt ? ["pdt"] : [])];
  if (!pilihan.length) return `<section class="kad"><p class="kecil">Projek pembangunan dibuka apabila anda menjadi Ahli Majlis, ADUN, Ahli Parlimen, Exco, MB, Menteri atau PM.</p></section>`;
  if (!pilihan.includes(SUBTAB._pjt)) SUBTAB._pjt = pilihan[0];
  const t = SUBTAB._pjt, isPDT = t === "pdt";
  const L = JENIS_PROJEK.filter((J) => isPDT ? (J.tp === "adun" || J.tp === "majlis") && J.kos <= 300000 : J.tp === t && padanPortfolio(J));
  const bids = [...new Set(L.map((J) => J.bid))]; if (!bids.includes(SUBTAB._pjb)) SUBTAB._pjb = "semua";
  const LL = L.filter((J) => SUBTAB._pjb === "semua" || J.bid === SUBTAB._pjb);
  const perluDM = isPDT || ["majlis", "adun", "mp"].includes(t);
  const sumberTeks = isPDT ? "Pejabat Daerah & Tanah" : { majlis: "peruntukan Ahli Majlis", adun: "peruntukan ADUN", mp: "peruntukan Ahli Parlimen", exco: "dana portfolio Exco", mb: "dana Kerajaan Negeri", mega: "dana kementerian / kerajaan negeri", nasional: "peruntukan khas PM/TPM" }[t];
  return `<section class="kad"><div class="baris">${pilihan.map((x) => `<button class="chip ${x === t ? "aktif" : ""}" onclick="SUBTAB._pjt='${x}';render()">${x === "pdt" ? "🏢 PDT (pembangkang)" : TAHAP_PROJEK[x].nama}</button>`).join("")}</div>
    <div class="baris">${["semua", ...bids].map((b) => `<button class="chip ${b === SUBTAB._pjb ? "aktif" : ""}" onclick="SUBTAB._pjb='${b}';render()">${b === "semua" ? "Semua" : b[0].toUpperCase() + b.slice(1)}</button>`).join("")}</div>
    ${perluDM ? `<div class="baris">DM: <select id="pj-dm">${DM.map((d, i) => `<option value="${i}" ${i === (S.dmPilih ?? 0) ? "selected" : ""}>${esc(d.nama)} (${sok(i).toFixed(0)}%)</option>`).join("")}</select></div>` : ""}
    ${berperingkat(t) ? `<div class="baris">Tender: <select id="pj-tender"><option value="terbuka">Terbuka (lebih lama, selamat)</option><option value="terus">Rundingan terus (cepat, risiko SPRM)</option></select></div>` : ""}
    <p class="kecil">Dana: ${sumberTeks}${isPDT ? "" : ", atau mohon Kerajaan Negeri / Pusat (2–8 minggu)"}. ${LL.length} jenis.</p></section>
    <section class="kad">${LL.map((J) => { const ber = berperingkat(J.tp) && J.kos >= 100e6, aktif = projek().some((p) => p.id === J.id && ["jalan", "gendala", "tangguh"].includes(p.st)), tahun = Math.max(1, Math.ceil(J.mgg / 52));
      return `<details class="harta-i"><summary><span><b>${esc(J.nama)}</b>${aktif ? ` <span class="lencana">berjalan</span>` : ""}</span><span class="kecil"><b>${RM(J.kos)}</b> ▾</span></summary>
        <div class="kecil">Tempoh bina ~${J.mgg} minggu${ber ? ` + kajian, EIA, tanah & tender; dibayar ikut tahun (~${RM(J.kos / tahun)} setahun)` : ""} · bidang ${esc(J.bid)}</div>
        <div class="baris">${isPDT ? `<button class="kecil" onclick="mohonDanaProjek('${J.id}','pdt')">📨 Mohon PDT</button>` : `<button class="kecil" ${aktif ? "disabled" : ""} onclick="mulaProjek('${J.id}')">🏗️ Mula (${ber ? RM(J.kos / tahun) + " tahun ini" : RM(J.kos)})</button><button class="kecil kedua" onclick="mohonDanaProjek('${J.id}','negeri')">📨 Mohon Negeri</button><button class="kecil kedua" onclick="mohonDanaProjek('${J.id}','pusat')">📨 Mohon Pusat</button>`}</div></details>`; }).join("")}</section>`;
}

// ---------- Cangkuk ----------
{
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__projek(...a) {
    if (!S || S.tamat || _kiraJalan) return _ms.apply(this, a);
    const t0 = tarikh(), w = S.minggu;
    const r = _ms.apply(this, a);
    if (S && S.minggu !== w) projekMingguan(tarikh().tahun !== t0.tahun);
    return r;
  };
  const _vk = vKawasan;
  vKawasan = function vKawasan__projek() {
    return subTab("kawasan", [["saya", "🏠 Kawasan Saya", vKawasanSaya], ["projek", `🏗️ Projek${projekAktif().length ? ` (${projekAktif().length})` : ""}`, vProjek, true], ["jelajah", "🔎 Jelajah Malaysia", vJelajah], ["peta", "🗺️ Peta Malaysia", vPeta]]);
  };
  void _vk;
  const _pp = perkaraPenting;
  perkaraPenting = function perkaraPenting__projek() {
    const L = _pp.apply(this, arguments);
    projekAktif().filter((p) => p.semak).slice(0, 2).forEach((p) => L.push({ t: `🏗️ Kerajaan bertukar: semak semula projek ${p.nama}`, go: "TAB='kawasan';SUBTAB.kawasan='projek';SUBTAB.projek='saya';" }));
    return L;
  };
}
