// ============================================================
// FASA 11 (perkara 53, 54, 55, 57)
// 53. Media sosial simulasi: pengikut, trending, netizen, influencer rekaan, cybertrooper lawan;
//     hantar posting, balas, lapor akaun palsu, pasukan media sosial sendiri.
// 54. Mod senario: pilihan permulaan (biasa, ADUN pembangkang, Exco muda, tokoh veteran, krisis menjelang PRU).
// 55. Tetapan paparan: mod mampat (selain saiz teks & tema sedia ada).
// 57. Darjah dari mana-mana negeri: sumbangan & hubungan istana negeri lain membuka pencalonan.
// State: S.medsos { pengikut, trending[], serangan, pasukan, influencer }, S.senario, S.sumbangNegeri{}
// ============================================================

// ---------- 53: Media sosial ----------
const INFLUENCER = [
  { id: "kakiMakan", nama: "@kakimakan.my (makanan)", kos: 8000, capai: 1.2, kaum: "semua" },
  { id: "abangViral", nama: "@abangviral (hiburan)", kos: 15000, capai: 2, kaum: "belia" },
  { id: "ustazMuda", nama: "@ustazmuda.official (agama)", kos: 10000, capai: 1.5, kaum: "melayu" },
  { id: "techBro", nama: "@techbro.kl (teknologi)", kos: 9000, capai: 1.3, kaum: "bandar" },
  { id: "makcikKampung", nama: "@makcikkampung (keluarga)", kos: 6000, capai: 1.1, kaum: "luar bandar" },
];
const JENIS_POST = {
  kerja: ["🛠️ Kerja kawasan", 0.6, 0.08, "Selamat & membina"],
  isu: ["📢 Isu semasa", 1.2, 0.05, "Tular sederhana; boleh dikritik"],
  lucu: ["😂 Video santai", 1.8, 0.02, "Tular tinggi; kurang serius"],
  serang: ["⚔️ Kritik lawan", 1.5, -0.02, "Tular tinggi; risiko serangan balas"],
};
function medsos() { return (S.medsos ??= { pengikut: 2000 + Math.round((S.pengaruh || 0) * 100), trending: [], serangan: 0, pasukan: false, influencer: {} }); }
function hantarPost(j) {
  const M = medsos(), P = JENIS_POST[j]; if (!P) return;
  if (bakiCd("post_" + j, 1)) return toast("Tunggu minggu depan untuk jenis posting ini.");
  S.cd["post_" + j] = S.minggu;
  const mutu = lvl("media") * 0.6 + lvl("visual") * 0.4 + lvl("penulisan") * 0.3 + rnd(0, 4);
  const tular = mutu > 6 && Math.random() < 0.25;
  const naikP = Math.round(M.pengikut * (0.01 + mutu * 0.004) * P[1] * (tular ? 4 : 1));
  M.pengikut += naikP; _vir(P[1] * (tular ? 2 : 0.7)); kesanSemua(P[2] * (tular ? 2 : 1)); xp("media", 4);
  if (j === "serang" && Math.random() < 0.35) { M.serangan += 2; log("🤖 Penyokong lawan membalas serangan anda di media sosial.", "buruk"); }
  if (j === "isu" && Math.random() < 0.15) { _vir(-1); log("💬 Netizen mempersoal kenyataan anda tentang isu semasa.", "buruk"); }
  log(`📱 Posting ${P[0]}: +${naikP.toLocaleString()} pengikut${tular ? " 🔥 TULAR!" : ""}.`, tular ? "baik" : "");
  simpan(); render();
}
function balasNetizen() {
  const M = medsos(); if (bakiCd("balasNet", 2)) return toast("Belum boleh lagi.");
  S.cd.balasNet = S.minggu;
  if (Math.random() * 100 < 50 + lvl("krisis") * 4 + lvl("pr") * 3) { M.serangan = Math.max(0, M.serangan - 3); _vir(1); log("💬 Balasan anda kepada netizen diterima baik.", "baik"); }
  else { _vir(-1.5); M.serangan += 1; log("💬 Balasan anda kepada netizen disalah tafsir dan menjadi bahan ejekan.", "buruk"); }
  simpan(); render();
}
function laporPalsu() {
  const M = medsos(); if (bakiCd("laporPalsu", 3)) return toast("Belum boleh lagi.");
  S.cd.laporPalsu = S.minggu; const k = rint(1, 3) + Math.floor(lvl("teknologi") / 3);
  M.serangan = Math.max(0, M.serangan - k); log(`🚩 ${k} akaun palsu cybertrooper lawan dilaporkan dan disekat.`); simpan(); render();
}
function togolPasukan() {
  const M = medsos(); M.pasukan = !M.pasukan;
  log(M.pasukan ? "👥 Pasukan media sosial sendiri dibentuk (RM3,000 seminggu)." : "👥 Pasukan media sosial dibubarkan."); simpan(); render();
}
function upahInfluencer(id) {
  const I = INFLUENCER.find((x) => x.id === id), M = medsos(); if (!I) return;
  if (bakiCd("inf_" + id, 8)) return toast("Belum boleh lagi.");
  if (!bayar(I.kos, $("#src-medsos")?.value || "sendiri")) return render();
  S.cd["inf_" + id] = S.minggu; const n = Math.round(1500 * I.capai + M.pengikut * 0.02 * I.capai);
  M.pengikut += n; _vir(1.2 * I.capai); kesanSemua(0.15 * I.capai);
  if (I.id === "abangViral" && typeof lapis === "function") lapis().belia.sok += 1.5;
  if (Math.random() < 0.08) { _int(-1); log(`😬 Netizen mendedahkan kandungan ${I.nama} sebagai iklan berbayar politik.`, "buruk"); }
  log(`🤳 Kolaborasi dengan ${I.nama}: +${n.toLocaleString()} pengikut.`, "baik"); simpan(); render();
}
const TAG_TRENDING = ["#KosSaraHidup", "#BanjirLagi", "#JalanBerlubang", "#Undi18", "#HargaBeras", "#AirTakDe", "#RasuahNo", "#PeluangKerja", "#SubsidiBersasar", "#TolakPoliticalDrama"];
function medsosMingguan() {
  const M = medsos();
  if (M.pasukan) { if (bayar(3000, "sendiri")) { M.serangan = Math.max(0, M.serangan - 1); M.pengikut += rint(50, 250); } else { M.pasukan = false; log("👥 Pasukan media sosial dibubarkan kerana dana tidak cukup.", "buruk"); } document.querySelectorAll(".toast").forEach((t) => t.remove()); }
  // Cybertrooper lawan
  if (Math.random() < 0.08 + (S.calon && typeof fasaPRN === "function" && fasaPRN() === "kempen" ? 0.12 : 0)) { M.serangan += rint(1, 3); }
  if (M.serangan > 0) { _vir(-0.15 * M.serangan); kesanSemua(-0.01 * M.serangan); M.serangan = Math.max(0, M.serangan - 0.3); }
  if (M.serangan >= 6 && Math.random() < 0.2) log(`🤖 Kempen fitnah cybertrooper terhadap anda semakin hebat (${Math.round(M.serangan)} gelombang).`, "buruk");
  // Trending mingguan
  M.trending = [...TAG_TRENDING].sort(() => Math.random() - 0.5).slice(0, 3);
  if (S.viral > 15 && Math.random() < 0.3) M.trending.unshift("#" + S.nama.split(" ")[0].replace(/[^A-Za-z]/g, "") + (S.viral > 25 ? "Hebat" : "Viral"));
  if (S.viral < -15 && Math.random() < 0.3) M.trending.unshift("#Tolak" + S.nama.split(" ")[0].replace(/[^A-Za-z]/g, ""));
  M.pengikut = Math.max(0, Math.round(M.pengikut * 0.998 + Math.max(0, S.viral) * 5));
}
function vMedsos() {
  const M = medsos();
  return `<section class="kad"><h3>📱 Media Sosial</h3><div class="harta-ring"><div><span class="kecil">Pengikut</span><b>${M.pengikut.toLocaleString()}</b></div><div><span class="kecil">Tular</span><b class="${S.viral < 0 ? "merah" : "hijau"}">${S.viral.toFixed(0)}</b></div><div><span class="kecil">Serangan cyber</span><b class="${M.serangan >= 4 ? "merah" : ""}">${M.serangan.toFixed(0)}</b></div><div><span class="kecil">Pasukan</span><b>${M.pasukan ? "Ada" : "Tiada"}</b></div></div>
    <p class="kecil">🔥 Trending minggu ini: ${M.trending.length ? M.trending.map(esc).join(" · ") : "—"}</p></section>
  <section class="kad"><h3>✍️ Hantar Posting</h3><div class="dana-grid">${Object.entries(JENIS_POST).map(([k, [n, , , t]]) => `<button onclick="hantarPost('${k}')" ${bakiCd("post_" + k, 1) ? "disabled" : ""}>${n}<br><span class="kecil">${esc(t)}</span></button>`).join("")}</div></section>
  <section class="kad"><h3>🛡️ Urus Netizen & Cybertrooper</h3><div class="baris"><button class="kedua" onclick="balasNetizen()">💬 Balas komen netizen${labelCd("balasNet", 2)}</button><button class="kedua" onclick="laporPalsu()">🚩 Lapor akaun palsu${labelCd("laporPalsu", 3)}</button><button class="kedua" onclick="togolPasukan()">👥 ${M.pasukan ? "Bubar pasukan" : "Bentuk pasukan (RM3,000/mgg)"}</button></div>
    <p class="kecil">Cybertrooper lawan lebih aktif semasa kempen. Pasukan sendiri menangkis serangan dan menambah pengikut setiap minggu.</p></section>
  <section class="kad"><h3>🤳 Influencer (rekaan)</h3><div class="baris">Dana: <select id="src-medsos"><option value="sendiri">Duit sendiri</option><option value="parti">Tabung parti</option></select></div>
    ${INFLUENCER.map((I) => `<div class="baris-s"><span>${esc(I.nama)} <span class="kecil">· capaian ×${I.capai}</span></span><button class="kecil" onclick="upahInfluencer('${I.id}')" ${bakiCd("inf_" + I.id, 8) ? "disabled" : ""}>${RM(I.kos)}${labelCd("inf_" + I.id, 8)}</button></div>`).join("")}</section>`;
}

