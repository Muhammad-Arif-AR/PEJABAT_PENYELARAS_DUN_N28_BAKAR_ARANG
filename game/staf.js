// ============================================================
// FASA 14 (perkara 67, 67+, 97, 98)
// - Staf ikut jawatan (tambahan kepada pegawai.js): ADUN/MP, Exco/Menteri/TM, MB, PM/TPM.
// - Kesetiaan staf: merosot setiap minggu (lebih cepat jika gaji rendah berbanding kecekapan); naik gaji / kursus.
//   Kesetiaan rendah → bocor rahsia, letak jawatan, atau lompat ke kem seteru.
// - Penjawat awam (97): kerjasama birokrasi; kerajaan baharu → lambat, pulih perlahan. Mempengaruhi kos aduan.
// - JKKK / ketua kampung (98): lantikan kerajaan negeri; dikawal pihak kerajaan → bonus jentera akar umbi.
// ============================================================
const SYARAT_STAF = {
  wakil: () => !!S.adun,
  eksekutif: () => !!(S.exco?.length || S.mb || (typeof kabinet === "function" && kabinet())),
  mb: () => !!S.mb,
  pm: () => ["pm", "tpm"].includes(typeof kabinet === "function" ? kabinet() : null),
};
PEGAWAI.push(
  { id: "penyelarasPKM", nama: "Penyelaras Pusat Khidmat", gaji: 3000, sy: "wakil", kesan: "Kapasiti aduan: kos aduan −5%, sokongan DM rawak naik" },
  { id: "kebajikanPeg", nama: "Pegawai Kebajikan", gaji: 2800, sy: "wakil", kesan: "DM paling lemah naik setiap minggu" },
  { id: "penerangan", nama: "Ketua Penerangan Kawasan", gaji: 3000, sy: "wakil", kesan: "Media setempat: tular naik & kesan berita negatif berkurang" },
  { id: "penyelarasDM", nama: "Penyelaras DM (pasukan)", gaji: 3500, sy: "wakil", kesan: "Sokongan DM lebih stabil (tidak merosot)" },
  { id: "tugasKhas", nama: "Pegawai Tugas-Tugas Khas", gaji: 4500, rasmi: true, sy: "eksekutif", kesan: "Projek pembangunan lebih cepat siap" },
  { id: "dasarPeg", nama: "Penasihat Dasar", gaji: 5000, rasmi: true, sy: "eksekutif", kesan: "XP Analisis Dasar & Ekonomi; pengaruh" },
  { id: "perhubungan", nama: "Pegawai Perhubungan Agensi & GLC", gaji: 4000, rasmi: true, sy: "eksekutif", kesan: "Kerjasama penjawat awam pulih lebih cepat" },
  { id: "ketuaStaf", nama: "Ketua Staf", gaji: 6000, rasmi: true, sy: "mb", kesan: "Kesetiaan semua staf lebih stabil" },
  { id: "ekonomiNeg", nama: "Penasihat Ekonomi Negeri", gaji: 5500, rasmi: true, sy: "mb", kesan: "Indeks ekonomi naik perlahan" },
  { id: "agamaNeg", nama: "Penasihat Agama", gaji: 4500, rasmi: true, sy: "mb", kesan: "Hubungan istana naik perlahan" },
  { id: "komStrategik", nama: "Ketua Komunikasi Strategik", gaji: 5500, rasmi: true, sy: "mb", kesan: "Sokongan seluruh negeri naik sedikit" },
  { id: "ksuPolitik", nama: "Ketua Setiausaha Politik", gaji: 6000, rasmi: true, sy: "pm", kesan: "Hubungan gabungan lebih stabil" },
  { id: "kewanganPM", nama: "Penasihat Kewangan", gaji: 6000, rasmi: true, sy: "pm", kesan: "Indeks ekonomi naik" },
  { id: "keselamatanPM", nama: "Penasihat Keselamatan", gaji: 5500, rasmi: true, sy: "pm", kesan: "Kesan bencana & krisis dikurangkan" },
  { id: "jurucakap", nama: "Jurucakap Rasmi", gaji: 5000, rasmi: true, sy: "pm", kesan: "Tular naik; kawal naratif" },
  { id: "penulisUcapan", nama: "Penulis Ucapan", gaji: 4500, rasmi: true, sy: "pm", kesan: "XP Pidato & Debat setiap minggu" },
);
const stafLayak = (P) => !P.sy || SYARAT_STAF[P.sy]?.();
function setiaStaf(p) { if (p.setia == null) p.setia = 70; return p.setia; }
function naikGajiStaf(id) {
  const p = S.pegawai?.[id]; if (!p) return;
  if (bakiCd("naikGaji_" + id, 12)) return toast("Gaji baru dinaikkan; tunggu dahulu.");
  if (p.gaji >= GAJI_PEG_MAX) return toast(`Gaji ${p.nama} sudah di tahap maksimum ${RM(GAJI_PEG_MAX)} sebulan.`);
  S.cd["naikGaji_" + id] = S.minggu; p.gaji = Math.min(GAJI_PEG_MAX, Math.round(p.gaji * 1.1 / 50) * 50); p.setia = clamp(setiaStaf(p) + 15, 0, 100);
  log(`💵 Gaji ${p.nama} (${infoPeg(id).nama}) dinaikkan kepada ${RM(p.gaji)} sebulan.`, "baik"); simpan(); render();
}
function kursusStaf(id) {
  const p = S.pegawai?.[id]; if (!p) return;
  if (p.kec >= 5) return toast("Kecekapan sudah maksimum.");
  if (bakiCd("kursusStaf_" + id, 13)) return toast("Belum boleh lagi.");
  if (!bayar(3000, "sendiri")) return render();
  S.cd["kursusStaf_" + id] = S.minggu; p.kec++; p.setia = clamp(setiaStaf(p) + 5, 0, 100);
  log(`🎓 ${p.nama} menamatkan kursus; kecekapan kini ${p.kec}/5.`, "baik"); simpan(); render();
}
function stafMingguan() {
  const P = S.pegawai || {}, g = typeof ganda === "function" ? ganda : () => 0;
  Object.entries(P).forEach(([id, p]) => {
    if (!infoPeg(id)) return;
    const harap = gajiPeg(id, p.kec), kurang = Math.max(0, (harap - p.gaji) / harap);
    p.setia = clamp(setiaStaf(p) - 0.15 - kurang * 2 + (P.ketuaStaf ? 0.1 * g("ketuaStaf") : 0) + (S.pengaruh > 50 ? 0.05 : 0), 0, 100);
    if (p.setia < 30 && Math.random() < 0.03) {
      const r = Math.random();
      if (r < 0.4) { _vir(-2); log(`📄 ${p.nama} (${infoPeg(id).nama}) membocorkan maklumat dalaman kepada media.`, "buruk penting"); }
      else if (r < 0.75) { delete P[id]; log(`🚪 ${p.nama} meletak jawatan sebagai ${infoPeg(id).nama} kerana tidak puas hati.`, "buruk"); }
      else { delete P[id]; const s = (S.seteru || [])[0]; if (s) s.kuat = clamp(s.kuat + 4, 0, 100); log(`🔀 ${p.nama} meninggalkan anda dan menyertai kem ${s ? s.nama : "lawan"}!`, "buruk penting"); }
    }
  });
  // Kesan staf baharu (hanya jika jawatan masih layak)
  const ada = (id) => P[id] && stafLayak(infoPeg(id));
  if (ada("penyelarasPKM")) { const i = rint(0, DM.length - 1); S.bonus[i] += 0.12 * g("penyelarasPKM"); }
  if (ada("kebajikanPeg")) { const i = DM.map((_, i) => i).sort((a, b) => sok(a) - sok(b))[0]; S.bonus[i] += 0.15 * g("kebajikanPeg"); }
  if (ada("penerangan")) _vir(0.3 * g("penerangan"));
  if (ada("penyelarasDM")) S.bonus = S.bonus.map((b) => b + 0.03 * g("penyelarasDM"));
  if (ada("tugasKhas")) (S.projek || []).filter((x) => x.st === "jalan" && x.peringkat >= 4).forEach((x) => (x.kemajuan = Math.min(99.9, x.kemajuan + 0.3 * g("tugasKhas"))));
  if (ada("dasarPeg")) { xp("analisisDasar", Math.round(2 * g("dasarPeg"))); xp("ekonomi", Math.round(g("dasarPeg"))); tambahPengaruh(0.05 * g("dasarPeg")); }
  if (ada("ekonomiNeg") && S.ekonomi) S.ekonomi.indeks = clamp(S.ekonomi.indeks + 0.05 * g("ekonomiNeg"), 0, 100);
  if (ada("agamaNeg") && S.istana) S.istana.hub = clamp(S.istana.hub + 0.1 * g("agamaNeg"), 0, 100);
  if (ada("komStrategik")) kesanSemua(0.02 * g("komStrategik"));
  if (ada("ksuPolitik") && typeof ubahHub === "function") ubahHub(0.1 * g("ksuPolitik"));
  if (ada("kewanganPM") && S.ekonomi) S.ekonomi.indeks = clamp(S.ekonomi.indeks + 0.08 * g("kewanganPM"), 0, 100);
  if (ada("jurucakap")) _vir(0.4 * g("jurucakap"));
  if (ada("penulisUcapan")) { xp("pidato", Math.round(2 * g("penulisUcapan"))); xp("debat", Math.round(g("penulisUcapan"))); }
  // Penjawat awam & JKKK
  const B = birokrasi(), ker = (S.kerajaan || []).join();
  if (B.ker !== ker) { if (B.ker) { B.kerjasama = 30; log("🏢 Kerajaan bertukar: penjawat awam berhati-hati; urusan birokrasi menjadi lambat.", "buruk"); } B.ker = ker; B.jkkkKita = typeof kerajaanNegeri === "function" && kerajaanNegeri(); if (B.jkkkKita) log("🏘️ JKKK & ketua kampung baharu dilantik daripada kalangan penyokong kerajaan negeri.", "baik"); }
  B.kerjasama = clamp(B.kerjasama + 0.4 + (ada("perhubungan") ? 0.4 * g("perhubungan") : 0), 0, 100);
  if (B.jkkkKita && Math.random() < 0.04) { S.jentera = clamp((S.jentera || 0) + 0.2, 0, 10); }
  if (!B.jkkkKita && Math.random() < 0.03) kesanSemua(-0.03);
}
function birokrasi() { return (S.birokrasi ??= { kerjasama: 70, ker: (S.kerajaan || []).join(), jkkkKita: typeof kerajaanNegeri === "function" && kerajaanNegeri() }); }
function kadBirokrasi() {
  const B = birokrasi();
  return `<section class="kad"><h3>🏢 Penjawat Awam & JKKK</h3><div class="baris-s"><span>Kerjasama penjawat awam</span><b>${B.kerjasama.toFixed(0)}</b></div>${bar(B.kerjasama, B.kerjasama < 45 ? "#c0392b" : "#1e8449")}
    <p class="kecil">${B.kerjasama < 45 ? "Birokrasi lambat (kerajaan baru bertukar): kos aduan lebih tinggi." : "Urusan dengan jabatan berjalan lancar."} Pegawai Perhubungan Agensi mempercepat pemulihan.</p>
    <div class="baris-s"><span>JKKK & ketua kampung</span><b>${B.jkkkKita ? "Penyokong kita" : "Dilantik pihak lawan"}</b></div>
    <p class="kecil">${B.jkkkKita ? "Jentera akar umbi diperkukuh secara berkala." : "Jentera lawan menguasai peringkat kampung; sokongan anda terhakis perlahan."}</p></section>`;
}
function kadKesetiaanStaf() {
  const L = Object.entries(S.pegawai || {}).filter(([id]) => infoPeg(id));
  if (!L.length) return "";
  return `<section class="kad"><h3>🤝 Kesetiaan Staf</h3><p class="kecil">Kesetiaan merosot jika gaji di bawah nilai kecekapan. Staf tidak setia boleh membocorkan rahsia, meletak jawatan, atau menyertai kem seteru.</p>
    ${L.map(([id, p]) => `<div class="baris-s"><span>${esc(p.nama)} <span class="kecil">· ${esc(infoPeg(id).nama)} · kecekapan ${p.kec}/5${stafLayak(infoPeg(id)) ? "" : " · ⚠️ tidak berfungsi (jawatan anda tidak layak)"}</span></span><span class="kecil">setia ${setiaStaf(p).toFixed(0)}</span></div>${bar(setiaStaf(p), p.setia < 30 ? "#c0392b" : p.setia < 55 ? "#b8860b" : "#1e8449")}
      <div class="baris"><button class="kecil kedua" onclick="naikGajiStaf('${id}')" ${bakiCd("naikGaji_" + id, 12) ? "disabled" : ""}>💵 Naik gaji 10%</button><button class="kecil kedua" onclick="kursusStaf('${id}')" ${p.kec >= 5 || bakiCd("kursusStaf_" + id, 13) ? "disabled" : ""}>🎓 Kursus (RM3,000)</button></div>`).join("")}</section>`;
}
// ---------- Cangkuk ----------
{
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__staf(...a) {
    if (!S || S.tamat || _kiraJalan) return _ms.apply(this, a);
    const w = S.minggu; const r = _ms.apply(this, a);
    if (S && S.minggu !== w) stafMingguan();
    return r;
  };
  // Senarai pegawai hanya memaparkan jawatan yang layak bagi jawatan semasa pemain
  const _kpg = kadPegawai;
  kadPegawai = function kadPegawai__staf() {
    const asal = PEGAWAI.slice(), ada = S.pegawai || {};
    PEGAWAI.length = 0; asal.filter((P) => stafLayak(P) || ada[P.id]).forEach((P) => PEGAWAI.push(P));
    try { return _kpg.apply(this, arguments) + kadKesetiaanStaf(); } finally { PEGAWAI.length = 0; asal.forEach((P) => PEGAWAI.push(P)); }
  };
  const _ka = kosAduan;
  kosAduan = function kosAduan__staf() { const k = _ka.apply(this, arguments), B = birokrasi(); return Math.round(k * (B.kerjasama < 45 ? 1 + (45 - B.kerjasama) / 150 : 1) * (S.pegawai?.penyelarasPKM ? 0.95 : 1)); };
  const _kp2 = kadPembubaran;
  kadPembubaran = function kadPembubaran__staf() { return _kp2.apply(this, arguments) + (TAB === "kerajaan" ? kadBirokrasi() : ""); };
}
