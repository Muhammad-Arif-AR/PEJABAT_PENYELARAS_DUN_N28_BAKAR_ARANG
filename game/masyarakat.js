// ============================================================
// FASA 17 — Masyarakat & kawasan (perkara 62, 76, 81–84, 86, 88, 89, 99, 100, 102–105, 116–118, 128–135, 175, 179–181)
// Subtab Kawasan → "🏘️ Masyarakat"; subtab Parti → "🏢 Ahli & Aset". NGO, outlet media, penderma & tokoh semuanya rekaan.
// SISTEM PINTAR: petunjuk kawasan, isu antara negeri, himpunan & perpecahan parti dijana daripada keadaan semasa.
// (79 janji manifesto & 80 rekod Dewan sudah wujud: penjejak janji & rekod Dewan.)
// ============================================================
const KUMPULAN = [
  { id: "peneroka", nama: "Persatuan Peneroka & Pekebun Kecil", tuntut: "Harga minimum sawit & getah", kos: 15000, lapis: "teras" },
  { id: "nelayan", nama: "Persatuan Nelayan Pantai", tuntut: "Subsidi diesel & pangkalan baharu", kos: 12000, lapis: "teras" },
  { id: "petani", nama: "Gabungan Petani Padi", tuntut: "Baja percuma & harga lantai padi", kos: 12000, lapis: "teras" },
  { id: "guru", nama: "Kesatuan Guru Kebangsaan", tuntut: "Kurangkan beban kerja perkeranian", kos: 8000, lapis: "teras", kesatuan: true },
  { id: "alam", nama: "Gerakan Hijau Tempatan", tuntut: "Hentikan pembalakan di hutan simpan", kos: 10000, lapis: "belia" },
  { id: "pengguna", nama: "Persatuan Pengguna Daerah", tuntut: "Kawalan harga barang asas", kos: 8000, lapis: "emas" },
  { id: "penduduk", nama: "Persatuan Penduduk Taman", tuntut: "Baiki jalan, lampu & longkang", kos: 10000, lapis: "teras" },
  { id: "pekerja", nama: "Kesatuan Pekerja Kilang", tuntut: "Gaji minimum & keselamatan kerja", kos: 10000, lapis: "luar", kesatuan: true },
  { id: "pelajar", nama: "Majlis Perwakilan Pelajar (kampus)", tuntut: "Tambang bas & asrama mampu milik", kos: 6000, lapis: "belia" },
  { id: "pesara", nama: "Persatuan Pesara Awam", tuntut: "Pelarasan pencen & klinik", kos: 8000, lapis: "emas" },
];
const GAYA_IMEJ = {
  marhaen: { nama: "🧺 Marhaen (rakyat biasa)", kesan: { teras: 2, emas: 1, luar: 1 } },
  teknokrat: { nama: "💼 Teknokrat", kesan: { belia: 2, luar: 2, emas: -1 } },
  agamawan: { nama: "📿 Agamawan", kesan: { emas: 2, teras: 1, belia: -1 } },
  pejuang: { nama: "✊ Pejuang reformasi", kesan: { belia: 3, teras: -1 } },
  usahawan: { nama: "📈 Usahawan berjaya", kesan: { luar: 2, belia: 1, emas: -1 } },
};
const SLOGAN = ["Rakyat Didahulukan", "Bersama Membina", "Suara Anak Kampung", "Maju Tanpa Rasuah", "Kerja Untuk Semua", "Harapan Baharu", "Berkhidmat, Bukan Berkuasa"];
const WARNA = ["Biru", "Hijau", "Merah", "Oren", "Ungu", "Kuning"];
function masy() {
  const M = (S.masy ??= {
    kump: Object.fromEntries(KUMPULAN.map((k) => [k.id, rint(35, 60)])), media: null, imej: { gaya: null, slogan: null, warna: null }, perisik: null,
    sukarelawan: { n: 0, latih: 0, sem: 60 }, penderma: null, petunjuk: null, isuNegeri: null, laporanPR: null, kadLaporan: null, sejarah: null, kampus: 0,
    ahliPuas: 65, aset: { hq: 0, latihan: 0, kenderaan: 0 }, pecah: null, sempadanW: null, daftar: 0,
  });
  if (!M.media) M.media = Object.fromEntries(MEDIA_REKAAN.umum.map((n, i) => [n, { hub: rint(35, 60), cond: [-1, 0, 1][i % 3] }]));
  if (!M.petunjuk) M.petunjuk = { jenayah: rint(35, 60), internet: rint(40, 85), pengangguran: rint(3, 9), pelancongan: rint(30, 60), pendidikan: rint(45, 75), kesihatan: rint(45, 75), ekonomiGelap: rint(20, 50), urban: rint(20, 70), pemilihBaru: 0, komoditi: { sawit: 4000, getah: 6.5, minyak: 80, koko: 9 } };
  return M;
}

// ---------- 81, 83: NGO & kesatuan ----------
function jumpaKumpulan(id) {
  const M = masy(), k = KUMPULAN.find((x) => x.id === id);
  if (sejukLagi("kump_" + id, 4)) return render();
  M.kump[id] = clamp(M.kump[id] + 3 + lvl("rundingan") * 0.5, 0, 100); xp("rundingan", 3);
  log(`🤝 Anda bertemu ${k.nama}; mereka menyuarakan tuntutan: ${k.tuntut}.`); simpan(); render();
}
function tunaiTuntutan(id) {
  const M = masy(), k = KUMPULAN.find((x) => x.id === id);
  if (sejukLagi("tuntut_" + id, 13)) return render();
  if (!bayar(k.kos, "sendiri")) return render();
  M.kump[id] = clamp(M.kump[id] + 15, 0, 100); kesanSemua(0.12);
  if (typeof lapis === "function") lapis()[k.lapis].sok += 1;
  log(`✅ Anda membantu menunaikan tuntutan ${k.nama} (${k.tuntut}). Mereka berikrar menyokong anda.`, "baik"); simpan(); render();
}
function kadKumpulan() {
  const M = masy();
  return `<section class="kad"><h3>📣 NGO, Kesatuan & Kumpulan Pendesak</h3><p class="kecil">Kumpulan dengan hubungan tinggi menggerakkan undi blok ahlinya untuk anda; hubungan rendah mencetuskan himpunan bantahan atau mogok.</p>
    ${KUMPULAN.map((k) => `<div class="baris-s"><span>${esc(k.nama)}${k.kesatuan ? " ⚒️" : ""} <span class="kecil">· ${esc(k.tuntut)}</span></span><span class="kecil"><b>${M.kump[k.id].toFixed(0)}</b> <button class="kecil kedua" onclick="jumpaKumpulan('${k.id}')" ${bakiCd("kump_" + k.id, 4) ? "disabled" : ""}>Jumpa</button><button class="kecil kedua" onclick="tunaiTuntutan('${k.id}')" ${bakiCd("tuntut_" + k.id, 13) ? "disabled" : ""}>Bantu (${RM(k.kos)})</button></span></div>`).join("")}</section>`;
}
// ---------- 82: Himpunan ----------
function himpunanRawak() {
  const M = masy();
  const lemah = KUMPULAN.filter((k) => M.kump[k.id] < 30);
  if (!lemah.length || Math.random() > 0.05) return;
  const k = pick(lemah), mogok = k.kesatuan;
  modal(mogok ? "⚒️ Mogok Pekerja" : "📢 Himpunan Bantahan", `<p><b>${esc(k.nama)}</b> ${mogok ? "melancarkan mogok" : "mengadakan himpunan"} menuntut: <i>${esc(k.tuntut)}</i>.</p>`, [
    ["Sertai & sokong", () => { M.kump[k.id] += 12; _vir(1); if (!pembangkang() && S.adun) { ubahHub?.(-3); log("📢 Anda menyertai himpunan; rakan gabungan kerajaan tidak senang.", "penting"); } else log("📢 Anda berucap di himpunan dan disambut hangat.", "baik"); simpan(); render(); }],
    ["Runding & redakan", () => { const ok = Math.random() < 0.4 + lvl("rundingan") * 0.06; M.kump[k.id] += ok ? 8 : -3; if (ok) { kesanSemua(0.08); log("🤝 Anda berjaya meredakan keadaan; tuntutan akan dibawa ke pihak berwajib.", "baik"); } else { _vir(-1); log("📢 Rundingan gagal; himpunan berlarutan.", "buruk"); } simpan(); render(); }],
    ["Abaikan", () => { M.kump[k.id] -= 5; kesanSemua(-0.08); if (Math.random() < 0.3) log("🚨 Himpunan bertukar ricuh; anda dikritik kerana berdiam diri.", "buruk penting"); simpan(); render(); }],
  ]);
}
function anjurHimpunan() {
  if (sejukLagi("anjurHimpunan", 26)) return render();
  if (!bayar(20000, "sendiri")) return render();
  const ricuh = Math.random() < 0.15 - lvl("organisasi") * 0.01;
  if (ricuh) { _vir(-2); _int(-1); log("🚨 Himpunan anjuran anda bertukar ricuh; polis menyiasat penganjur.", "buruk penting"); }
  else { _vir(2.5); tambahPengaruh(1); if (typeof lapis === "function") lapis().belia.sok += 1.5; log("📢 Himpunan aman anjuran anda menarik ribuan peserta.", "baik penting"); }
  simpan(); render();
}

