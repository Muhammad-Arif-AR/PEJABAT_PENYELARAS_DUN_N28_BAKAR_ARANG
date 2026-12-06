// ============================================================
// FASA 15 — Tadbir urus kerajaan (perkara 59, 60, 87, 93, 95, 96, 101, 112, 115, 169, 173, 174)
// Subtab baharu Kerajaan → "⚖️ Tadbir". Semua nama menteri/exco/pegawai rekaan; dasar & laporan generik.
// - 59  Kestabilan kerajaan, akuan berkanun (SD), usul undi tidak percaya, akta anti lompat parti.
// - 60/87 Barisan exco/kabinet NPC (PM/MB pemain): KPI suku tahunan, rombakan; KPI pemain sendiri (exco/menteri).
// - 93  Speaker / Timbalan Speaker (tawaran tahunan kepada wakil penyokong kerajaan).
// - 95  Ketua Pembangkang & kabinet bayangan.
// - 96  Laporan Ketua Audit Negara tahunan (sistem pintar: dapatan ikut kementerian sebenar permainan).
// - 101 MoU kestabilan kerajaan–pembangkang.
// - 112 Dasar negeri MB/Exco; 115 subsidi & kos sara hidup; 169 pindaan perlembagaan; 173 dasar kementerian; 174 hal ehwal agama negeri.
// ============================================================
function tadbir() {
  const T = (S.tadbir ??= { kestabilan: 65, sd: 0, kpiSaya: 60, kpiLemah: 0, barisan: null, speaker: null, ketuaPemb: false, bayangan: [], audit: null, mou: null, dasarN: {}, subsidi: { minyak: 2, elektrik: 2, barang: 2 }, kosHidup: 50, pindaan: null, dasarK: [], agama: { zakat: 0, masjid: 0, sekolah: 0, wakaf: 0 } });
  T.dasarN ??= {}; T.dasarK ??= []; T.bayangan ??= [];
  return T;
}
const _jurisKu = () => (jenisKerusi() === "dun" ? S.kerusi.nid : "pusat");
function ketuaKerajaanSaya() { return !!S.mb || (typeof kabinet === "function" && kabinet() === "pm"); }
function peratusKerajaan(id = _jurisKu()) {
  try {
    const D = id === "pusat" ? dewanRakyat() : dewanNegeri(), ker = id === "pusat" ? kerajaanPusat() : (juris(id)?.kerajaan || S.kerajaan);
    const tot = D.reduce((a, b) => a + b.kerusi, 0) || 1;
    return D.filter((b) => ker.includes(b.gab) || ker.includes(b.id)).reduce((a, b) => a + b.kerusi, 0) / tot;
  } catch (e) { return 0.55; }
}
const _namaDewan = (id = _jurisKu()) => (id === "pusat" ? "Dewan Rakyat" : `DUN ${S.kerusi.nnama}`);

// ---------- 59: Kestabilan, SD & undi tidak percaya ----------
function sdPerlu() { return clamp(Math.round((peratusKerajaan() - 0.5) * 100) + 3, 3, 30); }
function kumpulSD() {
  const T = tadbir();
  if (sejukLagi("kumpulSD", 3)) return render();
  if (!bayar(15000, "sendiri")) return render();
  const ok = Math.random() < clamp(0.35 + lvl("rundingan") * 0.05 + (60 - T.kestabilan) / 150, 0.15, 0.85);
  if (ok) { T.sd++; T.kestabilan = clamp(T.kestabilan - 3, 0, 100); log(`✍️ Seorang wakil penyokong kerajaan menandatangani akuan berkanun (SD) menyokong usul anda (${T.sd}/${sdPerlu()}).`, "baik"); }
  else { _vir(-0.5); log("✍️ Rundingan SD gagal; wakil itu bimbang dengan akta anti lompat parti.", "buruk"); }
  xp("rundingan", 4); simpan(); render();
}
function usulTidakPercaya() {
  const T = tadbir(), id = _jurisKu(), J = juris(id);
  if (T.sd < sdPerlu()) return toast("SD belum mencukupi.");
  if (sejukLagi("usulTP", 26)) return render();
  const lulus = Math.random() < clamp(0.3 + (T.sd - sdPerlu()) * 0.08 + (50 - T.kestabilan) / 100, 0.15, 0.85);
  rekodDewan?.({ lv: id === "pusat" ? "pusat" : id, b: id === "pusat" ? "dr" : "dun", t: "Usul undi tidak percaya terhadap kerajaan", h: lulus ? "Diluluskan" : "Ditolak", k: "", p: 0, saya: 1 });
  if (lulus) {
    T.sd = 0; T.kestabilan = 20;
    if (J && J.tarikh == null) { J.tarikh = S.minggu + TEMPOH_KEMPEN + 1; segerakPRN?.(); }
    kesanSemua(0.4); tambahPengaruh(3); _vir(3);
    beritaBaru?.({ sek: "politik", jenis: "baik", pemain: 1, tajuk: `Usul undi tidak percaya lulus di ${_namaDewan(id)}; Dewan dibubarkan` });
    modal("🗳️ Usul Undi Tidak Percaya Lulus!", `<p>Kerajaan tumbang di ${esc(_namaDewan(id))}. ${J?.tarikh ? `Pilihan raya mengejut pada <b>${tarikh(J.tarikh).teks}</b>.` : ""}</p>`);
  } else {
    T.sd = Math.floor(T.sd / 2); T.kestabilan = clamp(T.kestabilan + 8, 0, 100); _vir(-1);
    log(`🗳️ Usul undi tidak percaya anda ditolak di ${_namaDewan(id)}. Beberapa penandatangan SD menarik diri.`, "buruk penting");
  }
  simpan(); render();
}
function kukuhkanSokongan() {
  const T = tadbir();
  if (sejukLagi("kukuhSokong", 4)) return render();
  if (!bayar(40000, "sendiri")) return render();
  T.kestabilan = clamp(T.kestabilan + 6 + lvl("rundingan"), 0, 100); xp("rundingan", 5);
  log("🤝 Anda bertemu wakil penyokong kerajaan dan menyelaraskan peruntukan kawasan; kerajaan lebih stabil.", "baik"); simpan(); render();
}
function kadKestabilan() {
  const T = tadbir(), pct = Math.round(peratusKerajaan() * 100), pemb = pembangkang();
  let h = `<section class="kad"><h3>🏛️ Kestabilan Kerajaan · ${esc(_namaDewan())}</h3>
    <div class="baris-s"><span>Kerusi pihak kerajaan</span><b>${pct}%</b></div>
    <div class="baris-s"><span>Indeks kestabilan</span><b>${T.kestabilan.toFixed(0)}</b></div>${bar(T.kestabilan, T.kestabilan < 35 ? "#c0392b" : "#1e8449")}
    <p class="kecil">Akta anti lompat parti: wakil yang keluar parti hilang kerusi, jadi pembelotan berlaku melalui akuan berkanun (SD) sokongan. Kestabilan rendah → pembangkang boleh membawa usul undi tidak percaya.</p>`;
  if (pemb && S.adun) h += `<div class="baris-s"><span>SD dikumpul</span><b>${T.sd}/${sdPerlu()}</b></div>
    <div class="baris"><button class="kecil" onclick="kumpulSD()" ${bakiCd("kumpulSD", 3) ? "disabled" : ""}>✍️ Kumpul SD (RM15,000) ${labelCd("kumpulSD", 3)}</button>
    <button class="kecil" onclick="usulTidakPercaya()" ${T.sd < sdPerlu() || bakiCd("usulTP", 26) ? "disabled" : ""}>🗳️ Bawa usul undi tidak percaya</button></div>`;
  else if (ketuaKerajaanSaya() || S.exco || kabinet?.()) h += `<button class="kecil" onclick="kukuhkanSokongan()" ${bakiCd("kukuhSokong", 4) ? "disabled" : ""}>🤝 Kukuhkan sokongan wakil (RM40,000) ${labelCd("kukuhSokong", 4)}</button>`;
  return h + `</section>`;
}