// ---------- 54: Mod senario ----------
const SENARIO = {
  biasa: { nama: "Biasa: ahli parti akar umbi", teks: "Permulaan asal permainan." },
  pembangkang: { nama: "ADUN/MP pembangkang", teks: "Anda penyandang kerusi di pihak pembangkang. Wang RM300k, sokongan sederhana.", k: () => { S.adun = true; tetapkanWang(300000); S.pengaruh = Math.max(S.pengaruh, 25); } },
  excoMuda: { nama: "Exco muda", teks: "ADUN muda yang baru dilantik Exco (jika parti anda dalam kerajaan negeri).", k: () => { S.adun = true; S.umur = Math.min(S.umur, 34); S.pengaruh = Math.max(S.pengaruh, 35); if (typeof kerajaanNegeri === "function" && kerajaanNegeri() && typeof PORTFOLIO_NEGERI !== "undefined") S.exco = [PORTFOLIO_NEGERI[rint(0, PORTFOLIO_NEGERI.length - 1)]]; } },
  veteran: { nama: "Tokoh veteran", teks: "Umur 58, berpengaruh, kaya dan mahir, tetapi integriti dipersoal.", k: () => { S.umur = 58; S.pengaruh = 60; tetapkanWang(2e6); S.integ = 45; ["pidato", "rangkaian", "strategi", "media", "rundingan", "kepimpinan"].forEach((id) => { lvl(id); S.skill[id].lvl = 5; }); } },
  krisis: { nama: "Krisis gabungan menjelang PRU", teks: "Hubungan dalam gabungan tegang dan pilihan raya semakin hampir. Pengaruh tinggi, masa singkat.", k: () => { S.pengaruh = 45; if (typeof ubahHub === "function") ubahHub(-25); S.viral = -5; } },
};
{
  const _gb = gameBaru;
  gameBaru = async function (f) {
    const sen = document.querySelector("#f-senario")?.value || "biasa";
    const r = await _gb.apply(this, arguments);
    if (S && sen !== "biasa" && SENARIO[sen]) {
      S.senario = sen; try { SENARIO[sen].k(); } catch (e) { /* abai */ }
      log(`🎬 Mod senario: ${SENARIO[sen].nama}. ${SENARIO[sen].teks}`, "penting"); simpan(); render();
    }
    return r;
  };
  const pasangSenario = () => {
    const b = document.querySelector('button.besar[onclick^="gameBaru"]');
    if (b && !document.querySelector("#f-senario")) b.insertAdjacentHTML("beforebegin", `<h3>3. Mod senario</h3><label>Senario <select id="f-senario" onchange="document.querySelector('#senario-teks').textContent=SENARIO[this.value].teks">${Object.entries(SENARIO).map(([k, s]) => `<option value="${k}">${esc(s.nama)}</option>`).join("")}</select></label><p class="kecil" id="senario-teks">${esc(SENARIO.biasa.teks)}</p>`);
  };
  const _rm = renderMula;
  renderMula = function renderMula__sosial() { const r = _rm.apply(this, arguments); pasangSenario(); return r; };
  // Skrin mula mungkin sudah dipapar sebelum fail ini dimuat
  pasangSenario(); document.addEventListener("DOMContentLoaded", pasangSenario);
}