// ---------- 84: Hubungan media per outlet ----------
function hubMedia(n, cara) {
  const M = masy(), m = M.media[n]; if (!m) return;
  if (sejukLagi("media_" + n, 6)) return render();
  if (cara === "iklan" && !bayar(8000, "sendiri")) return render();
  m.hub = clamp(m.hub + (cara === "iklan" ? 8 : 4 + lvl("media") * 0.5), 0, 100);
  if (cara === "eksklusif") _vir(0.8 + m.hub / 100);
  log(`📰 ${cara === "iklan" ? "Iklan ditempah dengan" : "Temu bual eksklusif bersama"} ${n}.`, "baik"); simpan(); render();
}
function kadMedia() {
  const M = masy();
  return `<section class="kad"><h3>📰 Hubungan Media (outlet rekaan)</h3><p class="kecil">Hubungan baik → liputan positif setiap minggu (tular). Kecenderungan outlet: pro-kerajaan / bebas / pro-pembangkang.</p>
    ${Object.entries(M.media).map(([n, m]) => `<div class="baris-s"><span>${esc(n)} <span class="kecil">· ${m.cond < 0 ? "pro-kerajaan" : m.cond > 0 ? "pro-pembangkang" : "bebas"}</span></span><span class="kecil"><b>${m.hub.toFixed(0)}</b> <button class="kecil kedua" onclick="hubMedia('${esc(n)}','eksklusif')" ${bakiCd("media_" + n, 6) ? "disabled" : ""}>🎙️</button><button class="kecil kedua" onclick="hubMedia('${esc(n)}','iklan')" ${bakiCd("media_" + n, 6) ? "disabled" : ""}>💲</button></span></div>`).join("")}<p class="kecil">🎙️ temu bual eksklusif · 💲 iklan (RM8,000)</p></section>`;
}

// ---------- 86: Perisikan politik ----------
function tanamPerisik() {
  const M = masy(); if (M.perisik) return;
  if (sejukLagi("perisik", 26)) return render();
  if (!bayar(25000, "sendiri")) return render();
  M.perisik = { w: S.minggu, nama: namaRawak() };
  log(`🕵️ ${M.perisik.nama} kini menjadi "orang dalam" anda di kem ${lawanUtama()}.`, "penting"); simpan(); render();
}
function tarikPerisik() { const M = masy(); if (!M.perisik) return; log(`🕵️ ${M.perisik.nama} ditarik keluar dengan selamat.`); M.perisik = null; simpan(); render(); }

// ---------- 88: Imej peribadi ----------
function pilihImej(jenis, nilai) {
  const M = masy();
  if (sejukLagi("imej_" + jenis, 26)) return render();
  const lama = M.imej[jenis]; M.imej[jenis] = nilai;
  if (jenis === "gaya" && typeof lapis === "function") {
    const L = lapis();
    if (lama) Object.entries(GAYA_IMEJ[lama].kesan).forEach(([k, v]) => (L[k].sok -= v));
    Object.entries(GAYA_IMEJ[nilai].kesan).forEach(([k, v]) => (L[k].sok += v));
    if (lama) _vir(-0.5);
  }
  log(`🎨 Imej baharu: ${jenis === "gaya" ? GAYA_IMEJ[nilai].nama : jenis === "slogan" ? `slogan "${nilai}"` : `warna kempen ${nilai}`}.`); simpan(); render();
}
function kadImej() {
  const M = masy(), I = M.imej;
  return `<section class="kad"><h3>🎨 Imej Peribadi</h3><p class="kecil">Gaya mempengaruhi lapisan pengundi (belia, warga emas, pengundi luar). Tukar terlalu kerap → dilihat tidak konsisten.</p>
    <div class="baris-s"><span>Gaya</span><select onchange="pilihImej('gaya', this.value)" ${bakiCd("imej_gaya", 26) ? "disabled" : ""}><option value="">—</option>${Object.entries(GAYA_IMEJ).map(([k, g]) => `<option value="${k}" ${I.gaya === k ? "selected" : ""}>${g.nama}</option>`).join("")}</select></div>
    <div class="baris-s"><span>Slogan</span><select onchange="pilihImej('slogan', this.value)" ${bakiCd("imej_slogan", 26) ? "disabled" : ""}><option value="">—</option>${SLOGAN.map((s) => `<option ${I.slogan === s ? "selected" : ""}>${s}</option>`).join("")}</select></div>
    <div class="baris-s"><span>Warna kempen</span><select onchange="pilihImej('warna', this.value)" ${bakiCd("imej_warna", 26) ? "disabled" : ""}><option value="">—</option>${WARNA.map((s) => `<option ${I.warna === s ? "selected" : ""}>${s}</option>`).join("")}</select></div>
    <div class="baris-s"><span>🕵️ Orang dalam kem lawan</span>${M.perisik ? `<span class="kecil">${esc(M.perisik.nama)} <button class="kecil kedua" onclick="tarikPerisik()">Tarik keluar</button></span>` : `<button class="kecil kedua" onclick="tanamPerisik()" ${bakiCd("perisik", 26) ? "disabled" : ""}>Tanam (RM25,000)</button>`}</div>
    <p class="kecil">Orang dalam memberi maklumat strategi lawan (bonus sokongan setiap minggu) tetapi jika terbongkar → skandal besar.</p></section>`;
}