// ---------- 60 & 87: Barisan exco/kabinet, KPI & rombakan ----------
const PORT_NEGERI = ["Kewangan & Pelaburan", "Kerajaan Tempatan & Perumahan", "Pertanian & Industri Asas Tani", "Pendidikan & Pembangunan Insan", "Kesihatan & Alam Sekitar", "Belia & Sukan", "Pelancongan & Kebudayaan", "Kebajikan & Wanita", "Infrastruktur & Kemudahan Awam", "Hal Ehwal Agama Islam"];
const PORT_PUSAT = ["Kewangan", "Dalam Negeri", "Pendidikan", "Kesihatan", "Pengangkutan", "Pertanian", "Luar Negeri", "Ekonomi", "Kerja Raya", "Perumahan & Kerajaan Tempatan", "Belia & Sukan", "Digital"];
function ahliBarisanBaru(port) { return { nama: namaRawak(), port, kpi: rint(45, 80), setia: rint(50, 85) }; }
function barisan() {
  const T = tadbir(); if (!ketuaKerajaanSaya()) return null;
  const jenis = S.mb ? "negeri" : "pusat";
  if (!T.barisan || T.barisan.jenis !== jenis) T.barisan = { jenis, ahli: (jenis === "negeri" ? PORT_NEGERI : PORT_PUSAT).map(ahliBarisanBaru) };
  return T.barisan;
}
function gugurAhli(i) {
  const B = barisan(); if (!B) return;
  if (sejukLagi("gugur_" + i, 13)) return render();
  const lama = B.ahli[i]; B.ahli[i] = ahliBarisanBaru(lama.port);
  const T = tadbir(); T.kestabilan = clamp(T.kestabilan - (lama.setia > 60 ? 4 : 1), 0, 100);
  log(`🔄 ${lama.nama} digugurkan daripada portfolio ${lama.port}; ${B.ahli[i].nama} dilantik menggantikannya.`, "penting"); simpan(); render();
}
function rombakSemua() {
  const B = barisan(); if (!B) return;
  if (sejukLagi("rombakSemua", 26)) return render();
  const lemah = B.ahli.filter((a) => a.kpi < 50).length;
  B.ahli = B.ahli.map((a) => (a.kpi < 55 ? ahliBarisanBaru(a.port) : { ...a, setia: clamp(a.setia + 5, 0, 100) }));
  const T = tadbir(); T.kestabilan = clamp(T.kestabilan + (lemah ? 3 : -3), 0, 100); kesanSemua(lemah ? 0.15 : -0.05);
  log(`🔄 Rombakan ${B.jenis === "negeri" ? "Exco" : "Kabinet"}: ${lemah} ahli berprestasi rendah diganti.`, "penting");
  beritaBaru?.({ sek: "politik", jenis: lemah ? "baik" : "neutral", pemain: 1, tajuk: `Rombakan ${B.jenis === "negeri" ? "Exco Kerajaan Negeri" : "Kabinet"}: ${lemah} muka baharu` });
  simpan(); render();
}
function kpiSukuTahun() {
  const T = tadbir(), B = barisan();
  if (B) B.ahli.forEach((a) => { a.kpi = clamp(a.kpi + rint(-12, 12) + (T.dasarK.length ? 1 : 0), 10, 100); a.setia = clamp(a.setia + (a.kpi > 70 ? 2 : -2), 0, 100); });
  if (B) { const purata = B.ahli.reduce((s, a) => s + a.kpi, 0) / B.ahli.length; kesanSemua((purata - 60) / 300); }
  if (S.exco || (kabinet?.() && kabinet() !== "pm")) {
    T.kpiSaya = clamp(Math.round(40 + lvl("pentadbiran") * 4 + T.dasarK.filter((d) => d.w > S.minggu - 13).length * 8 + rint(-10, 10)), 0, 100);
    if (T.kpiSaya < 45) { T.kpiLemah++; kesanSemua(-0.05); log(`📉 KPI suku tahunan anda hanya ${T.kpiSaya}%. ${S.exco ? gelaranKetua() : "Perdana Menteri"} tidak berpuas hati${T.kpiLemah >= 2 ? "; jawatan anda dalam bahaya pada rombakan akan datang" : ""}.`, "buruk penting"); }
    else { T.kpiLemah = 0; tambahPengaruh(T.kpiSaya > 75 ? 1 : 0.3); log(`📈 KPI suku tahunan anda: ${T.kpiSaya}%.`, "baik"); }
  }
}
function kadBarisan() {
  const T = tadbir(), B = barisan();
  let h = "";
  if (B) h += `<section class="kad"><h3>👥 Barisan ${B.jenis === "negeri" ? "Exco Kerajaan Negeri" : "Kabinet"} Anda</h3><p class="kecil">KPI dinilai setiap suku tahun. Portfolio berprestasi rendah menjejaskan sokongan; menggugurkan ahli yang setia menjejaskan kestabilan.</p>
    ${B.ahli.map((a, i) => `<div class="baris-s"><span>${esc(a.nama)} <span class="kecil">· ${esc(a.port)} · setia ${a.setia}</span></span><span class="kecil">KPI <b style="color:${a.kpi < 50 ? "#c0392b" : a.kpi > 70 ? "#1e8449" : "inherit"}">${a.kpi}%</b> <button class="kecil kedua" onclick="gugurAhli(${i})" ${bakiCd("gugur_" + i, 13) ? "disabled" : ""}>Ganti</button></span></div>`).join("")}
    <button class="kecil" onclick="rombakSemua()" ${bakiCd("rombakSemua", 26) ? "disabled" : ""}>🔄 Rombakan besar (ganti semua KPI &lt;55) ${labelCd("rombakSemua", 26)}</button></section>`;
  if (S.exco || (kabinet?.() && kabinet() !== "pm")) h += `<section class="kad"><h3>📊 KPI Anda</h3><div class="baris-s"><span>KPI suku tahun lepas</span><b>${T.kpiSaya}%</b></div>${bar(T.kpiSaya, T.kpiSaya < 45 ? "#c0392b" : "#1e8449")}<p class="kecil">Naikkan KPI dengan melaksanakan dasar kementerian/portfolio dan kemahiran Pentadbiran.</p></section>`;
  return h;
}

// ---------- 93: Speaker ----------
function tawaranSpeaker() {
  const T = tadbir();
  if (T.speaker || !S.adun || pembangkang() || S.exco || S.mb || kabinet?.() || Math.random() > 0.12) return;
  const jaw = Math.random() < 0.4 ? "Speaker" : "Timbalan Speaker", dw = _namaDewan();
  modal(`🔔 Tawaran ${jaw}`, `<p>Pihak kerajaan mencadangkan anda sebagai <b>${jaw} ${esc(dw)}</b>. Anda perlu berkecuali semasa mempengerusikan persidangan, tetapi mendapat elaun & prestij.</p>`, [["Terima", () => { T.speaker = { jaw, dw, w: S.minggu }; tambahPengaruh(2); log(`🔔 Anda dilantik sebagai ${jaw} ${dw}.`, "baik penting"); simpan(); render(); }], ["Tolak", null]]);
}
function keputusanSpeaker(jenis) {
  const T = tadbir(); if (!T.speaker) return;
  if (sejukLagi("speaker_" + jenis, 4)) return render();
  if (jenis === "terima") { _int(1); ubahHub?.(-2); _vir(1); log("🔔 Anda menerima usul tergempar pembangkang untuk dibahaskan; dipuji kerana berkecuali.", "baik"); }
  if (jenis === "tolak") { ubahHub?.(2); _int(-0.5); log("🔔 Anda menolak usul pembangkang; pihak kerajaan berpuas hati.", ""); }
  if (jenis === "halau") { _vir(-0.5); tadbir().kestabilan = clamp(T.kestabilan + 1, 0, 100); log("🔔 Anda mengarahkan seorang ahli yang ingkar keluar dewan selama 2 hari.", ""); }
  if (jenis === "reformasi") { _int(1.5); tambahPengaruh(0.5); log("🔔 Anda memperkenalkan reformasi jawatankuasa pilihan khas dewan.", "baik"); }
  xp("undang", 3); simpan(); render();
}
function letakSpeaker() { const T = tadbir(); if (!T.speaker) return; log(`🔔 Anda meletak jawatan sebagai ${T.speaker.jaw}.`); T.speaker = null; simpan(); render(); }
function kadSpeaker() {
  const T = tadbir(); if (!T.speaker) return "";
  const b = (j, t) => `<button class="kecil kedua" onclick="keputusanSpeaker('${j}')" ${bakiCd("speaker_" + j, 4) ? "disabled" : ""}>${t}</button>`;
  return `<section class="kad"><h3>🔔 ${esc(T.speaker.jaw)} ${esc(T.speaker.dw)}</h3><p class="kecil">Sejak ${tarikh(T.speaker.w).teks}. Keputusan anda menentukan imej berkecuali (integriti) berbanding hubungan dengan gabungan.</p>
    <div class="baris">${b("terima", "✅ Terima usul pembangkang")}${b("tolak", "❌ Tolak usul pembangkang")}${b("halau", "🚪 Halau ahli ingkar")}${b("reformasi", "📜 Reformasi jawatankuasa")}</div>
    <button class="kecil kedua" onclick="letakSpeaker()">Letak jawatan</button></section>`;
}

// ---------- 95: Ketua Pembangkang & kabinet bayangan ----------
function bolehKetuaPemb() { return pembangkang() && S.adun && (S.pengaruh || 0) >= 45; }
function jadiKetuaPemb() {
  const T = tadbir(); if (!bolehKetuaPemb()) return toast("Perlu pengaruh ≥45 sebagai wakil pembangkang.");
  if (Math.random() < clamp(0.4 + (S.pengaruh - 45) / 60, 0.3, 0.95)) {
    T.ketuaPemb = true; T.bayangan = (S.mb !== undefined && jenisKerusi() === "dun" ? PORT_NEGERI : PORT_PUSAT).slice(0, 6).map((port) => ({ port, nama: namaRawak(), w: 0 }));
    tambahPengaruh(2); log(`🕶️ Anda diiktiraf sebagai Ketua Pembangkang ${_namaDewan()} dan membentuk kabinet bayangan.`, "baik penting");
  } else { sejukLagi("ketuaPemb", 13); log("🕶️ Rakan pembangkang memilih tokoh lain sebagai Ketua Pembangkang.", "buruk"); }
  simpan(); render();
}
function kritikBayangan(i) {
  const T = tadbir(), m = T.bayangan[i]; if (!m) return;
  if (sejukLagi("bayang_" + i, 6)) return render();
  _vir(1 + lvl("debat") * 0.15); tambahPengaruh(0.3); tadbir().kestabilan = clamp(T.kestabilan - 1.5, 0, 100);
  log(`🕶️ Menteri bayangan ${m.nama} (${m.port}) membidas prestasi kementerian; liputan meluas.`, "baik"); simpan(); render();
}
function kadKetuaPemb() {
  const T = tadbir();
  if (!pembangkang() || !S.adun) { T.ketuaPemb = false; return ""; }
  if (!T.ketuaPemb) return `<section class="kad"><h3>🕶️ Ketua Pembangkang</h3><p class="kecil">Pengaruh ≥45 diperlukan untuk dicalonkan oleh rakan pembangkang. Ketua Pembangkang memimpin kabinet bayangan.</p><button class="kecil" onclick="jadiKetuaPemb()" ${!bolehKetuaPemb() || bakiCd("ketuaPemb", 13) ? "disabled" : ""}>Tawarkan diri</button></section>`;
  return `<section class="kad"><h3>🕶️ Kabinet Bayangan (Ketua Pembangkang)</h3>${T.bayangan.map((m, i) => `<div class="baris-s"><span>${esc(m.nama)} <span class="kecil">· bayangan ${esc(m.port)}</span></span><button class="kecil kedua" onclick="kritikBayangan(${i})" ${bakiCd("bayang_" + i, 6) ? "disabled" : ""}>📢 Bidas</button></div>`).join("")}</section>`;
}

// ---------- 96: Laporan Ketua Audit Negara ----------
const DAPATAN_AUDIT = ["kos projek melambung {p}% daripada anggaran asal", "peralatan bernilai jutaan ringgit tidak digunakan", "bayaran kepada kontraktor sebelum kerja disiapkan", "rundingan terus tanpa justifikasi", "kelewatan projek melebihi {b} bulan", "pembelian pada harga jauh melebihi pasaran", "aset tidak direkodkan dengan betul"];
function terbitAudit() {
  const T = tadbir(), t = tarikh();
  const kem = pick([PORT_PUSAT, PORT_NEGERI]);
  const dapatan = Array.from({ length: rint(3, 5) }, () => ({ kem: pick(kem), d: pick(DAPATAN_AUDIT).replace("{p}", rint(30, 180)).replace("{b}", rint(12, 48)), rm: rint(5, 400), dibangkit: false }));
  T.audit = { tahun: t.tahun, dapatan };
  const sayaKem = [...(S.kabinet?.kem || []), ...(S.exco || [])];
  const kena = dapatan.filter((x) => sayaKem.some((k) => x.kem.includes(k) || k.includes(x.kem)));
  if (kena.length) { _int(-2); _vir(-2); log(`📕 Laporan Ketua Audit Negara mendedahkan kelemahan dalam portfolio anda (${kena.map((x) => x.kem).join(", ")}).`, "buruk penting"); }
  if (!pembangkang() && S.adun) tadbir().kestabilan = clamp(T.kestabilan - dapatan.length, 0, 100);
  beritaBaru?.({ sek: "politik", jenis: "buruk", pemain: 0, tajuk: `Laporan Ketua Audit Negara ${t.tahun}: ${dapatan.length} dapatan pembaziran bernilai RM${dapatan.reduce((a, x) => a + x.rm, 0)} juta` });
}
function bangkitAudit(i) {
  const T = tadbir(), x = T.audit?.dapatan[i]; if (!x || x.dibangkit) return;
  x.dibangkit = true;
  if (pembangkang()) { _vir(1.5); tambahPengaruh(0.4); T.kestabilan = clamp(T.kestabilan - 1, 0, 100); log(`📕 Anda membangkitkan dapatan audit (${x.kem}: ${x.d}) dalam dewan.`, "baik"); }
  else { _int(1); ubahHub?.(-1); log(`📕 Anda mendesak siasatan terhadap dapatan audit ${x.kem}; dipuji rakyat, gabungan kurang senang.`, "baik"); }
  xp("risikan", 3); simpan(); render();
}
function kadAudit() {
  const A = tadbir().audit; if (!A) return `<section class="kad"><h3>📕 Laporan Ketua Audit Negara</h3><p class="kecil">Diterbitkan setiap tahun pada bulan Oktober.</p></section>`;
  return `<section class="kad"><h3>📕 Laporan Ketua Audit Negara ${A.tahun}</h3>${A.dapatan.map((x, i) => `<div class="baris-s"><span><b>${esc(x.kem)}</b>: ${esc(x.d)} <span class="kecil">(RM${x.rm} juta)</span></span>${S.adun ? `<button class="kecil kedua" onclick="bangkitAudit(${i})" ${x.dibangkit ? "disabled" : ""}>${pembangkang() ? "📢 Bangkit" : "🔍 Desak siasat"}</button>` : ""}</div>`).join("")}</section>`;
}

// ---------- 101: MoU kestabilan ----------
function meterTandaMoU() {
  const T = tadbir();
  if (T.mou) return;
  if (sejukLagi("mou", 26)) return render();
  const ok = Math.random() < clamp(0.45 + lvl("rundingan") * 0.05, 0.3, 0.9);
  if (!ok) { log("📝 Rundingan MoU kestabilan gagal dimuktamadkan.", "buruk"); return simpan(), render(); }
  T.mou = { w: S.minggu, pihak: pembangkang() ? "pembangkang" : "kerajaan" };
  T.kestabilan = clamp(T.kestabilan + 20, 0, 100);
  log(`📝 MoU kestabilan politik kerajaan–pembangkang ditandatangani: ${pembangkang() ? "peruntukan sama rata untuk wakil pembangkang, sebagai balasan tiada usul undi tidak percaya" : "kerajaan lebih stabil; peruntukan pembangkang perlu ditanggung"}.`, "baik penting");
  beritaBaru?.({ sek: "politik", jenis: "baik", pemain: 1, tajuk: "MoU kestabilan politik ditandatangani di " + _namaDewan() });
  simpan(); render();
}
function batalMoU() { const T = tadbir(); if (!T.mou) return; T.mou = null; T.kestabilan = clamp(T.kestabilan - 15, 0, 100); _vir(1); log("📝 MoU kestabilan dibatalkan.", "penting"); simpan(); render(); }
function kadMoU() {
  const T = tadbir();
  if (!S.adun || !(pembangkang() ? T.ketuaPemb : ketuaKerajaanSaya())) return T.mou ? `<section class="kad"><h3>📝 MoU Kestabilan</h3><p class="kecil">Sedang berkuat kuasa sejak ${tarikh(T.mou.w).teks}.</p></section>` : "";
  return `<section class="kad"><h3>📝 MoU Kestabilan Kerajaan–Pembangkang</h3><p class="kecil">${pembangkang() ? "Pembangkang mendapat peruntukan sama rata setiap bulan; usul undi tidak percaya tidak boleh dibawa. Penyokong tegar kurang senang." : "Kerajaan stabil (+20); dana negeri/persekutuan menanggung peruntukan pembangkang."}</p>
    ${T.mou ? `<p>Berkuat kuasa sejak <b>${tarikh(T.mou.w).teks}</b>.</p><button class="kecil kedua" onclick="batalMoU()">Batal MoU</button>` : `<button class="kecil" onclick="meterTandaMoU()" ${bakiCd("mou", 26) ? "disabled" : ""}>Runding & tandatangan MoU ${labelCd("mou", 26)}</button>`}</section>`;
}

// ---------- 112: Dasar negeri ----------
const DASAR_NEGERI = [
  { id: "airPercuma", nama: "Air percuma 20m³ sebulan untuk isi rumah", kos: 1.2, sok: 0.05, eko: -0.01 },
  { id: "cukaiTanah", nama: "Rebat cukai tanah & petak kediaman", kos: 0.8, sok: 0.04, eko: 0.01 },
  { id: "wargaEmas", nama: "Bantuan tunai tahunan warga emas", kos: 1.5, sok: 0.06, kaum: { melayu: 0.01, cina: 0.01, india: 0.01 } },
  { id: "kuotaRumah", nama: "Kuota rumah mampu milik untuk anak negeri", kos: 0.4, sok: 0.03, eko: 0.01 },
  { id: "bantuanPelajar", nama: "Bantuan kemasukan universiti anak negeri", kos: 0.7, sok: 0.04 },
  { id: "pelaburanHijau", nama: "Insentif pelaburan industri hijau", kos: 1, sok: 0.01, eko: 0.04 },
  { id: "wifiDesa", nama: "Wi-Fi percuma di kampung & pekan kecil", kos: 0.6, sok: 0.03, eko: 0.01 },
  { id: "pengangkutanPercuma", nama: "Bas awam percuma dalam negeri", kos: 1.3, sok: 0.05, eko: 0.01 },
];
function togolDasarNegeri(id) {
  const T = tadbir(); if (!(S.mb || S.exco)) return;
  if (sejukLagi("dasarN_" + id, 8)) return render();
  T.dasarN[id] = !T.dasarN[id];
  const d = DASAR_NEGERI.find((x) => x.id === id);
  log(`🏛️ Dasar negeri "${d.nama}" ${T.dasarN[id] ? "dilancarkan" : "dihentikan"}.`, T.dasarN[id] ? "baik" : "buruk");
  if (!T.dasarN[id]) kesanSemua(-d.sok * 3);
  simpan(); render();
}
function kadDasarNegeri() {
  if (!(S.mb || S.exco) || jenisKerusi() !== "dun") return "";
  const T = tadbir(), aktif = DASAR_NEGERI.filter((d) => T.dasarN[d.id]), kos = aktif.reduce((a, d) => a + d.kos, 0);
  const rizab = typeof negeriB === "function" ? negeriB().rizab : null;
  return `<section class="kad"><h3>🗺️ Dasar Negeri Tersendiri</h3><p class="kecil">Kos ditolak daripada rizab negeri setiap minggu (RM juta). Menghentikan dasar popular menjejaskan sokongan.${rizab != null ? ` Rizab negeri: <b>RM${Math.round(rizab)} juta</b>.` : ""} Kos mingguan semasa: <b>RM${kos.toFixed(1)} juta</b>.</p>
    ${DASAR_NEGERI.map((d) => `<div class="baris-s"><span>${esc(d.nama)} <span class="kecil">· RM${d.kos}j/mgg</span></span><button class="kecil ${T.dasarN[d.id] ? "kedua" : ""}" onclick="togolDasarNegeri('${d.id}')" ${bakiCd("dasarN_" + d.id, 8) ? "disabled" : ""}>${T.dasarN[d.id] ? "Hentikan" : "Lancar"}</button></div>`).join("")}</section>`;
}

// ---------- 115: Subsidi & kos sara hidup ----------
const TAHAP_SUB = ["Tiada", "Rendah", "Sederhana", "Tinggi"];
const SUBSIDI = { minyak: { nama: "⛽ Subsidi minyak", kos: 4 }, elektrik: { nama: "💡 Subsidi elektrik", kos: 2 }, barang: { nama: "🛒 Kawalan harga barang asas", kos: 1.5 } };
function bolehSubsidi() { const k = kabinet?.(); return k === "pm" || (typeof menteriKewangan === "function" && menteriKewangan()); }
function ubahSubsidi(k, d) {
  const T = tadbir(); if (!bolehSubsidi()) return;
  if (sejukLagi("subsidi_" + k, 8)) return render();
  const lama = T.subsidi[k]; T.subsidi[k] = clamp(lama + d, 0, 3);
  if (T.subsidi[k] === lama) return render();
  const kesan = (T.subsidi[k] - lama) * (k === "minyak" ? 0.35 : 0.2);
  kesanSemua(kesan); _vir(kesan * 3);
  log(`💸 ${SUBSIDI[k].nama} ${d > 0 ? "dinaikkan" : "dikurangkan"} ke tahap ${TAHAP_SUB[T.subsidi[k]]}.`, d > 0 ? "baik" : "buruk penting");
  beritaBaru?.({ sek: "ekonomi", jenis: d > 0 ? "baik" : "buruk", pemain: 1, tajuk: `Kerajaan ${d > 0 ? "menambah" : "merasionalkan"} ${SUBSIDI[k].nama.slice(2).toLowerCase()}` });
  simpan(); render();
}
function kadSubsidi() {
  const T = tadbir(), bs = bolehSubsidi(), n = typeof negara === "function" ? negara() : null;
  return `<section class="kad"><h3>💸 Subsidi & Kos Sara Hidup</h3>
    <div class="baris-s"><span>Indeks kos sara hidup</span><b>${T.kosHidup.toFixed(0)}</b></div>${bar(T.kosHidup, T.kosHidup > 65 ? "#c0392b" : "#1e8449")}
    <p class="kecil">Kos sara hidup tinggi menghakis sokongan pihak kerajaan dan menguntungkan pembangkang. Subsidi tinggi menurunkan kos sara hidup tetapi menambah hutang negara${n ? ` (hutang kini RM${Math.round(n.hutang)} bilion)` : ""}.</p>
    ${Object.entries(SUBSIDI).map(([k, s]) => `<div class="baris-s"><span>${s.nama}</span><span><b>${TAHAP_SUB[T.subsidi[k]]}</b>${bs ? ` <button class="kecil kedua" onclick="ubahSubsidi('${k}',-1)" ${bakiCd("subsidi_" + k, 8) ? "disabled" : ""}>−</button><button class="kecil kedua" onclick="ubahSubsidi('${k}',1)" ${bakiCd("subsidi_" + k, 8) ? "disabled" : ""}>+</button>` : ""}</span></div>`).join("")}
    ${bs ? "" : `<p class="kecil">Hanya Perdana Menteri atau Menteri Kewangan boleh mengubah subsidi.</p>`}</section>`;
}

// ---------- 169: Pindaan perlembagaan ----------
const PINDAAN = [
  { t: "Hadkan tempoh Perdana Menteri kepada dua penggal", raja: false },
  { t: "Turunkan umur calon pilihan raya kepada 18 tahun", raja: false },
  { t: "Kuatkan akta anti lompat parti", raja: false },
  { t: "Kembalikan kuasa autonomi tambahan kepada negeri-negeri", raja: true },
  { t: "Pisahkan peranan Peguam Negara dan Pendakwa Raya", raja: false },
  { t: "Perkukuh kedudukan bahasa kebangsaan dalam urusan rasmi", raja: true },
];
function cadangPindaan(i) {
  const T = tadbir(); if (kabinet?.() !== "pm") return;
  if (sejukLagi("pindaan", 39)) return render();
  const p = PINDAAN[i], kerusi = peratusKerajaan("pusat");
  let peluang = clamp((kerusi - 0.55) * 3 + T.kestabilan / 200 + lvl("rundingan") * 0.03 + (T.mou ? 0.15 : 0), 0.05, 0.9);
  if (p.raja) peluang *= clamp(((S.istana?.hub ?? 50) + 30) / 100, 0.4, 1);
  const lulus = Math.random() < peluang;
  rekodDewan?.({ lv: "pusat", b: "dr", t: "RUU Pindaan Perlembagaan: " + p.t, h: lulus ? "Lulus dengan majoriti 2/3" : "Gagal mendapat 2/3", k: "", p: 0, saya: 1 });
  if (lulus) { tambahPengaruh(3); kesanSemua(0.2); _int(1); log(`📜 Pindaan perlembagaan "${p.t}" lulus dengan majoriti 2/3${p.raja ? " dan diperkenan Majlis Raja-Raja" : ""}!`, "baik penting"); }
  else { T.kestabilan = clamp(T.kestabilan - 5, 0, 100); log(`📜 Pindaan perlembagaan "${p.t}" gagal mendapat sokongan 2/3.`, "buruk penting"); }
  simpan(); render();
}
function pindaanNPC() {
  const T = tadbir(); if (!mp() || kabinet?.() === "pm" || T.pindaan || Math.random() > 0.02) return;
  T.pindaan = { i: rint(0, PINDAAN.length - 1), w: S.minggu };
}
function undiPindaan(sokong) {
  const T = tadbir(), P = T.pindaan; if (!P) return;
  const p = PINDAAN[P.i], kerajaan = !pembangkang();
  if (kerajaan && !sokong) { S.whipLanggar = (S.whipLanggar || 0) + 1; ubahHub?.(-4); log("📜 Anda melanggar arahan whip dalam undian pindaan perlembagaan.", "buruk penting"); }
  else if (!kerajaan && sokong) { _int(1); _vir(0.5); log("📜 Anda menyokong pindaan perlembagaan kerajaan secara rentas parti.", "baik"); }
  else log(`📜 Anda mengundi ${sokong ? "menyokong" : "menentang"} pindaan "${p.t}".`);
  const lulus = Math.random() < clamp(peratusKerajaan("pusat") * 1.15 + (sokong && !kerajaan ? 0.05 : 0), 0.1, 0.95) - 0.1;
  rekodDewan?.({ lv: "pusat", b: "dr", t: "RUU Pindaan Perlembagaan: " + p.t, h: lulus ? "Lulus (2/3)" : "Gagal (tiada 2/3)", k: sokong ? "Sokong" : "Tentang", p: 0, saya: 0 });
  T.pindaan = null; simpan(); render();
}
function kadPindaan() {
  const T = tadbir();
  if (kabinet?.() === "pm") return `<section class="kad"><h3>📜 Pindaan Perlembagaan</h3><p class="kecil">Perlu 2/3 Dewan Rakyat (kerusi kerajaan kini ${Math.round(peratusKerajaan("pusat") * 100)}%). Sesetengah perkara perlu perkenan Majlis Raja-Raja. MoU dengan pembangkang membantu.</p>${PINDAAN.map((p, i) => `<div class="baris-s"><span>${esc(p.t)}${p.raja ? ' <span class="kecil">· perlu Majlis Raja-Raja</span>' : ""}</span><button class="kecil kedua" onclick="cadangPindaan(${i})" ${bakiCd("pindaan", 39) ? "disabled" : ""}>Bentang</button></div>`).join("")}</section>`;
  if (T.pindaan) return `<section class="kad"><h3>📜 Undian Pindaan Perlembagaan</h3><p>Kerajaan membentangkan: <b>${esc(PINDAAN[T.pindaan.i].t)}</b></p><div class="baris"><button class="kecil" onclick="undiPindaan(true)">Sokong</button><button class="kecil kedua" onclick="undiPindaan(false)">Tentang</button></div></section>`;
  return "";
}

// ---------- 173: Dasar kementerian ----------
const DASAR_KEM = {
  Pendidikan: ["Sarapan percuma sekolah rendah", "Kurangkan beban kerja guru", "Pendidikan TVET diperluas"],
  Kesihatan: ["Klinik kesihatan dibuka hingga malam", "Skim insurans kesihatan nasional", "Kempen saringan percuma"],
  Pengangkutan: ["Pas bulanan pengangkutan awam bersepadu", "Naik taraf jalan luar bandar", "Lesen memandu digital"],
  Pertanian: ["Subsidi baja & benih", "Skim jaminan harga padi", "Pertanian pintar belia"],
  "Dalam Negeri": ["Tambah rondaan polis komuniti", "Reformasi penjara & pemulihan", "Pendaftaran pekerja asing digital"],
  Kewangan: ["Pelepasan cukai keluarga muda", "Skim pinjaman mikro usahawan", "Pendigitalan cukai"],
  Belia: ["Dana permulaan usahawan belia", "Liga sukan akar umbi nasional", "Program sukarelawan negara"],
  _lain: ["Pendigitalan perkhidmatan kementerian", "Pelan strategik lima tahun", "Kaunter bergerak ke luar bandar"],
};
function dasarKemSaya() {
  const kem = [...(S.kabinet?.kem || []), ...(S.exco || [])];
  const k = Object.keys(DASAR_KEM).find((x) => x !== "_lain" && kem.some((y) => y.includes(x)));
  return { kem: k || kem[0] || "Kementerian", L: DASAR_KEM[k] || DASAR_KEM._lain };
}
function laksanaDasarKem(i) {
  const T = tadbir(); if (!(kabinet?.() || S.exco)) return;
  if (sejukLagi("dasarKem", 13)) return render();
  const { kem, L } = dasarKemSaya(), t = L[i];
  if (!bayar(20000, "sendiri")) return render();
  T.dasarK.push({ t, kem, w: S.minggu }); if (T.dasarK.length > 20) T.dasarK.shift();
  kesanSemua(0.12); tambahPengaruh(0.6); xp("analisisDasar", 6); xp("pentadbiran", 4);
  if (typeof negara === "function" && kabinet?.()) negara().kepuasan = clamp(negara().kepuasan + 1, 0, 100);
  log(`📘 Dasar "${t}" (${kem}) dilaksanakan.`, "baik"); beritaBaru?.({ sek: "politik", jenis: "baik", pemain: 1, tajuk: `Dasar baharu ${kem}: ${t}` });
  simpan(); render();
}
function kadDasarKem() {
  if (!(kabinet?.() || S.exco)) return "";
  const T = tadbir(), { kem, L } = dasarKemSaya();
  return `<section class="kad"><h3>📘 Dasar ${esc(kem)}</h3><p class="kecil">Satu dasar setiap suku tahun (RM20,000 kos pelancaran). Dasar baharu menaikkan KPI anda.</p>
    ${L.map((t, i) => `<div class="baris-s"><span>${esc(t)}${T.dasarK.some((d) => d.t === t) ? ' <span class="kecil">✅ pernah</span>' : ""}</span><button class="kecil kedua" onclick="laksanaDasarKem(${i})" ${bakiCd("dasarKem", 13) ? "disabled" : ""}>Laksana</button></div>`).join("")}</section>`;
}

// ---------- 174: Hal ehwal agama negeri ----------
const AKSI_AGAMA = [
  { id: "zakat", ikon: "🌙", nama: "Agihan zakat kepada asnaf", kos: 0, cd: 6, k: () => { kesanKaum(null, { melayu: 0.25, cina: 0, india: 0 }); } },
  { id: "masjid", ikon: "🕌", nama: "Bina / naik taraf masjid & surau", kos: 30000, cd: 10, k: () => { kesanKaum(null, { melayu: 0.35, cina: 0, india: 0 }); } },
  { id: "sekolah", ikon: "📖", nama: "Naik taraf sekolah agama rakyat", kos: 20000, cd: 10, k: () => { kesanKaum(null, { melayu: 0.25, cina: 0, india: 0 }); xp("pendidikan", 3); } },
  { id: "wakaf", ikon: "🏘️", nama: "Bangunkan tanah wakaf (komersial / rumah mampu milik)", kos: 15000, cd: 13, k: () => { kesanSemua(0.1); } },
  { id: "majlisAgama", ikon: "🕋", nama: "Mesyuarat Majlis Agama Islam bersama istana", kos: 0, cd: 8, k: () => { if (S.istana) S.istana.hub = clamp((S.istana.hub ?? 50) + 3, 0, 100); _int(0.5); } },
  { id: "rumahIbadat", ikon: "🛕", nama: "Peruntukan rumah ibadat bukan Islam", kos: 15000, cd: 10, k: () => { kesanKaum(null, { melayu: -0.05, cina: 0.25, india: 0.3 }); } },
];
function bolehAgama() { return !!(S.mb || S.exco?.some((p) => /Agama/.test(p))); }
function aksiAgama(id) {
  const a = AKSI_AGAMA.find((x) => x.id === id); if (!a || !bolehAgama()) return;
  if (sejukLagi("agama_" + id, a.cd)) return render();
  if (a.kos && !bayar(a.kos, "sendiri")) return render();
  a.k(); tadbir().agama[id] = (tadbir().agama[id] || 0) + 1;
  log(`${a.ikon} ${a.nama} dilaksanakan.`, "baik"); simpan(); render();
}
function kadAgama() {
  if (!bolehAgama() || jenisKerusi() !== "dun") return "";
  return `<section class="kad"><h3>🕌 Hal Ehwal Agama Negeri</h3><p class="kecil">Hal ehwal agama Islam ialah bidang kuasa negeri di bawah naungan Raja/Sultan. Keputusan fatwa oleh Jawatankuasa Fatwa negeri; kerajaan negeri mengurus peruntukan.</p>
    ${AKSI_AGAMA.map((a) => `<div class="baris-s"><span>${a.ikon} ${esc(a.nama)}${a.kos ? ` <span class="kecil">· ${RM(a.kos)}</span>` : ""}</span><button class="kecil kedua" onclick="aksiAgama('${a.id}')" ${bakiCd("agama_" + a.id, a.cd) ? "disabled" : ""}>${labelCd("agama_" + a.id, a.cd) || "Laksana"}</button></div>`).join("")}</section>`;
}

// ---------- Mingguan ----------
function tadbirMingguan() {
  const T = tadbir(), t = tarikh();
  // kestabilan: hubungan gabungan, integriti, kos sara hidup, MoU
  const sasar = 50 + (S.hubGab != null ? (S.hubGab - 50) * 0.3 : 0) + (peratusKerajaan() - 0.5) * 80 + (T.mou ? 20 : 0) - Math.max(0, T.kosHidup - 60) * 0.4;
  T.kestabilan = clamp(T.kestabilan + (sasar - T.kestabilan) * 0.04 + rnd(-0.6, 0.6), 0, 100);
  // kos sara hidup: subsidi & rawak
  const sub = T.subsidi.minyak + T.subsidi.elektrik + T.subsidi.barang;
  T.kosHidup = clamp(T.kosHidup + (55 - sub * 3 - T.kosHidup) * 0.03 + rnd(-0.8, 1), 10, 95);
  if (T.kosHidup > 65 && Math.random() < 0.3) kesanSemua((pembangkang() ? 0.02 : -0.02));
  if (bolehSubsidi() && typeof negara === "function") { const n = negara(); n.hutang += (sub - 6) * 0.15; }
  // dasar negeri
  if ((S.mb || S.exco) && jenisKerusi() === "dun") DASAR_NEGERI.filter((d) => T.dasarN[d.id]).forEach((d) => {
    if (typeof negeriB === "function") negeriB().rizab -= d.kos;
    kesanSemua(d.sok * 0.4); if (d.kaum) kesanKaum(null, d.kaum);
    if (d.eko && typeof negeriB === "function") negeriB().pertumbuhan = clamp(negeriB().pertumbuhan + d.eko * 0.05, -5, 12);
  });
  // MoU: peruntukan pembangkang
  if (T.mou && pembangkang() && t.bulan !== tarikh(S.minggu - 1).bulan) { S.wang += 25000; catatAkaun?.("masuk", 25000, "Peruntukan sama rata (MoU kestabilan)", "sendiri"); _vir(-0.3); }
  // Speaker: elaun & imej
  if (T.speaker) { if (t.bulan !== tarikh(S.minggu - 1).bulan) { S.wang += 8000; catatAkaun?.("masuk", 8000, `Elaun ${T.speaker.jaw}`, "sendiri"); } _int(0.03); if (pembangkang() || S.exco || S.mb || kabinet?.() || !S.adun) { log(`🔔 Anda tidak lagi memegang jawatan ${T.speaker.jaw}.`); T.speaker = null; } }
  // kestabilan sangat rendah: pembangkang (NPC) bawa usul terhadap kerajaan pemain
  if (ketuaKerajaanSaya() && T.kestabilan < 18 && !T.mou && Math.random() < 0.04) {
    const J = juris(_jurisKu());
    if (J && J.tarikh == null && Math.random() < 0.5) { J.tarikh = S.minggu + TEMPOH_KEMPEN + 1; segerakPRN?.(); log(`🗳️ Usul undi tidak percaya terhadap kerajaan anda lulus! Pilihan raya mengejut pada ${tarikh(J.tarikh).teks}.`, "buruk penting"); }
    else { T.kestabilan += 10; log("🗳️ Kerajaan anda terselamat daripada usul undi tidak percaya dengan majoriti tipis.", "penting"); }
  }
  // suku tahun: KPI; tahunan: tawaran Speaker & Audit
  if (S.minggu % 13 === 0) kpiSukuTahun();
  if (t.bulan !== tarikh(S.minggu - 1).bulan) { if (t.bulan === 3) tawaranSpeaker(); if (t.bulan === 10 && T.audit?.tahun !== t.tahun) terbitAudit(); }
  pindaanNPC();
}
function vTadbir() {
  return kadKestabilan() + kadSpeaker() + kadKetuaPemb() + kadMoU() + kadBarisan() + kadDasarKem() + kadDasarNegeri() + kadAgama() + kadPindaan() + kadSubsidi() + kadAudit();
}
// ---------- Cangkuk ----------
{
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function (...a) {
    if (!S || S.tamat || _kiraJalan) return _ms.apply(this, a);
    const w = S.minggu; const r = _ms.apply(this, a);
    if (S && S.minggu !== w && !S.tamat) tadbirMingguan();
    return r;
  };
  const _vk = vKerajaan;
  vKerajaan = function () {
    const _st = subTab;
    subTab = function (k, L) { return _st.call(this, k, k === "kerajaan" ? [...L.slice(0, 4), ["tadbir", "⚖️ Tadbir", vTadbir], ...L.slice(4)] : L); };
    try { return _vk.apply(this, arguments); } finally { subTab = _st; }
  };
}