// ---------- 55: Mod mampat ----------
{
  const _tt = terapTetapan;
  terapTetapan = function terapTetapan__sosial() { _tt.apply(this, arguments); document.body?.classList.toggle("mampat", TETAPAN.mampat === true); };
  const _mt = menuTetapan;
  menuTetapan = function menuTetapan__sosial() {
    const h = _mt.apply(this, arguments);
    const x = pilihanTetapan("mampat", "Mod mampat", [[false, "Biasa"], [true, "Mampat"]], "Kurangkan ruang kosong supaya lebih banyak maklumat muat pada skrin telefon.")
      + `<p class="kecil">🌐 Bahasa: Bahasa Melayu (bahasa Inggeris akan datang).</p>`;
    return h.replace(`<div class="baris"><button class="kedua" onclick="TETAPAN={...TETAPAN_ASAL}`, x + `<div class="baris"><button class="kedua" onclick="TETAPAN={...TETAPAN_ASAL}`);
  };
  terapTetapan();
}

// ---------- 57: Darjah dari negeri lain ----------
function sumbangNegeri() { return (S.sumbangNegeri ??= {}); }
function bolehDarjahNegeri(nid) { const v = sumbangNegeri()[nid]; return v && v.s >= 30 && v.hub >= 40 && S.integ >= 40; }
function sumbangDiNegeri() {
  const nid = $("#sb-negeri")?.value; if (!nid || !PENGURNIA[nid]) return;
  if (bakiCd("sumbang_" + nid, 8)) return toast("Belum boleh lagi untuk negeri ini.");
  if (!bayar(50000, "sendiri")) return render();
  S.cd["sumbang_" + nid] = S.minggu;
  const v = (sumbangNegeri()[nid] ??= { s: 0, hub: 30 }); v.s += 10 + lvl("kebajikan"); v.hub = clamp(v.hub + 4 + lvl("protokol") * 0.5, 0, 100);
  xp("kebajikan", 4); log(`🤲 Anda menaja program kebajikan di ${PENGURNIA[nid].nama.replace(/^(Sultan|Raja|Yang di-Pertuan Besar|Yang di-Pertua Negeri) ?/, "")} (sumbangan ${v.s}).`); simpan(); render();
}
function menghadapNegeri() {
  const nid = $("#sb-negeri")?.value, v = sumbangNegeri()[nid]; if (!v) return toast("Buat sumbangan di negeri itu dahulu.");
  if (bakiCd("hadapN_" + nid, 13)) return toast("Belum boleh lagi.");
  S.cd["hadapN_" + nid] = S.minggu; v.hub = clamp(v.hub + 6 + lvl("protokol"), 0, 100);
  log(`🙇 Anda menghadap ${PENGURNIA[nid].nama}.`); simpan(); render();
}
{
  const _ps = pengurniaSaya;
  pengurniaSaya = function pengurniaSaya__sosial() {
    const L = _ps.apply(this, arguments);
    Object.keys(sumbangNegeri()).forEach((nid) => { if (!L.includes(nid) && PENGURNIA[nid] && bolehDarjahNegeri(nid)) L.push(nid); });
    return L;
  };
  const _pg = peluangGelaran;
  peluangGelaran = function peluangGelaran__sosial(g) {
    const p = _pg.apply(this, arguments);
    if (!g || _ps().includes(g.oleh)) return p;
    const v = sumbangNegeri()[g.oleh]; return v ? Math.round(p * clamp(v.s / 60, 0.3, 1) * clamp(v.hub / 70, 0.4, 1.1)) : 0;
  };
  const _vg = vGelaran;
  vGelaran = function vGelaran__sosial() {
    const h = _vg.apply(this, arguments), asal = _ps();
    const neg = Object.keys(PENGURNIA).filter((k) => !asal.includes(k));
    const S_ = sumbangNegeri();
    return h + `<section class="kad"><h3>🗺️ Darjah dari Negeri Lain</h3><p class="kecil">Buat sumbangan (projek kebajikan RM50,000) dan bina hubungan dengan istana negeri lain. Pada sumbangan 30+ dan hubungan istana 40+ (serta integriti 40+), anda layak dicalonkan pada hari keputeraan pemerintah negeri itu. Darjah bertindan; gelaran tertinggi dipapar.</p>
      <div class="baris">Negeri: <select id="sb-negeri">${neg.map((k) => `<option value="${k}">${esc(PENGURNIA[k].nama)}</option>`).join("")}</select></div>
      <div class="baris"><button onclick="sumbangDiNegeri()">🤲 Sumbangan kebajikan (RM50,000)</button><button class="kedua" onclick="menghadapNegeri()">🙇 Menghadap</button></div>
      ${Object.entries(S_).map(([k, v]) => `<div class="baris-s"><span>${esc(PENGURNIA[k]?.nama || k)}</span><span class="kecil">sumbangan ${v.s} · hubungan ${v.hub.toFixed(0)} ${bolehDarjahNegeri(k) ? "· ✅ layak dicalonkan" : ""}</span></div>`).join("")}</section>`;
  };
}

// ---------- Cangkuk umum ----------
{
  const _ms = mingguSeterusnya;
  mingguSeterusnya = function mingguSeterusnya__sosial(...a) {
    if (!S || S.tamat || _kiraJalan) return _ms.apply(this, a);
    const w = S.minggu; const r = _ms.apply(this, a);
    if (S && S.minggu !== w) { medsosMingguan(); Object.values(sumbangNegeri()).forEach((v) => (v.hub = clamp(v.hub - 0.1, 0, 100))); }
    return r;
  };
  const _vb = vBerita;
  vBerita = function vBerita__sosial() { return subTab("berita", [["berita", "🗞️ Berita", vBeritaSenarai, true], ["medsos", "📱 Media Sosial", vMedsos, true], ["log", "📜 Log", vLog, true]]); };
  void _vb;
}