// ---------- 89, 99, 179: Program komuniti, kampus & sukarelawan ----------
const PROGRAM_KOMUNITI = [
  { id: "hariSukan", ikon: "🏃", nama: "Hari sukan komuniti", kos: 6000, cd: 13, k: () => { kesanSemua(0.12); lapis().belia.sok += 0.5; } },
  { id: "gotong", ikon: "🧹", nama: "Gotong-royong perdana", kos: 2000, cd: 6, k: () => { kesanSemua(0.08); } },
  { id: "ihya", ikon: "🌙", nama: "Program ihya Ramadan & moreh", kos: 5000, cd: 52, syarat: () => tarikh().bulan === 3, k: () => { kesanKaum(null, { melayu: 0.3, cina: 0, india: 0 }); } },
  { id: "perpaduan", ikon: "🤝", nama: "Majlis perpaduan antara agama & kaum", kos: 4000, cd: 13, k: () => { const ok = Math.random() < 0.85 + lvl("budaya") * 0.02; if (ok) kesanKaum(null, { melayu: 0.1, cina: 0.15, india: 0.15 }); else { _vir(-2); log("⚠️ Ucapan anda di majlis perpaduan dianggap menyentuh isu sensitif; dikecam.", "buruk penting"); } } },
  { id: "kampus", ikon: "🎓", nama: "Debat & dialog politik kampus", kos: 3000, cd: 8, k: () => { lapis().belia.sok += 1; masy().kampus++; xp("debat", 3); if (masy().kampus % 3 === 0 && S.jentera < 10) { S.jentera++; log("🎓 Beberapa mahasiswa menyertai jentera anda sebagai pelapis (+1 jentera).", "baik"); } } },
  { id: "daftarPemilih", ikon: "🗳️", nama: "Kempen daftar pemilih di kawasan sasaran", kos: 5000, cd: 8, k: () => { const n = rint(80, 300); masy().petunjuk.pemilihBaru += n; masy().daftar += n; const i = DM.map((_, i) => i).sort((a, b) => sok(b) - sok(a))[0]; S.bonus[i] += 0.3; return ` ${n} pemilih baharu didaftarkan.`; } },
];
function programKomuniti(id) {
  const p = PROGRAM_KOMUNITI.find((x) => x.id === id); if (!p) return;
  if (p.syarat && !p.syarat()) return toast("Bukan musimnya.");
  if (sejukLagi("komuniti_" + id, p.cd)) return render();
  if (!bayar(p.kos, "sendiri")) return render();
  const x = p.k() || ""; log(`${p.ikon} ${p.nama} dianjurkan.${x}`, "baik"); simpan(); render();
}
function rekrutSukarelawan() {
  const M = masy(); if (sejukLagi("rekrutSuka", 4)) return render();
  if (!bayar(3000, "sendiri")) return render();
  const n = rint(5, 15) + lvl("organisasi"); M.sukarelawan.n += n; log(`🙋 ${n} sukarelawan kempen baharu direkrut (jumlah ${M.sukarelawan.n}).`, "baik"); simpan(); render();
}
function latihSukarelawan() {
  const M = masy(); if (!M.sukarelawan.n) return toast("Tiada sukarelawan.");
  if (sejukLagi("latihSuka", 8)) return render();
  if (!bayar(M.sukarelawan.n * 100, "sendiri")) return render();
  M.sukarelawan.latih = clamp(M.sukarelawan.latih + 15, 0, 100); M.sukarelawan.sem = clamp(M.sukarelawan.sem + 10, 0, 100); xp("organisasi", 4);
  log("🙋 Sukarelawan dilatih: canvassing, PACA & pengangkutan pengundi.", "baik"); simpan(); render();
}
function kadKomuniti() {
  const M = masy(), V = M.sukarelawan;
  return `<section class="kad"><h3>🎪 Program Komuniti & Belia</h3>${PROGRAM_KOMUNITI.filter((p) => !p.syarat || p.syarat()).map((p) => `<div class="baris-s"><span>${p.ikon} ${esc(p.nama)} <span class="kecil">· ${RM(p.kos)}</span></span><button class="kecil kedua" onclick="programKomuniti('${p.id}')" ${bakiCd("komuniti_" + p.id, p.cd) ? "disabled" : ""}>${labelCd("komuniti_" + p.id, p.cd) || "Anjur"}</button></div>`).join("")}</section>
    <section class="kad"><h3>🙋 Sukarelawan Kempen</h3><div class="baris-s"><span>Bilangan</span><b>${V.n}</b></div><div class="baris-s"><span>Latihan</span><b>${V.latih.toFixed(0)}</b></div><div class="baris-s"><span>Semangat</span><b>${V.sem.toFixed(0)}</b></div>
    <p class="kecil">Sukarelawan terlatih & bersemangat menaikkan keluar mengundi penyokong (bonus sokongan semasa kempen). Semangat merosot jika tidak dihargai.</p>
    <div class="baris"><button class="kecil" onclick="rekrutSukarelawan()" ${bakiCd("rekrutSuka", 4) ? "disabled" : ""}>Rekrut (RM3,000)</button><button class="kecil kedua" onclick="latihSukarelawan()" ${bakiCd("latihSuka", 8) ? "disabled" : ""}>Latih (RM100/orang)</button></div></section>`;
}

// ---------- 100: Penderma ----------
const PENDERMA = [
  { nama: "Usahawan tempatan", rm: [5000, 20000], ragu: 0.05 }, { nama: "Syarikat pemaju hartanah", rm: [30000, 120000], ragu: 0.35 },
  { nama: "Persatuan peniaga", rm: [10000, 40000], ragu: 0.1 }, { nama: "Penderma tanpa nama (tunai)", rm: [50000, 200000], ragu: 0.6 },
  { nama: "Diaspora di luar negara", rm: [5000, 30000], ragu: 0.15 }, { nama: "Kontraktor kerajaan", rm: [40000, 150000], ragu: 0.5 },
];
function tawaranPenderma() {
  const M = masy(); if (M.penderma || Math.random() > 0.04) return;
  const P = pick(PENDERMA); M.penderma = { ...P, jumlah: Math.round(rint(P.rm[0], P.rm[1]) / 1000) * 1000, w: S.minggu };
}
function putusPenderma(terima) {
  const M = masy(), P = M.penderma; if (!P) return;
  M.penderma = null;
  if (!terima) { _int(P.ragu > 0.3 ? 1 : 0); log(`💼 Anda menolak sumbangan ${P.nama}.`); return simpan(), render(); }
  S.wang += P.jumlah; catatAkaun?.("masuk", P.jumlah, `Derma kempen: ${P.nama}`, "sendiri");
  (M.rekodDerma ??= []).unshift({ w: S.minggu, nama: P.nama, rm: P.jumlah }); M.rekodDerma.length = Math.min(M.rekodDerma.length, 20);
  if (Math.random() < P.ragu * (1 - lvl("integriti") * 0.03)) { _int(-4); _vir(-3); log(`📰 Skandal: sumbangan ${RM(P.jumlah)} daripada ${P.nama} dikaitkan dengan konflik kepentingan!`, "buruk penting"); }
  else log(`💼 Sumbangan ${RM(P.jumlah)} daripada ${P.nama} diterima dan direkodkan.`, "baik");
  simpan(); render();
}
function kadPenderma() {
  const M = masy(), P = M.penderma;
  let h = `<section class="kad"><h3>💼 Dana Kempen & Penderma</h3>`;
  if (P) h += `<p><b>${esc(P.nama)}</b> menawarkan sumbangan <b>${RM(P.jumlah)}</b>.</p><p class="kecil">Risiko konflik kepentingan: ${P.ragu > 0.4 ? "tinggi" : P.ragu > 0.15 ? "sederhana" : "rendah"}.</p><div class="baris"><button class="kecil" onclick="putusPenderma(true)">Terima</button><button class="kecil kedua" onclick="putusPenderma(false)">Tolak</button></div>`;
  else h += `<p class="kecil">Tiada tawaran derma baharu. Semua sumbangan direkodkan untuk ketelusan.</p>`;
  if (M.rekodDerma?.length) h += M.rekodDerma.slice(0, 6).map((r) => `<div class="baris-s"><span class="kecil">${tarikh(r.w).teks} · ${esc(r.nama)}</span><span>${RM(r.rm)}</span></div>`).join("");
  return h + `</section>`;
}

// ---------- 102–105, 116, 117, 131–133: Petunjuk kawasan (pintar) ----------
const AKSI_PETUNJUK = [
  { id: "rondaan", nama: "🚓 Rondaan komuniti & CCTV", kos: 10000, cd: 8, k: (P) => { P.jenayah = clamp(P.jenayah - 6, 0, 100); kesanSemua(0.06); } },
  { id: "telco", nama: "📶 Lobi menara telekomunikasi & jalur lebar", kos: 8000, cd: 13, k: (P) => { P.internet = clamp(P.internet + 6, 0, 100); lapis().belia.sok += 0.6; } },
  { id: "pelabur", nama: "🏭 Tarik kilang / pasar raya ke kawasan", kos: 20000, cd: 13, k: (P) => { const ok = Math.random() < 0.4 + lvl("ekonomi") * 0.05; if (ok) { P.pengangguran = clamp(P.pengangguran - 1, 1, 20); kesanSemua(0.2); return " Pelabur bersetuju membuka operasi; ratusan peluang kerja!"; } return " Pelabur memilih lokasi lain."; } },
  { id: "antiAlong", nama: "🚫 Kempen anti along, judi haram & penyeludupan", kos: 5000, cd: 8, k: (P) => { P.ekonomiGelap = clamp(P.ekonomiGelap - 5, 0, 100); if (Math.random() < 0.15) { log("⚠️ Anda menerima ugutan selepas mendedahkan sindiket haram.", "buruk"); } } },
  { id: "pelancongan", nama: "🏝️ Festival & promosi pelancongan tempatan", kos: 12000, cd: 13, k: (P) => { P.pelancongan = clamp(P.pelancongan + 6, 0, 100); kesanSemua(0.08); } },
  { id: "klinik", nama: "🏥 Kempen kesihatan & desak klinik baharu", kos: 6000, cd: 8, k: (P) => { P.kesihatan = clamp(P.kesihatan + 4, 0, 100); lapis().emas.sok += 0.5; } },
  { id: "tuisyen", nama: "📚 Program peningkatan prestasi sekolah", kos: 6000, cd: 8, k: (P) => { P.pendidikan = clamp(P.pendidikan + 4, 0, 100); kesanSemua(0.05); } },
];
function aksiPetunjuk(id) {
  const a = AKSI_PETUNJUK.find((x) => x.id === id); if (!a) return;
  if (sejukLagi("ptj_" + id, a.cd)) return render();
  if (!bayar(a.kos, "sendiri")) return render();
  const x = a.k(masy().petunjuk) || ""; log(`${a.nama}.${x}`, "baik"); simpan(); render();
}
function musimKawasan() {
  const b = tarikh().bulan;
  return [b >= 11 || b <= 2 ? "🌧️ Monsun timur laut (risiko banjir pantai timur)" : b >= 5 && b <= 8 ? "☀️ Musim kering (risiko kemarau & jerebu)" : "🌦️ Musim peralihan",
    [6, 7, 8].includes(b) ? "🥭 Musim buah-buahan" : null, [3, 6, 11, 12].includes(b) ? "🎒 Cuti sekolah" : null, [5, 6].includes(b) ? "🕋 Musim haji" : null].filter(Boolean);
}
function kadPetunjuk() {
  const P = masy().petunjuk, K = P.komoditi;
  const row = (k, v, buruk) => `<div class="baris-s"><span>${k}</span><b>${typeof v === "number" ? v.toFixed(v < 20 && k.includes("%") ? 1 : 0) : v}</b></div>${typeof v === "number" && !k.includes("%") ? bar(v, (buruk ? v > 55 : v < 45) ? "#c0392b" : "#1e8449") : ""}`;
  return `<section class="kad"><h3>📊 Petunjuk Kawasan</h3><p class="kecil">${musimKawasan().map(esc).join(" · ")}</p>
    ${row("Indeks jenayah", P.jenayah, true)}${row("Liputan internet", P.internet)}${row("Pengangguran (%)", P.pengangguran)}${row("Pelancongan", P.pelancongan)}${row("Prestasi pendidikan", P.pendidikan)}${row("Kesihatan awam", P.kesihatan)}${row("Ekonomi gelap (along, judi, seludup)", P.ekonomiGelap, true)}${row("Kadar urbanisasi", P.urban)}
    <div class="baris-s"><span>Pemilih baharu didaftar</span><b>${P.pemilihBaru}</b></div>
    <p class="kecil">Harga komoditi: sawit RM${Math.round(K.sawit)}/tan · getah RM${K.getah.toFixed(2)}/kg · minyak USD${Math.round(K.minyak)}/tong · koko RM${K.koko.toFixed(1)}/kg (mempengaruhi pekebun kecil & hasil negeri).</p>
    ${AKSI_PETUNJUK.map((a) => `<div class="baris-s"><span>${esc(a.nama)} <span class="kecil">· ${RM(a.kos)}</span></span><button class="kecil kedua" onclick="aksiPetunjuk('${a.id}')" ${bakiCd("ptj_" + a.id, a.cd) ? "disabled" : ""}>${labelCd("ptj_" + a.id, a.cd) || "Buat"}</button></div>`).join("")}</section>`;
}

// ---------- 134, 180: Perbandingan lawan & sejarah kawasan ----------
function sejarahKawasan() {
  const M = masy();
  if (!M.sejarah || M.sejarah.k !== kerusiLabel()) {
    const kubu = DM.map((d, i) => ({ i, b: base(d) })).sort((a, b) => b.b - a.b);
    M.sejarah = { k: kerusiLabel(), tokoh: [namaRawak(), namaRawak()], kubuKita: kubu.slice(0, 2).map((x) => x.i), kubuLawan: kubu.slice(-2).map((x) => x.i), penggal: rint(2, 6) };
  }
  return M.sejarah;
}
function kadLawanDM() {
  const H = sejarahKawasan(), lw = lawanUtama();
  const rows = DM.map((d, i) => { const k = sok(i), l = clamp(100 - k - rint(3, 8), 0, 100), maj = Math.round(d.pemilih * 0.75 * (k - l) / 100); return { d, i, k, l, maj }; });
  return `<section class="kad"><h3>⚔️ Perbandingan Lawan Setiap DM (vs ${esc(lw)})</h3>${rows.map((r) => `<div class="baris-s"><span>${esc(r.d.nama)}${H.kubuKita.includes(r.i) ? " 🛡️" : H.kubuLawan.includes(r.i) ? " 🏰" : ""}</span><span class="kecil">kita ${r.k.toFixed(0)}% · lawan ~${r.l.toFixed(0)}% · <b style="color:${r.maj >= 0 ? "#1e8449" : "#c0392b"}">${r.maj >= 0 ? "+" : ""}${r.maj.toLocaleString()}</b></span></div>`).join("")}
    <p class="kecil">🛡️ kubu tradisi kita · 🏰 kubu tradisi lawan (sukar ditembusi). Anggaran majoriti = jangkaan undi bersih jika PR diadakan sekarang.</p></section>
    <section class="kad"><h3>📜 Sejarah Politik Kawasan</h3><p>${esc(kerusiLabel())} pernah diwakili tokoh tempatan <b>${esc(H.tokoh[0])}</b> selama ${H.penggal} penggal; ${esc(H.tokoh[1])} pula dikenang sebagai pejuang pembangunan kawasan ini.</p><p class="kecil">Kubu tradisi: ${H.kubuKita.map((i) => esc(DM[i].nama)).join(", ")} (kita) · ${H.kubuLawan.map((i) => esc(DM[i].nama)).join(", ")} (lawan).</p></section>`;
}

// ---------- 62: Isu antara negeri (pintar) ----------
const ISU_NEGERI_T = [
  ["air", "Pertikaian harga air mentah dengan {n}"], ["royalti", "Tuntutan royalti hasil sumber dengan Kerajaan Persekutuan"], ["sempadan", "Pertikaian sempadan daerah dengan {n}"],
  ["sungai", "Pencemaran sungai rentas negeri dari {n}"], ["pelabuhan", "Persaingan projek pelabuhan dengan {n}"], ["jalan", "Kos penyelenggaraan jalan rentas negeri dengan {n}"],
  ["pekerja", "Penghijrahan pekerja mahir ke {n}"], ["banjir", "Pengurusan banjir lembangan sungai dikongsi dengan {n}"], ["pelaburan", "{n} menawarkan insentif lebih tinggi untuk menarik pelabur"],
  ["hutan", "Pembalakan di kawasan tadahan air bersempadan {n}"], ["tanah", "Status tanah rizab di sempadan dengan {n}"], ["pelancongan", "Rebutan festival & acara besar dengan {n}"],
];
function janaIsuNegeri() {
  const M = masy(); if (M.isuNegeri || jenisKerusi() !== "dun" || Math.random() > 0.03) return;
  const lain = MALAYSIA.filter((n) => n.id !== S.kerusi.nid && n.parlimen.some((p) => p.dun?.length));
  const n = pick(lain), T = pick(ISU_NEGERI_T);
  M.isuNegeri = { id: T[0], t: T[1].replace("{n}", n.nama), neg: n.nama, w: S.minggu };
}
function tanganiIsuNegeri(cara) {
  const M = masy(), I = M.isuNegeri; if (!I) return;
  const kuasa = S.mb || S.exco, ok = Math.random() < 0.4 + lvl("rundingan") * 0.05 + (kuasa ? 0.1 : 0);
  if (cara === "runding") { if (ok) { kesanSemua(kuasa ? 0.15 : 0.05); log(`🤝 Isu "${I.t}" diselesaikan melalui rundingan.`, "baik"); } else log(`🤝 Rundingan isu "${I.t}" belum membuahkan hasil.`, "buruk"); }
  else { _vir(1.5); kesanSemua(0.05); if (!ok) { ubahHub?.(-2); log(`✊ Pendirian keras anda dalam isu "${I.t}" dipuji penduduk tetapi menegangkan hubungan.`, "penting"); } else log(`✊ Anda mempertahankan kepentingan negeri dalam isu "${I.t}".`, "baik"); }
  M.isuNegeri = null; simpan(); render();
}
function kadIsuNegeri() {
  const I = masy().isuNegeri; if (!I) return "";
  return `<section class="kad"><h3>🗺️ Isu Antara Negeri</h3><p><b>${esc(I.t)}</b></p><div class="baris"><button class="kecil" onclick="tanganiIsuNegeri('runding')">🤝 Runding</button><button class="kecil kedua" onclick="tanganiIsuNegeri('tegas')">✊ Pertahan hak negeri</button></div></section>`;
}

// ---------- 76: Persempadanan semula ----------
function persempadanan() {
  const M = masy(); if (M.sempadanW && S.minggu - M.sempadanW < 400) return;
  if (S.minggu < 150 || Math.random() > 0.01) return;
  M.sempadanW = S.minggu;
  const ubah = DM.map((d) => { const f = rnd(-0.12, 0.15); d.pemilih = Math.round(d.pemilih * (1 + f)); return f; });
  const kesan = rnd(-1.5, 1.5); DM.forEach((_, i) => (S.bonus[i] += kesan * 0.3));
  modal("🗺️ Persempadanan Semula SPR", `<p>SPR mencadangkan persempadanan semula: bilangan pemilih setiap DM berubah (purata ${(ubah.reduce((a, b) => a + b, 0) / ubah.length * 100).toFixed(1)}%). Komposisi kawasan ${kesan >= 0 ? "sedikit memihak kepada anda" : "menjejaskan kedudukan anda"}.</p>`, [
    ["Kemuka bantahan (RM15,000)", () => { if (bayar(15000, "sendiri")) { const ok = Math.random() < 0.35 + lvl("undang") * 0.05; if (ok && kesan < 0) DM.forEach((_, i) => (S.bonus[i] -= kesan * 0.3)); log(ok ? "⚖️ Bantahan persempadanan anda diterima sebahagiannya." : "⚖️ Bantahan persempadanan ditolak SPR.", ok ? "baik" : "buruk"); } simpan(); render(); }],
    ["Terima", () => { simpan(); render(); }],
  ]);
}

// ---------- 135: Laporan selepas pilihan raya ----------
function laporanPR(hasil, tk, tl) {
  const M = masy(); if (!hasil) return;
  const dm = hasil.map((h) => ({ nama: h.d.nama, menang: h.kita > h.lawan, maj: h.kita - h.lawan, undi: h.kita + h.lawan + h.lain, pemilih: h.d.pemilih }));
  const keluar = dm.reduce((a, x) => a + x.undi, 0) / Math.max(1, dm.reduce((a, x) => a + x.pemilih, 0));
  const lemah = dm.filter((x) => !x.menang).sort((a, b) => a.maj - b.maj).slice(0, 3).map((x) => x.nama);
  M.laporanPR = { w: S.minggu, tk, tl, menang: tk > tl, dm, keluar, cadangan: [lemah.length ? `Tumpukan khidmat di ${lemah.join(", ")}` : "Kekalkan prestasi semua DM", keluar < 0.7 ? "Tingkatkan sukarelawan & pengangkutan pengundi (keluar mengundi rendah)" : "Jentera keluar mengundi berfungsi baik", masy().sukarelawan.n < 50 ? "Rekrut lebih ramai sukarelawan kempen" : "Kekalkan semangat sukarelawan"] };
}
function kadLaporanPR() {
  const R = masy().laporanPR; if (!R) return "";
  return `<section class="kad"><h3>📋 Laporan Selepas Pilihan Raya (${tarikh(R.w).teks})</h3><p>${R.menang ? "Menang" : "Kalah"} · ${R.tk.toLocaleString()} lwn ${R.tl.toLocaleString()} · keluar mengundi ${(R.keluar * 100).toFixed(0)}%</p>
    ${R.dm.map((x) => `<div class="baris-s"><span>${esc(x.nama)}</span><span class="kecil" style="color:${x.menang ? "#1e8449" : "#c0392b"}">${x.menang ? "Menang" : "Kalah"} ${x.maj >= 0 ? "+" : ""}${x.maj.toLocaleString()}</span></div>`).join("")}
    <p class="kecil"><b>Cadangan:</b> ${R.cadangan.map(esc).join(" · ")}</p></section>`;
}

// ---------- 175: Kad laporan wakil rakyat tahunan ----------
function kadLaporanTahunan() {
  const M = masy(), t = tarikh(); if (!S.adun) return;
  const rek = (typeof dewan === "function" ? dewan().rekod || [] : []).filter((r) => r.saya && tarikh(r.m ?? S.minggu).tahun === t.tahun).length;
  const projek = (S.projek || []).filter((p) => p.st === "siap" && tarikh(p.siapW ?? S.minggu).tahun === t.tahun).length;
  const janji = (S.janji || []).filter((j) => j.done).length, jj = (S.janji || []).length;
  const skor = clamp(Math.round(40 + rek * 3 + projek * 5 + (jj ? janji / jj * 20 : 10) + (S.integ - 50) * 0.3), 0, 100);
  const gred = skor >= 80 ? "A" : skor >= 65 ? "B" : skor >= 50 ? "C" : skor >= 35 ? "D" : "E";
  M.kadLaporan = { tahun: t.tahun, skor, gred, rek, projek, janji: `${janji}/${jj}` };
  kesanSemua((skor - 55) / 400);
  beritaBaru?.({ sek: "kawasan", jenis: skor >= 55 ? "baik" : "buruk", pemain: 1, tajuk: `Kad laporan ${wakil()} ${kerusiLabel()} ${t.tahun}: Gred ${gred} (${skor}/100)` });
}
function kadKadLaporan() {
  const K = masy().kadLaporan; if (!K) return "";
  return `<section class="kad"><h3>🧾 Kad Laporan ${K.tahun}: Gred ${K.gred} (${K.skor}/100)</h3><p class="kecil">Penyertaan Dewan: ${K.rek} · projek siap: ${K.projek} · janji ditunaikan: ${K.janji}</p></section>`;
}

// ---------- 129, 130, 181: Ahli parti, aset & perpecahan ----------
// Aset parti di kawasan (maksimum tahap 3 setiap satu). Kesan setiap tahap:
// jen: bonus jentera semasa mengundi · sok/peng/vir/puas/ahli: kesan bulanan · hasil: pendapatan bulanan ke tabung parti
const KAT_ASET = { bangunan: "🏢 Bangunan & premis", jentera: "🚩 Jentera & logistik", media: "📡 Media & teknologi", komuniti: "🤝 Khidmat komuniti", niaga: "💰 Menjana pendapatan" };
const ASET_PARTI = {
  hq: { kat: "bangunan", nama: "🏢 Pejabat perhubungan kawasan", kos: 60000, sel: 1500, jen: 0.3, puas: 0.5, teks: "Pusat operasi parti; ahli lebih berpuas hati" },
  markas: { kat: "bangunan", nama: "🏠 Markas cawangan", kos: 35000, sel: 900, jen: 0.3, puas: 1, teks: "Tempat mesyuarat cawangan; kepuasan ahli naik" },
  bilikGerakan: { kat: "bangunan", nama: "🗳️ Bilik gerakan pilihan raya", kos: 50000, sel: 1200, jen: 0.6, teks: "Pusat kawalan kempen; bonus jentera besar" },
  asrama: { kat: "bangunan", nama: "🛏️ Rumah transit petugas", kos: 80000, sel: 1500, jen: 0.3, puas: 0.5, teks: "Petugas dari luar boleh bermalam semasa kempen" },
  balai: { kat: "bangunan", nama: "🏚️ Balai raya komuniti parti", kos: 60000, sel: 1000, sok: 0.02, puas: 0.5, teks: "Tempat kenduri & aktiviti penduduk" },
  latihan: { kat: "jentera", nama: "🏫 Pusat latihan jentera", kos: 90000, sel: 2000, jen: 0.2, teks: "Jentera +1 setiap tahap (maks 10)" },
  kenderaan: { kat: "jentera", nama: "🚐 Kenderaan kempen", kos: 40000, sel: 800, jen: 0.5, teks: "Bawa pengundi & petugas" },
  bas: { kat: "jentera", nama: "🚌 Bas parti", kos: 200000, sel: 2500, jen: 0.6, puas: 0.3, teks: "Angkut ahli ke himpunan & pengundi luar kawasan pulang mengundi" },
  bot: { kat: "jentera", nama: "🚤 Bot jentera", kos: 60000, sel: 900, jen: 0.4, teks: "Capai kampung pesisir, pulau & pedalaman" },
  motosikal: { kat: "jentera", nama: "🏍️ Skuad motosikal petugas", kos: 25000, sel: 500, jen: 0.3, teks: "Edar risalah & cari pengundi dengan pantas" },
  pentas: { kat: "jentera", nama: "🎤 Pentas & sistem siaraya ceramah", kos: 25000, sel: 400, peng: 0.15, teks: "Ceramah lebih meriah; pengaruh naik" },
  khemah: { kat: "jentera", nama: "⛺ Set khemah, kerusi & PA", kos: 20000, sel: 300, sok: 0.01, hasil: 1500, teks: "Dipinjam untuk kenduri penduduk; disewa kepada umum" },
  studio: { kat: "media", nama: "🎥 Studio media & podcast", kos: 70000, sel: 1500, vir: 0.3, teks: "Kandungan video & podcast mingguan; tular naik" },
  skrin: { kat: "media", nama: "📺 Lori skrin LED bergerak", kos: 120000, sel: 2000, vir: 0.2, jen: 0.3, teks: "Tayang video kempen dari kampung ke kampung" },
  dron: { kat: "media", nama: "🛸 Dron rakaman udara", kos: 15000, sel: 200, vir: 0.1, teks: "Rakaman himpunan & program dari udara" },
  pusatData: { kat: "media", nama: "💻 Pusat data & sistem pengundi", kos: 90000, sel: 1800, jen: 0.4, teks: "Kenal pasti pengundi atas pagar dengan tepat" },
  panggilan: { kat: "media", nama: "☎️ Pusat panggilan pengundi", kos: 40000, sel: 1000, jen: 0.4, teks: "Hubungi pengundi & ingatkan hari mengundi" },
  radio: { kat: "media", nama: "📻 Stesen radio komuniti dalam talian", kos: 55000, sel: 900, vir: 0.15, peng: 0.1, teks: "Siaran berita & ceramah setiap hari" },
  pusatKhidmat: { kat: "komuniti", nama: "🤝 Pusat khidmat & aduan rakyat", kos: 45000, sel: 1200, sok: 0.03, teks: "Rakyat datang terus untuk mengadu & minta bantuan" },
  ambulans: { kat: "komuniti", nama: "🚑 Van jenazah & ambulans komuniti", kos: 110000, sel: 1500, sok: 0.04, teks: "Khidmat percuma; sangat dihargai penduduk" },
  lori: { kat: "komuniti", nama: "🚚 Lori bantuan bencana", kos: 90000, sel: 1200, sok: 0.02, teks: "Hantar bantuan semasa banjir & bencana" },
  gudang: { kat: "komuniti", nama: "📦 Gudang bekalan bantuan", kos: 70000, sel: 1000, sok: 0.02, teks: "Simpan bakul makanan & barang keperluan" },
  klinik: { kat: "komuniti", nama: "🩺 Klinik komuniti parti", kos: 180000, sel: 3000, sok: 0.05, teks: "Rawatan asas percuma atau murah" },
  tuisyen: { kat: "komuniti", nama: "📚 Pusat tuisyen percuma", kos: 50000, sel: 1500, sok: 0.03, ahli: 3, teks: "Disukai keluarga muda; ibu bapa mendaftar ahli" },
  gelanggang: { kat: "komuniti", nama: "⚽ Gelanggang futsal & belia", kos: 85000, sel: 1200, sok: 0.02, ahli: 5, teks: "Tarik belia; ahli baharu setiap bulan" },
  dewan: { kat: "niaga", nama: "🏛️ Dewan serba guna parti", kos: 150000, sel: 2500, sok: 0.01, hasil: 5000, teks: "Disewa untuk majlis perkahwinan & seminar" },
  kafe: { kat: "niaga", nama: "☕ Warung / kafe komuniti", kos: 30000, sel: 700, sok: 0.01, hasil: 2200, teks: "Tempat lepak penyokong; untung kecil" },
  taska: { kat: "niaga", nama: "🧸 Taska & tadika komuniti", kos: 100000, sel: 2500, sok: 0.03, hasil: 3500, teks: "Yuran rendah; ibu bapa bekerja berterima kasih" },
  kedai: { kat: "niaga", nama: "🏪 Kedai cenderamata & barangan parti", kos: 25000, sel: 400, peng: 0.05, hasil: 1500, teks: "Jual baju, bendera & cenderamata parti" },
};
const tahapAset = (id) => masy().aset[id] || 0;
function binaAset(id) {
  const M = masy(), A = ASET_PARTI[id]; if (!A) return; if (tahapAset(id) >= 3) return toast("Sudah maksimum.");
  if (!bayar(A.kos, $("#src-aset")?.value || "sendiri")) return render();
  M.aset[id] = tahapAset(id) + 1; if (id === "latihan" && S.jentera < 10) S.jentera++;
  log(`${A.nama} tahap ${M.aset[id]} siap; kos penyelenggaraan ${RM(A.sel)} sebulan.`, "baik"); simpan(); render();
}
function jualAset(id) {
  const M = masy(), A = ASET_PARTI[id]; if (!A || !tahapAset(id)) return;
  sahkan(`Jual ${A.nama}?`, `Satu tahap dijual pada ${RM(Math.round(A.kos * 0.5))} (50% kos). Hasil masuk ke wang anda.`, () => {
    M.aset[id] = tahapAset(id) - 1; const h = Math.round(A.kos * 0.5); S.wang += h; catatAkaun?.("masuk", h, `Jualan ${A.nama}`, "sendiri");
    log(`${A.nama} dijual (kini tahap ${M.aset[id]}).`); simpan(); render();
  }, "Ya, jual");
}
function bonusJenteraAset() { const M = masy(); return Object.entries(ASET_PARTI).reduce((a, [id, A]) => a + (A.jen || 0) * (M.aset[id] || 0), 0); }
function asetBulanan() {
  const M = masy(); let sel = 0, hasil = 0, sok = 0, peng = 0, vir = 0, puas = 0, ahli = 0;
  Object.entries(ASET_PARTI).forEach(([id, A]) => { const n = M.aset[id] || 0; if (!n) return; sel += n * A.sel; hasil += n * (A.hasil || 0); sok += n * (A.sok || 0); peng += n * (A.peng || 0); vir += n * (A.vir || 0); puas += n * (A.puas || 0); ahli += n * (A.ahli || 0); });
  if (sel) { S.wang -= sel; catatAkaun?.("keluar", sel, "Selenggara aset parti", "sendiri"); }
  if (hasil) { const h = Math.round(hasil * rnd(0.8, 1.2)); if (adaTabungParti()) masukDana(h, "pendapatan aset parti", true); else { S.wang += h; catatAkaun?.("masuk", h, "Pendapatan aset parti", "sendiri"); } }
  if (sok) kesanSemua(sok); if (peng) tambahPengaruh(peng); if (vir) _vir(vir);
  if (puas) M.ahliPuas = clamp(M.ahliPuas + puas, 0, 100);
  if (ahli) ahliBaru(Math.round(ahli * rnd(0.6, 1.4)));
}
function teksKesanAset(A) {
  const L = [];
  if (A.jen) L.push(`jentera +${A.jen}`); if (A.sok) L.push(`sokongan +${A.sok}/bln`); if (A.peng) L.push(`pengaruh +${A.peng}/bln`);
  if (A.vir) L.push(`tular +${A.vir}/bln`); if (A.puas) L.push(`kepuasan ahli +${A.puas}/bln`); if (A.ahli) L.push(`~${A.ahli} ahli baharu/bln`); if (A.hasil) L.push(`pendapatan ~${RM(A.hasil)}/bln`);
  return L.join(" · ");
}
function kadAsetParti() {
  const M = masy(), jum = Object.keys(ASET_PARTI).reduce((a, id) => a + (M.aset[id] || 0), 0);
  const sel = Object.entries(ASET_PARTI).reduce((a, [id, A]) => a + (M.aset[id] || 0) * A.sel, 0), hasil = Object.entries(ASET_PARTI).reduce((a, [id, A]) => a + (M.aset[id] || 0) * (A.hasil || 0), 0);
  return `<section class="kad"><h3>🏗️ Aset Parti di Kawasan</h3>
    <p class="kecil">${jum} tahap aset dimiliki · selenggara ${RM(sel)}/bulan${hasil ? ` · pendapatan ~${RM(hasil)}/bulan` : ""} · bonus jentera semasa mengundi +${Math.min(4, bonusJenteraAset()).toFixed(1)} (maks 4). Setiap aset hingga tahap 3; kesan ditunjukkan bagi setiap tahap.</p>
    <div class="baris">Bayar guna: ${pilihSumber("src-aset")}</div>
    ${Object.entries(KAT_ASET).map(([k, nk]) => { const L = Object.entries(ASET_PARTI).filter(([, A]) => A.kat === k); const ada = L.reduce((a, [id]) => a + (M.aset[id] || 0), 0);
      return `<details class="lipat"${k === "bangunan" ? " open" : ""}><summary>${nk} (${ada}) ▾</summary>${L.map(([id, A]) => { const n = M.aset[id] || 0;
        return `<div class="aset-i"><div><b>${A.nama}</b> <span class="kecil">· tahap ${n}/3</span><p class="kecil">${esc(A.teks)}. ${teksKesanAset(A)} · selenggara ${RM(A.sel)}/bln</p></div><div class="baris">${n ? `<button class="kecil kedua" onclick="jualAset('${id}')">Jual</button>` : ""}<button class="kecil" onclick="binaAset('${id}')" ${n >= 3 ? "disabled" : ""}>${n >= 3 ? "Maks" : `${n ? "Naik taraf" : "Bina"} (${RM(A.kos)})`}</button></div></div>`; }).join("")}</details>`; }).join("")}</section>`;
}
function kajiKepuasanAhli() {
  const M = masy(); if (sejukLagi("kajiAhli", 13)) return render();
  if (!bayar(3000, "sendiri")) return render();
  const isu = pick(["peruntukan cawangan tidak sampai", "pemimpin jarang turun padang", "pemilihan calon tidak telus", "kurang program untuk Pemuda & Wanita", "komunikasi pucuk pimpinan lemah"]);
  M.ahliPuas = clamp(M.ahliPuas + 4, 0, 100); M.isuAhli = isu;
  log(`📋 Kaji selidik ahli: kepuasan ${M.ahliPuas.toFixed(0)}%. Rungutan utama: ${isu}.`); simpan(); render();
}
function tanganiAhli() {
  const M = masy(); if (sejukLagi("tanganiAhli", 8)) return render();
  if (!bayar(8000, "sendiri")) return render();
  M.ahliPuas = clamp(M.ahliPuas + 8, 0, 100); log("🤝 Anda turun ke cawangan dan menangani rungutan ahli.", "baik"); simpan(); render();
}
function perpecahanRawak() {
  const M = masy(); if (M.pecah || gab() === "BEBAS" || M.ahliPuas > 40 || Math.random() > 0.01) return;
  const nama = `${parti().id} Baru`;
  M.pecah = { nama, w: S.minggu };
  modal("💔 Perpecahan Parti", `<p>Sekumpulan pemimpin yang kecewa keluar dan menubuhkan parti serpihan <b>${esc(nama)}</b>. Anda perlu memilih pendirian.</p>`, [
    ["Kekal setia", () => { tambahPengaruh(2); S.ahli = Math.round(S.ahli * 0.9); kesanSemua(-0.1); log(`💔 Anda kekal setia; parti kehilangan 10% ahli kepada ${nama}.`, "penting"); M.pecah.pilih = "kekal"; simpan(); render(); }],
    ["Jadi pendamai", () => { const ok = Math.random() < 0.3 + lvl("rundingan") * 0.06; if (ok) { M.ahliPuas += 20; tambahPengaruh(4); log("🕊️ Usaha damai anda berjaya; sebahagian pemimpin serpihan kembali.", "baik penting"); } else { S.ahli = Math.round(S.ahli * 0.88); log("🕊️ Usaha damai gagal; kedua-dua pihak curiga terhadap anda.", "buruk"); } M.pecah.pilih = "damai"; simpan(); render(); }],
    ["Ikut serpihan (lompat)", () => { _int(-3); kesanSemua(-0.2); tambahPengaruh(-5); log(`🔀 Anda mengisytiharkan sokongan kepada ${nama}; dianggap pengkhianat oleh parti asal.`, "buruk penting"); M.pecah.pilih = "ikut"; simpan(); render(); }],
  ]);
}
function vAhliAset() {
  const M = masy();
  return `<section class="kad"><h3>📋 Kepuasan Ahli Parti</h3><div class="baris-s"><span>Kepuasan ahli</span><b>${M.ahliPuas.toFixed(0)}%</b></div>${bar(M.ahliPuas, M.ahliPuas < 40 ? "#c0392b" : "#1e8449")}
    <p class="kecil">Ahli tidak puas hati → keluar parti atau enggan bekerja semasa kempen; kepuasan sangat rendah boleh mencetus perpecahan parti.${M.isuAhli ? ` Rungutan terkini: <b>${esc(M.isuAhli)}</b>.` : ""}</p>
    <div class="baris"><button class="kecil" onclick="kajiKepuasanAhli()" ${bakiCd("kajiAhli", 13) ? "disabled" : ""}>Kaji selidik (RM3,000)</button><button class="kecil kedua" onclick="tanganiAhli()" ${bakiCd("tanganiAhli", 8) ? "disabled" : ""}>Tangani rungutan (RM8,000)</button></div>
    ${M.pecah ? `<p class="kecil">💔 Parti serpihan ${esc(M.pecah.nama)} ditubuhkan ${tarikh(M.pecah.w).teks}${M.pecah.pilih ? ` · pendirian anda: ${M.pecah.pilih}` : ""}.</p>` : ""}</section>
    ${kadAsetParti()}`;
}

// ---------- Mingguan ----------
function masyMingguan() {
  const M = masy(), P = M.petunjuk, t = tarikh(), bulanBaru = t.bulan !== tarikh(S.minggu - 1).bulan;
  // NGO: hubungan tinggi → undi blok; rendah → bantahan
  KUMPULAN.forEach((k) => { M.kump[k.id] = clamp(M.kump[k.id] + (50 - M.kump[k.id]) * 0.01, 0, 100); if (M.kump[k.id] > 70 && Math.random() < 0.05) kesanSemua(0.03); });
  himpunanRawak();
  // media: liputan
  const avg = Object.values(M.media).reduce((a, m) => a + m.hub, 0) / Object.keys(M.media).length;
  _vir((avg - 50) / 400); Object.values(M.media).forEach((m) => (m.hub = clamp(m.hub - 0.1, 0, 100)));
  // perisik
  if (M.perisik) { const i = rint(0, DM.length - 1); S.bonus[i] += 0.05; if (Math.random() < 0.015) { _int(-4); _vir(-4); log(`🕵️ Skandal: "orang dalam" anda, ${M.perisik.nama}, terbongkar oleh kem lawan!`, "buruk penting"); M.perisik = null; } }
  // sukarelawan
  const V = M.sukarelawan; V.sem = clamp(V.sem - 0.3, 0, 100);
  if (V.n && typeof fasaPRN === "function" && fasaPRN() === "kempen") { const b = Math.min(V.n, 300) / 300 * (V.latih + V.sem) / 200 * 0.15; S.bonus = S.bonus.map((x) => x + b); }
  // aset & kepuasan ahli
  if (bulanBaru) asetBulanan();
  M.ahliPuas = clamp(M.ahliPuas + (55 - M.ahliPuas) * 0.01 - (S.integ < 40 ? 0.1 : 0) + rnd(-0.3, 0.3), 0, 100);
  if (M.ahliPuas < 35 && Math.random() < 0.05) { S.ahli = Math.round(S.ahli * 0.98); log("📉 Beberapa ahli cawangan keluar parti kerana tidak puas hati.", "buruk"); }
  perpecahanRawak();
  // petunjuk pintar
  P.jenayah = clamp(P.jenayah + rnd(-0.5, 0.6) + (P.pengangguran > 7 ? 0.1 : 0), 0, 100);
  P.ekonomiGelap = clamp(P.ekonomiGelap + rnd(-0.3, 0.4) + (P.pengangguran > 7 ? 0.1 : 0), 0, 100);
  P.internet = clamp(P.internet + 0.02, 0, 100);
  const K = P.komoditi; K.sawit = clamp(K.sawit * (1 + rnd(-0.03, 0.03)), 2000, 7000); K.getah = clamp(K.getah * (1 + rnd(-0.03, 0.03)), 3, 12); K.minyak = clamp(K.minyak * (1 + rnd(-0.04, 0.04)), 40, 150); K.koko = clamp(K.koko * (1 + rnd(-0.03, 0.03)), 5, 20);
  if (bulanBaru) {
    if (K.sawit < 3000 || K.getah < 4.5) { kesanSemua(-0.05); log("📉 Harga komoditi jatuh; pekebun kecil di kawasan anda tertekan.", "buruk"); }
    if (typeof negeriB === "function" && jenisKerusi() === "dun") negeriB().sumber = clamp((negeriB().sumber ?? 100) + (K.sawit - 4000) / 2000, 50, 150);
    P.pengangguran = clamp(P.pengangguran + rnd(-0.2, 0.25), 1, 20);
    if (P.jenayah > 65 && Math.random() < 0.4) { kesanSemua(-0.05); log("🚨 Kes kecurian & lumba haram meningkat; penduduk mendesak tindakan.", "buruk"); }
  }
  // tahunan: demografi (116), kad laporan (175)
  if (t.bulan === 1 && bulanBaru) { P.urban = clamp(P.urban + rnd(0.3, 1.2), 0, 100); const naik = rint(1, 3); DM.forEach((d) => (d.pemilih = Math.round(d.pemilih * (1 + naik / 100)))); if (typeof lapis === "function") lapis().belia.sok += rnd(-1, 1); log(`👥 Data pemilih tahunan: bilangan pemilih naik ${naik}%; lebih ramai pengundi muda & penghijrahan ke bandar.`); }
  if (t.bulan === 12 && bulanBaru && M.kadLaporan?.tahun !== t.tahun) kadLaporanTahunan();
  tawaranPenderma(); janaIsuNegeri(); persempadanan();
}
function vMasyarakat() {
  return kadIsuNegeri() + kadLaporanPR() + kadKadLaporan() + kadKumpulan() + `<section class="kad"><h3>📢 Himpunan</h3><p class="kecil">Anjurkan himpunan aman untuk menunjukkan kekuatan sokongan (risiko ricuh).</p><button class="kecil" onclick="anjurHimpunan()" ${bakiCd("anjurHimpunan", 26) ? "disabled" : ""}>Anjur himpunan (RM20,000) ${labelCd("anjurHimpunan", 26)}</button></section>`
    + kadKomuniti() + kadPetunjuk() + kadLawanDM() + kadMedia() + kadImej() + kadPenderma();
}
// ---------- Cangkuk ----------
{
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function (...a) {
    if (!S || S.tamat || _kiraJalan) return _ms.apply(this, a);
    const w = S.minggu; const r = _ms.apply(this, a);
    if (S && S.minggu !== w && !S.tamat) masyMingguan();
    return r;
  };
  const _sp = selesaiPRN;
  selesaiPRN = function (hasil, tk, tl) { try { laporanPR(hasil, tk, tl); } catch (e) { /* laporan tidak kritikal */ } return _sp.apply(this, arguments); };
  // bonus jentera aset parti semasa mengundi
  const _hm = hariMengundi;
  hariMengundi = function () {
    const M = S && masy(), tambah = M ? Math.min(4, bonusJenteraAset()) - (M.ahliPuas < 35 ? 1 : 0) : 0;
    if (!tambah) return _hm.apply(this, arguments);
    const asal = S.jentera; S.jentera = asal + tambah;
    try { return _hm.apply(this, arguments); } finally { S.jentera = asal; }
  };
  const tambahSub = (key, entry, selepas) => {
    const _v = { kawasan: vKawasan, parti: vParti }[key];
    const f = function () {
      const _st = subTab;
      subTab = function (k, L) { if (k !== key) return _st.call(this, k, L); const i = L.findIndex((x) => x[0] === selepas); const pos = i >= 0 ? i + 1 : L.length; return _st.call(this, k, [...L.slice(0, pos), entry(), ...L.slice(pos)]); };
      try { return _v.apply(this, arguments); } finally { subTab = _st; }
    };
    if (key === "kawasan") vKawasan = f; else vParti = f;
  };
  tambahSub("kawasan", () => ["masyarakat", `🏘️ Masyarakat${masy().isuNegeri || masy().penderma ? " •" : ""}`, vMasyarakat], "projek");
  tambahSub("parti", () => ["ahliAset", "🏢 Ahli & Aset", vAhliAset], "dana");
}
